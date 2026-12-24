import { useLingui } from "@lingui/react/macro";
import { Button } from "@rakazo/ui-web";
import { Maximize2, Minimize2 } from "lucide-react";
import { useEffect, useSyncExternalStore } from "react";
import "./bot-panel-expand.css";

/** Escape belongs to an open popup or a single-line field before it belongs to the panel. */
const OWNS_ESCAPE =
  'input, select, [contenteditable="true"], [role="dialog"], [role="menu"], [role="listbox"]';

/** Marks a screen drawn over the panel; its Escape goes back before the panel collapses. */
export const PANEL_LAYER = "data-bot-panel-layer";

// Shared, because each screen of the panel has its own copy of the button for the one panel.
let expanded = false;
const listeners = new Set<() => void>();

function setExpanded(next: boolean) {
  expanded = next;
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    // The last button leaves with the panel, so the next panel opens at its normal width.
    if (listeners.size === 0) expanded = false;
  };
}

/**
 * Header button that makes the bot panel fill the main area. While expanded it renders the marker
 * the stylesheet keys on, and it unmounts with the header, so closing the panel collapses it.
 */
export function BotPanelExpand() {
  const { t } = useLingui();
  const isExpanded = useSyncExternalStore(
    subscribe,
    () => expanded,
    () => false,
  );

  useEffect(() => {
    if (!isExpanded) return;
    function onKey(event: KeyboardEvent) {
      if (event.key !== "Escape" || event.defaultPrevented) return;
      if (event.isComposing || event.keyCode === 229) return;
      if (event.target instanceof Element && event.target.closest(OWNS_ESCAPE)) return;
      if (document.querySelector(`[${PANEL_LAYER}]`)) return;
      // Collapsing is this Escape's whole job, so the side panel's own Escape (close) skips it.
      event.preventDefault();
      setExpanded(false);
    }
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [isExpanded]);

  const Icon = isExpanded ? Minimize2 : Maximize2;
  return (
    <>
      <Button
        variant="floating"
        size="icon-lg"
        className="hidden md:inline-flex"
        aria-label={isExpanded ? t`Collapse panel` : t`Expand panel`}
        onClick={() => setExpanded(!expanded)}
      >
        <Icon className="size-4.5" strokeWidth={1.75} />
      </Button>
      {isExpanded ? <span hidden data-bot-panel-expanded="" /> : null}
    </>
  );
}
