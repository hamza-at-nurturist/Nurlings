import { useLingui } from "@lingui/react/macro";
import type { Bot, TicketListItem, TicketStatus } from "@rakazo/contracts";
import { ticketCard } from "@rakazo/core/nurlings-board";
import { fontWeight, typeScale } from "@rakazo/ui-tokens";
import { FlatList, Pressable, RefreshControl, StyleSheet, Text, View } from "react-native";
import { withAlpha } from "../../lib/appearance/ripple";
import { dateLocaleForUi, useUiLocale } from "../../lib/i18n/i18n";
import { useMobileTokens } from "../../lib/native/native";
import type { CardMenuAction } from "../../lib/nurlings-board/card-menu";
import { relativeDayLabels, statusLabels } from "../../lib/nurlings-board/labels";
import { ticketIconColor } from "../../lib/nurlings-board/ticket-icon-color";
import { BoardCard } from "./board-card";
import { ColumnHighlight, useColumnScroll } from "./board-drag";
import { Pill } from "./shared";
import { TicketIcon } from "./ticket-icon";

/** One column page: its header, then its cards. */
export function BoardColumn({
  status,
  index,
  tickets,
  older,
  showOlder,
  onShowOlder,
  bots,
  timeZone,
  width,
  height,
  bottomInset,
  refreshing,
  onRefresh,
  onAction,
}: {
  status: TicketStatus;
  /** Position among the columns, which the drag uses to find the column under a card. */
  index: number;
  tickets: TicketListItem[];
  older: TicketListItem[];
  showOlder: boolean;
  onShowOlder: () => void;
  bots: Bot[];
  timeZone: string;
  width: number;
  height: number;
  bottomInset: number;
  refreshing: boolean;
  onRefresh: () => void;
  onAction: (ticket: TicketListItem, action: CardMenuAction) => void;
}) {
  const { t } = useLingui();
  const locale = useUiLocale();
  const tokens = useMobileTokens();
  const shown = showOlder ? [...tickets, ...older] : tickets;
  const yourTurn = status === "review" && shown.length > 0;
  const scroll = useColumnScroll<TicketListItem>(index);
  const now = new Date();
  const labels = relativeDayLabels();
  return (
    <View
      style={[
        styles.page,
        {
          width,
          height,
          backgroundColor: yourTurn ? withAlpha(tokens.warning, 0.08) : "transparent",
        },
      ]}
    >
      <ColumnHighlight index={index} color={tokens.muted} />
      <View style={styles.header} accessibilityRole="header">
        <View
          style={[
            styles.name,
            { backgroundColor: withAlpha(ticketIconColor(status, tokens), 0.15) },
          ]}
        >
          <TicketIcon icon={status} tokens={tokens} />
          <Text
            style={[
              typeScale.secondary,
              { color: tokens.foreground, fontWeight: fontWeight.semibold },
            ]}
          >
            {statusLabels()[status]}
          </Text>
        </View>
        <Text style={[typeScale.caption, { color: tokens.mutedForeground }]}>
          {tickets.length + older.length}
        </Text>
        {yourTurn ? (
          <View style={styles.turn}>
            {/* biome-ignore lint/plugin: dark text on the amber pill in both appearances. */}
            <Pill background={tokens.warning} foreground="#000000">
              {t`Your turn`}
            </Pill>
          </View>
        ) : null}
      </View>
      <FlatList
        {...scroll}
        data={shown}
        keyExtractor={(ticket) => ticket.id}
        nestedScrollEnabled
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        contentContainerStyle={[styles.list, { paddingBottom: bottomInset }]}
        ItemSeparatorComponent={Separator}
        renderItem={({ item }) => (
          <BoardCard
            status={item.status}
            card={ticketCard(item, {
              bots,
              now,
              timeZone,
              labels,
              locale: dateLocaleForUi(locale),
            })}
            onAction={(action) => onAction(item, action)}
          />
        )}
        ListFooterComponent={
          !showOlder && older.length > 0 ? (
            <Pressable accessibilityRole="button" onPress={onShowOlder} style={styles.older}>
              <Text style={[typeScale.caption, { color: tokens.mutedForeground }]}>
                {t`Show ${older.length} older`}
              </Text>
            </Pressable>
          ) : undefined
        }
      />
    </View>
  );
}

function Separator() {
  return <View style={styles.separator} />;
}

const styles = StyleSheet.create({
  page: { borderRadius: 16, overflow: "hidden" },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  name: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    borderRadius: 8,
    paddingVertical: 2,
    paddingLeft: 6,
    paddingRight: 8,
  },
  turn: { marginLeft: "auto" },
  list: { paddingHorizontal: 8, paddingTop: 2 },
  separator: { height: 10 },
  older: { paddingVertical: 12, paddingHorizontal: 6 },
});
