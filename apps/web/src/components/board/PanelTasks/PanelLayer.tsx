import type { KeyboardEvent, ReactNode } from "react";
import { useEffect, useLayoutEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { useEventListener } from "../../../lib/use-event-listener";
import { PANEL_LAYER } from "../../../pages/shell/bot-panel-expand";

/** Whether a window or menu is open that does not hold the layer: Escape closes that first. */
const coveredByPopup = (layer: Element | null) =>
  [...document.querySelectorAll('[role="dialog"], [role="alertdialog"], [role="menu"]')].some(
    (popup) => !popup.contains(layer),
  );

/**
 * A screen drawn over the whole side panel, which stays mounted but inert underneath. Escape goes
 * back one screen instead of closing the panel.
 */
export function PanelLayer({
  host,
  label,
  onBack,
  children,
}: {
  host: Element;
  label: string;
  onBack: () => void;
  children: ReactNode;
}) {
  const layer = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const opener = document.activeElement;
    const covered = [...host.children].filter(
      (child) => child !== layer.current && child.tagName !== "HR" && !child.hasAttribute("inert"),
    );
    for (const child of covered) child.setAttribute("inert", "");
    return () => {
      for (const child of covered) child.removeAttribute("inert");
      if (opener instanceof HTMLElement && opener.isConnected)
        opener.focus({ preventScroll: true });
    };
  }, [host]);

  // Each screen starts with focus on itself, so the next Tab reaches its first control.
  useEffect(() => {
    layer.current?.focus({ preventScroll: true });
  }, [label]);

  // A control that disappears, such as Approve, leaves focus on the page rather than in here.
  useEventListener(
    window,
    "keydown",
    (event) => {
      if (event.key !== "Escape" || event.defaultPrevented || event.target !== document.body)
        return;
      if (coveredByPopup(layer.current)) return;
      event.preventDefault();
      onBack();
    },
    true,
  );

  function onKeyDown(event: KeyboardEvent<HTMLElement>) {
    if (event.key !== "Escape" || event.defaultPrevented || event.nativeEvent.isComposing) return;
    // React also reports keys from menus and dialogs opened here; they close themselves.
    if (!(event.target instanceof Node) || !event.currentTarget.contains(event.target)) return;
    if (coveredByPopup(layer.current)) return;
    event.preventDefault();
    onBack();
  }

  return createPortal(
    <section
      ref={layer}
      tabIndex={-1}
      aria-label={label}
      data-testid="panel-layer"
      {...{ [PANEL_LAYER]: "" }}
      onKeyDown={onKeyDown}
      className="absolute inset-0 z-20 flex flex-col bg-background outline-none"
    >
      {children}
    </section>,
    host,
  );
}
