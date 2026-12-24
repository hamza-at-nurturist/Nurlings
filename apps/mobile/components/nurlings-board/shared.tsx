import type { MenuAction } from "@expo/ui/community/menu";
import type { Bot } from "@rakazo/contracts";
import { fontWeight, typeScale } from "@rakazo/ui-tokens";
import type { ReactNode } from "react";
import { StyleSheet, Text, View } from "react-native";
import type { CardMenuEntry } from "../../lib/nurlings-board/card-menu";
import { BotAvatar } from "../bots/bot-avatar";

/** A Nurling's avatar and name on one line. */
export function OwnerMark({
  bot,
  working,
  size = 18,
  color,
}: {
  bot: Bot;
  working: boolean;
  size?: number;
  color: string;
}) {
  return (
    <View style={styles.owner}>
      <BotAvatar
        color={bot.color}
        identity={bot.id}
        size={size}
        status={working ? "running" : undefined}
        motion="lazy"
      />
      <Text numberOfLines={1} style={[typeScale.footnote, { color, flexShrink: 1 }]}>
        {bot.name}
      </Text>
    </View>
  );
}

export function Pill({
  children,
  background,
  foreground,
}: {
  children: ReactNode;
  background: string;
  foreground: string;
}) {
  return (
    <View style={[styles.pill, { backgroundColor: background }]}>
      <Text style={[typeScale.footnote, { color: foreground, fontWeight: fontWeight.semibold }]}>
        {children}
      </Text>
    </View>
  );
}

/** The menu entries as the native menu takes them. */
export function toMenuActions(entries: readonly CardMenuEntry[]): MenuAction[] {
  return entries.map((entry) => ({
    id: entry.id,
    title: entry.title,
    ...(entry.image ? { image: entry.image as never } : {}),
    ...(entry.checked !== undefined
      ? { state: entry.checked ? ("on" as const) : ("off" as const) }
      : {}),
    ...(entry.subactions ? { subactions: toMenuActions(entry.subactions) } : {}),
  }));
}

const styles = StyleSheet.create({
  owner: { flexDirection: "row", alignItems: "center", gap: 6, flexShrink: 1 },
  pill: { borderRadius: 999, paddingHorizontal: 8, paddingVertical: 2, alignSelf: "flex-start" },
});
