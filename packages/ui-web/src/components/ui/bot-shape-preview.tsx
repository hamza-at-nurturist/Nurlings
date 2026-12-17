import { BotAvatar } from "../../bot-avatar.js";
import { cn } from "../../lib/utils.js";

export function BotShapePreview({
  identity,
  label,
  color,
  selected,
  onClick,
}: {
  /** The organic body this identity draws; with a `::shape_N` color, that shape's own body. */
  identity?: string;
  label: string;
  color: string;
  selected?: boolean;
  onClick?: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      aria-pressed={selected ?? false}
      className={cn(
        "relative flex size-11 items-center justify-center rounded-xl transition-transform hover:scale-105 active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-popover",
        selected
          ? "ring-2 ring-primary ring-offset-2 ring-offset-popover bg-white/10"
          : "hover:bg-white/5",
      )}
    >
      <BotAvatar color={color} identity={identity} size={32} />
    </button>
  );
}
