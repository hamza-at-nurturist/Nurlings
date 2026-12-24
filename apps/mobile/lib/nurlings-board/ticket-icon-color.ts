import type { TicketIconKind } from "@rakazo/core/nurlings-board";
import type { ColorTokens } from "@rakazo/ui-tokens";

/** An icon's colour: the web Board's, from the shared tokens. */
export function ticketIconColor(
  icon: TicketIconKind,
  tokens: Pick<
    ColorTokens,
    "statusWorking" | "warning" | "destructive" | "success" | "mutedForeground"
  >,
): string {
  switch (icon) {
    case "working":
    case "doing":
      return tokens.statusWorking;
    case "review":
      return tokens.warning;
    case "blocked":
      return tokens.destructive;
    case "done":
      return tokens.success;
    default:
      return tokens.mutedForeground;
  }
}
