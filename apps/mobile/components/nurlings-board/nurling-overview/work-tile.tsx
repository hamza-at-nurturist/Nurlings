import { useLingui } from "@lingui/react/macro";
import { PageIcon } from "@rakazo/chat-ui/native";
import type { PageDetail, PageSummary } from "@rakazo/contracts";
import { isTicketImage, shortFileType } from "@rakazo/core/nurlings-board";
import { fontWeight, typeScale } from "@rakazo/ui-tokens";
import type { ReactNode } from "react";
import { useEffect, useState } from "react";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import { currentApiBase } from "../../../lib/api/api";
import type { MobileArtifactSummary } from "../../../lib/artifacts/artifacts";
import { formatActivityRelativeTime } from "../../../lib/inbox/activity";
import { useMobileTokens, useResolvedAppearance } from "../../../lib/native/native";
import { useNewestVersion } from "../../../lib/nurlings-board/use-recent-work";
import { usePageCardDetail } from "../../../lib/pages/page-card-detail";
import { pageDocument } from "../../../lib/pages/pages";
import { SandboxedHtmlPreview } from "../../media/sandboxed-html-preview";
import { useImageUri } from "../ticket-files";

const TILE_WIDTH = 176;
const TILE_HEIGHT = 100;
/** A page is laid out as wide as a phone, then shrunk into its tile. */
const PAGE_WIDTH = 390;
const PAGE_SCALE = TILE_WIDTH / PAGE_WIDTH;

function Tile({
  title,
  kind,
  at,
  onPress,
  children,
}: {
  title: string;
  kind: string;
  at: string;
  onPress: () => void;
  children: ReactNode;
}) {
  const tokens = useMobileTokens();
  const muted = { color: tokens.mutedForeground };
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.tile, pressed && styles.pressed]}
    >
      <View
        pointerEvents="none"
        importantForAccessibility="no-hide-descendants"
        accessibilityElementsHidden
        style={[styles.picture, { backgroundColor: tokens.card }]}
      >
        {children}
      </View>
      <Text
        numberOfLines={1}
        style={[typeScale.secondary, styles.title, { color: tokens.foreground }]}
      >
        {title}
      </Text>
      <View style={styles.meta}>
        <Text style={[typeScale.footnote, styles.kind, muted]} numberOfLines={1}>
          {kind}
        </Text>
        <Text style={[typeScale.footnote, muted]}>{formatActivityRelativeTime(at)}</Text>
      </View>
    </Pressable>
  );
}

export function PageTile({
  page,
  live,
  onPress,
}: {
  page: PageSummary;
  live: boolean;
  onPress: () => void;
}) {
  const { t } = useLingui();
  const tokens = useMobileTokens();
  return (
    <Tile title={page.title} kind={t`Page`} at={page.updatedAt} onPress={onPress}>
      <PageIcon colors={tokens} />
      {live ? <PagePicture page={page} /> : null}
    </Tile>
  );
}

/** The top of the page over its icon, which shows until the page is drawn or if it cannot be. */
function PagePicture({ page }: { page: PageSummary }) {
  const { t } = useLingui();
  const tokens = useMobileTokens();
  const theme = useResolvedAppearance();
  const read = usePageCardDetail({ pageId: page.id, version: page.currentVersion });
  const detail: PageDetail | null = typeof read === "string" ? null : read;
  const [html, setHtml] = useState<string | null>(null);
  useEffect(() => {
    if (!detail) return;
    let active = true;
    void pageDocument(
      currentApiBase(),
      { ...detail, pageId: detail.id },
      theme,
      t`This page couldn't be shown.`,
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
  if (!html) return null;
  return (
    <View style={styles.page}>
      <SandboxedHtmlPreview
        html={html}
        background={tokens.card}
        scrollEnabled={false}
        onFailure={() => setHtml(null)}
      />
    </View>
  );
}

export function FileTile({ file, onPress }: { file: MobileArtifactSummary; onPress: () => void }) {
  const { t } = useLingui();
  const tokens = useMobileTokens();
  const image = isTicketImage(file.mimeType);
  const type = shortFileType(file.name, file.mimeType);
  return (
    <Tile title={file.name} kind={image ? t`Image` : type} at={file.createdAt} onPress={onPress}>
      <Text style={[typeScale.secondary, { color: tokens.mutedForeground }]}>{type}</Text>
      {image ? <FilePicture file={file} /> : null}
    </Tile>
  );
}

function FilePicture({ file }: { file: MobileArtifactSummary }) {
  const newest = useNewestVersion(file);
  return newest ? <Picture file={newest} /> : null;
}

function Picture({ file }: { file: Parameters<typeof useImageUri>[0] }) {
  const uri = useImageUri(file);
  return uri ? <Image source={{ uri }} style={StyleSheet.absoluteFill} resizeMode="cover" /> : null;
}

const styles = StyleSheet.create({
  tile: { width: TILE_WIDTH },
  pressed: { opacity: 0.6 },
  picture: {
    height: TILE_HEIGHT,
    borderRadius: 14,
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  title: { fontWeight: fontWeight.medium },
  meta: { flexDirection: "row", justifyContent: "space-between", gap: 8 },
  kind: { flexShrink: 1 },
  page: {
    position: "absolute",
    top: 0,
    left: 0,
    width: PAGE_WIDTH,
    height: TILE_HEIGHT / PAGE_SCALE,
    transformOrigin: "0 0",
    transform: [{ scale: PAGE_SCALE }],
  },
});
