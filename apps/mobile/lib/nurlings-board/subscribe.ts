import { captureApiRequestContext } from "../api/api";
import { readEventData } from "./event-stream";

/**
 * Opens the shared Space change stream (`notifications.subscribe`); `onOpen` runs once the server
 * accepted it, then `onEvent` for each "board" change. Other kinds of change are skipped.
 */
export async function subscribeBoard(
  handlers: { onOpen: () => void; onEvent: (event: unknown) => void },
  signal: AbortSignal,
): Promise<void> {
  const context = await captureApiRequestContext();
  const res = await fetch(`${context.apiBase}/rpc/notifications/subscribe`, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      accept: "text/event-stream",
      origin: "rakazo://",
      ...context.headers,
    },
    body: JSON.stringify({ json: {} }),
    signal,
  });
  if (!res.ok || !res.body) {
    void res.body?.cancel().catch(() => undefined);
    throw Object.defineProperties(new Error(`rpc notifications/subscribe failed (${res.status})`), {
      status: { value: res.status },
    });
  }
  handlers.onOpen();
  await readEventData(
    res.body,
    (frame) => {
      if ((frame as { type?: unknown }).type === "board") handlers.onEvent(frame);
    },
    signal,
  );
}
