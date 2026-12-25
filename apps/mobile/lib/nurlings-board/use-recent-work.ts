import { PAGE_LIST_MAX_LIMIT } from "@rakazo/contracts";
import { useIsFocused } from "expo-router";
import { useMemo } from "react";
import { useSpaceChanges } from "../api/roster-signals";
import type { MobileArtifactSummary } from "../artifacts/artifacts";
import { rpcQuery } from "../query/query";
import { useScreenQuery } from "../query/screen-query";
import { RECENT_WORK_MAX, recentWork } from "./recent-work";

/** The newest pages and files a Nurling made. A list that cannot be read leaves its items out. */
export function useRecentWork(botId: string) {
  const focused = useIsFocused();
  // Pinned pages come first in this list, so a short read could hold no new page.
  const pages = useScreenQuery(rpcQuery("pages/list", { botId, limit: PAGE_LIST_MAX_LIMIT }));
  const files = useScreenQuery(
    rpcQuery("artifacts/listSpace", { botId, madeByBots: true, limit: RECENT_WORK_MAX }),
  );
  useSpaceChanges("pages", () => pages.refetch({ cancelRefetch: false }), focused);
  useSpaceChanges("artifacts", () => files.refetch({ cancelRefetch: false }), focused);
  return useMemo(
    () => recentWork(pages.data?.items ?? [], files.data?.items ?? []),
    [pages.data, files.data],
  );
}

/** The version to draw: the list names a file by its first, so later ones are looked up. */
export function useNewestVersion(file: MobileArtifactSummary) {
  const versioned = file.versionCount > 1;
  const { data } = useScreenQuery(rpcQuery("artifacts/listVersions", { familyId: file.id }), {
    enabled: versioned,
  });
  return versioned ? data?.[0] : file;
}
