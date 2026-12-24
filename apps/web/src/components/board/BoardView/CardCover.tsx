import type { TicketCover } from "@rakazo/contracts";
import { useRef } from "react";
import { useArtifactImage } from "../../../lib/pages/use-artifact-image";
import { useNear } from "../use-near";

/** The ticket's newest image across the top of its card. The card's own button opens the ticket. */
export function CardCover({ cover }: { cover: TicketCover }) {
  const box = useRef<HTMLDivElement>(null);
  const src = useArtifactImage({ botId: cover.botId }, cover.id, useNear(box));
  return (
    <div
      ref={box}
      data-testid="card-cover"
      className="-mx-3 -mt-3 h-28 overflow-hidden rounded-t-xl border-b bg-muted"
    >
      {src ? (
        <img src={src} alt="" draggable={false} className="size-full object-cover object-top" />
      ) : null}
    </div>
  );
}
