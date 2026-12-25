import { PAGE_LIST_MAX_LIMIT } from "@rakazo/contracts";
import { refreshQueriesAfterInFlight } from "@rakazo/core";
import { useIsFocused } from "expo-router";
import { useMemo } from "react";
import { useSpaceChanges } from "../api/roster-signals";
import type { MobileArtifactSummary } from "../artifacts/artifacts";
import { queryClient, rpcQuery } from "../query/query";
import { useScreenQuery } from "../query/screen-query";
import { RECENT_WORK_MAX, recentWork } from "./recent-work";

/** The newest pages and files a Nurling made. A list that cannot be read leaves its items out. */
export function useRecentWork(botId: string) {
  const focused = useIsFocused();
  // Pinned pages come first in this list, so a short read could hold no new page.
  const pagesRead = rpcQuery("pages/list", { botId, limit: PAGE_LIST_MAX_LIMIT });
  const filesRead = rpcQuery("artifacts/listSpace", {
    botId,
    madeByBots: true,
    limit: RECENT_WORK_MAX,
  });
  const pages = useScreenQuery(pagesRead);
  const files = useScreenQuery(filesRead);
  useSpaceChanges(
    "pages",
    () => refreshQueriesAfterInFlight(queryClient, { queryKey: pagesRead.queryKey }),
    focused,
  );
  useSpaceChanges(
    "artifacts",
    () => refreshQueriesAfterInFlight(queryClient, { queryKey: filesRead.queryKey }),
    focused,
  );
  return useMemo(
    () => recentWork(pages.data?.items ?? [], files.data?.items ?? []),
    [pages.data, files.data],
  );
}

/** The version to draw: the list names a file by its first, so later ones are looked up. */
export function useNewestVersion(file: MobileArtifactSummary) {
  const versioned = file.versionCount > 1;
  const read = rpcQuery("artifacts/listVersions", { familyId: file.id });
  // Keyed by the version the list names, so a newer one is looked up while the screen is open.
  const { data } = useScreenQuery(
    { ...read, queryKey: [...read.queryKey, file.version] },
    { enabled: versioned },
  );
  return versioned ? data?.[0] : file;
}
