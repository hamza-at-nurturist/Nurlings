import { describe, expect, it } from "vitest";
import { COMPACTED_SUMMARY_PREFIX, LEGACY_COMPACTED_SUMMARY_PREFIX } from "./compacted-summary.js";
import { turnHistorySignals } from "./turn-cache.js";

describe("turnHistorySignals", () => {
  it.each([COMPACTED_SUMMARY_PREFIX, LEGACY_COMPACTED_SUMMARY_PREFIX])(
    "recognises a summary that starts with %s",
    (prefix) => {
      const signals = turnHistorySignals([{ role: "user", content: `${prefix}3: earlier talk` }]);
      expect(signals.hasSummary).toBe(true);
    },
  );
});
