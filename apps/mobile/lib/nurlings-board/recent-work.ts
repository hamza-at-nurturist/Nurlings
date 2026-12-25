import type { PageSummary } from "@rakazo/contracts";
import type { MobileArtifactSummary } from "../artifacts/artifacts";

export const RECENT_WORK_MAX = 8;
/** A live page is a web view, so only the first few pages in the strip draw one. */
const LIVE_PAGES_MAX = 3;

type RecentWork =
  | { kind: "page"; id: string; at: string; page: PageSummary; live: boolean }
  | { kind: "file"; id: string; at: string; file: MobileArtifactSummary };

/** The pages and files a Nurling made, newest first. */
export function recentWork(
  pages: readonly PageSummary[],
  files: readonly MobileArtifactSummary[],
): RecentWork[] {
  let livePages = 0;
  return [
    ...pages.map((page) => ({ kind: "page" as const, id: page.id, at: page.updatedAt, page })),
    ...files.map((file) => ({ kind: "file" as const, id: file.id, at: file.createdAt, file })),
  ]
    .sort((a, b) => Date.parse(b.at) - Date.parse(a.at))
    .slice(0, RECENT_WORK_MAX)
    .map((item) => (item.kind === "page" ? { ...item, live: livePages++ < LIVE_PAGES_MAX } : item));
}
