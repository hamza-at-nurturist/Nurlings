import { useLingui } from "@lingui/react/macro";
import { useRouter } from "expo-router";
import { ScrollView, StyleSheet, View } from "react-native";
import { useRecentWork } from "../../../lib/nurlings-board/use-recent-work";
import { SettingsLabel, useStackedSettings } from "../../settings/settings-group";
import { FileTile, PageTile } from "./work-tile";

/** The newest pages and files the Nurling made. Absent until it has made one. */
export function RecentWorkStrip({ botId }: { botId: string }) {
  const { t } = useLingui();
  const router = useRouter();
  const stacked = useStackedSettings();
  const items = useRecentWork(botId);
  if (items.length === 0) return null;
  return (
    <View testID="nurling-recent-work" style={styles.section}>
      <SettingsLabel>{t`Recent work`}</SettingsLabel>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={stacked ? styles.compactBleed : styles.bleed}
        contentContainerStyle={[styles.strip, stacked && styles.compactStrip]}
      >
        {items.map((item) =>
          item.kind === "page" ? (
            <PageTile
              key={item.id}
              page={item.page}
              live={item.live}
              onPress={() => router.push({ pathname: "/page", params: { pageId: item.id } })}
            />
          ) : (
            <FileTile
              key={item.id}
              file={item.file}
              onPress={() =>
                router.push({ pathname: "/artifact", params: { artifactId: item.id } })
              }
            />
          ),
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: 8 },
  // Tiles scroll out to the screen's edges, past the screen's own side padding.
  bleed: { marginHorizontal: -16 },
  compactBleed: { marginHorizontal: -8 },
  strip: { gap: 12, paddingHorizontal: 32 },
  compactStrip: { paddingHorizontal: 24 },
});
