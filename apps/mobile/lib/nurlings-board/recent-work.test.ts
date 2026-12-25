import type { PageSummary } from "@rakazo/contracts";
import { describe, expect, it } from "vitest";
import type { MobileArtifactSummary } from "../artifacts/artifacts";
import { recentWork } from "./recent-work";

const page = (id: string, day: number, pinned = false) =>
  ({ id, pinned, updatedAt: new Date(Date.UTC(2026, 0, day)).toISOString() }) as PageSummary;
const file = (id: string, day: number) =>
  ({ id, createdAt: new Date(Date.UTC(2026, 0, day)).toISOString() }) as MobileArtifactSummary;

describe("recentWork", () => {
  it("puts pages and files in one list by date, whatever is pinned", () => {
    const items = recentWork([page("old-pin", 1, true), page("new", 9)], [file("mid", 5)]);
    expect(items.map((item) => item.id)).toEqual(["new", "mid", "old-pin"]);
  });

  it("keeps the newest eight and draws only the first three pages", () => {
    const days = [1, 2, 3, 4, 5];
    const items = recentWork(
      days.map((day) => page(`p${day}`, day * 2)),
      days.map((day) => file(`f${day}`, day * 2 - 1)),
    );
    expect(items).toHaveLength(8);
    expect(items.flatMap((item) => (item.kind === "page" && item.live ? [item.id] : []))).toEqual([
      "p5",
      "p4",
      "p3",
    ]);
  });
});
