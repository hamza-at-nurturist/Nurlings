import type { Bot, Ticket } from "@rakazo/contracts";
import type { Viewer } from "@rakazo/core/nurlings-board";
import { mergeActivity } from "@rakazo/core/nurlings-board";
import { bestEffort } from "@rakazo/logging/best-effort";
import { useMemo, useState } from "react";
import { authClient } from "../../../lib/auth/auth";
import { rpc } from "../../../lib/query/rpc";
import { errorText } from "../../../lib/query/user-error";
import type { PropertiesPatch } from "./Properties";
import { useLiveBots } from "./use-live-bots";
import { useStagedFiles } from "./use-staged-files";
import { useTicketActivity } from "./use-ticket-activity";

/** One open ticket's data and saves, shared by the ticket window and a Nurling's panel. */
export function useTicketWindow({
  ticket,
  bots: initialBots,
  revision,
  onChanged,
}: {
  ticket: Ticket;
  bots: Bot[];
  /** Bumped when the ticket may have changed elsewhere. */
  revision: number;
  onChanged: () => Promise<unknown>;
}) {
  const session = authClient.useSession();
  const user = session.data?.user;
  const viewer = useMemo<Viewer>(
    () => ({ id: user?.id ?? "", name: user?.name ?? "", image: user?.image }),
    [user?.id, user?.name, user?.image],
  );
  const bots = useLiveBots(initialBots, revision);
  const activity = useTicketActivity(ticket.id, revision);
  const items = useMemo(
    () => mergeActivity(ticket, activity.events, activity.comments, activity.files, activity.runs),
    [ticket, activity.events, activity.comments, activity.files, activity.runs],
  );
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const staged = useStagedFiles();

  async function save(change: () => Promise<unknown>) {
    setBusy(true);
    setError("");
    try {
      await change();
    } catch (cause) {
      setError(errorText(cause));
    } finally {
      // A refused approve means the ticket moved on, so refresh either way.
      await bestEffort("refresh the ticket after a change", onChanged());
      activity.refresh();
      setBusy(false);
    }
  }

  return {
    viewer,
    bots,
    activity,
    items,
    busy,
    staged,
    failure: error || activity.error,
    setError,
    save,
    update: (patch: PropertiesPatch & Partial<{ title: string; description: string }>) =>
      save(() => rpc.tickets.update({ id: ticket.id, ...patch })),
    approve: () => void save(() => rpc.tickets.approve({ id: ticket.id })),
  };
}
