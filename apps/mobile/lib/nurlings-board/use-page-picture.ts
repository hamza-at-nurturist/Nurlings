import { useLingui } from "@lingui/react/macro";
import type { PageSummary } from "@rakazo/contracts";
import { createPageLists } from "@rakazo/core";
import { useEffect, useMemo, useState } from "react";
import { currentApiBase, rpc } from "../api/api";
import { useResolvedAppearance } from "../native/native";
import { usePageCardDetail } from "../pages/page-card-detail";
import { pageDocument, pageMessage } from "../pages/pages";

/** A page's document for a small preview, and the reads its lists ask for. Null until it can be drawn. */
export function usePagePicture(page: PageSummary) {
  const { t } = useLingui();
  const theme = useResolvedAppearance();
  const read = usePageCardDetail({ pageId: page.id, version: page.currentVersion });
  const detail = typeof read === "string" ? null : read;
  const [html, setHtml] = useState<string | null>(null);
  useEffect(() => {
    if (!detail) return;
    let active = true;
    void pageDocument(
      currentApiBase(),
      { ...detail, pageId: detail.id },
      theme,
      t`This page couldn't be shown.`,
      { lists: true },
    )
      .then((next) => {
        if (active) setHtml(next);
      })
      .catch(() => {
        if (active) setHtml(null);
      });
    return () => {
      active = false;
    };
  }, [detail, theme, t]);
  const lists = useMemo(
    () =>
      createPageLists({
        read: (input) => rpc("pages/readCollection", { ...input, pageId: page.id }),
      }),
    [page.id],
  );
  return {
    html,
    onMessage: (raw: string, answer: (message: object) => void) =>
      void lists.receive(pageMessage(raw), false, answer),
    onFailure: () => setHtml(null),
  };
}
