import { useLingui } from "@lingui/react/macro";
import { quickAddTicket } from "@rakazo/core/nurlings-board";
import { useState } from "react";
import { useSave, useSpaceQueries } from "../../../lib/query/query";
import { AddTask } from "../PanelTasks/AddTask";

/** One line under the To do cards. A refused ticket keeps its text. */
export function AddToColumn({
  owner,
  onAdded,
}: {
  /** On a Board filtered to a Nurling the new card has to belong to it to show. */
  owner: string | null;
  onAdded: () => void;
}) {
  const { t } = useLingui();
  const queries = useSpaceQueries();
  const [text, setText] = useState("");
  const add = useSave({
    stale: [queries.tickets.list.key()],
    failed: t`Could not save`,
    save: async (line: string, rpc) => {
      const ticket = quickAddTicket(line, []);
      return ticket
        ? rpc.tickets.create({ ...ticket, ...(owner ? { assigneeBotId: owner } : {}) })
        : undefined;
    },
    onSaved: () => {
      setText("");
      onAdded();
    },
  });
  return (
    <AddTask
      quiet
      testId="column-add"
      value={text}
      onChange={setText}
      onAdd={() => {
        if (text.trim()) add.run(text);
      }}
      disabled={add.pending}
    />
  );
}
