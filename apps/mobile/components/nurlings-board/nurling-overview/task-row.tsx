import { ph } from "@lingui/core/macro";
import { useLingui } from "@lingui/react/macro";
import type { TicketCover, TicketListItem } from "@rakazo/contracts";
import { ticketIcon } from "@rakazo/core/nurlings-board";
import { fontWeight, typeScale } from "@rakazo/ui-tokens";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import { formatActivityRelativeTime } from "../../../lib/inbox/activity";
import { useMobileTokens } from "../../../lib/native/native";
import { statusLabels } from "../../../lib/nurlings-board/labels";
import { ticketIconColor } from "../../../lib/nurlings-board/ticket-icon-color";
import { NativeActionButton } from "../../native/native-action-button";
import { useStackedSettings } from "../../settings/settings-group";
import { useImageUri } from "../ticket-files";
import { TicketIcon } from "../ticket-icon";

/** One task: its icon and title, where it stands, and its newest picture. */
export function TaskRow({
  ticket,
  busy,
  onOpen,
  onApprove,
}: {
  ticket: TicketListItem;
  busy: boolean;
  onOpen: () => void;
  onApprove: () => void;
}) {
  const { t } = useLingui();
  const tokens = useMobileTokens();
  const stacked = useStackedSettings();
  const icon = ticketIcon(ticket.status, Boolean(ticket.workingBotId));
  const muted = { color: tokens.mutedForeground };
  return (
    <View style={[styles.row, stacked && styles.stacked]}>
      <Pressable
        accessibilityRole="button"
        testID={`nurling-task-${ticket.id}`}
        onPress={onOpen}
        style={({ pressed }) => [styles.open, !stacked && styles.fill, pressed && styles.pressed]}
      >
        <View style={styles.icon}>
          <TicketIcon icon={icon} tokens={tokens} size={18} />
        </View>
        <View style={styles.fill}>
          <View style={styles.top}>
            <Text
              numberOfLines={stacked ? 3 : 1}
              style={[typeScale.body, styles.title, { color: tokens.foreground }]}
            >
              {ticket.title}
            </Text>
            {ticket.status === "review" ? null : (
              <Text style={[typeScale.footnote, muted]}>
                {formatActivityRelativeTime(ticket.updatedAt)}
              </Text>
            )}
          </View>
          <View style={stacked ? undefined : styles.status}>
            <Text style={[typeScale.footnote, { color: ticketIconColor(icon, tokens) }]}>
              {statusLabels()[ticket.status]}
            </Text>
            {ticket.lastComment ? (
              <Text
                numberOfLines={stacked ? 3 : 1}
                style={[typeScale.footnote, !stacked && styles.fill, muted]}
              >
                {ticket.lastComment}
              </Text>
            ) : null}
          </View>
          {ticket.cover ? <Cover cover={ticket.cover} /> : null}
        </View>
      </Pressable>
      {ticket.status === "review" ? (
        <NativeActionButton
          label={t`Approve`}
          accessibilityLabel={t`Approve ${ph({ title: ticket.title })}`}
          prominence="secondary"
          size="compact"
          disabled={busy}
          onPress={onApprove}
          style={styles.approve}
        />
      ) : null}
    </View>
  );
}

function Cover({ cover }: { cover: TicketCover }) {
  const tokens = useMobileTokens();
  const uri = useImageUri(cover);
  // No empty box for a picture that has not arrived or cannot be read.
  if (!uri) return null;
  return (
    <View style={[styles.cover, { backgroundColor: tokens.muted }]}>
      <Image source={{ uri }} style={StyleSheet.absoluteFill} resizeMode="cover" />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "flex-start", gap: 12, paddingHorizontal: 16 },
  stacked: { flexDirection: "column", alignItems: "stretch", gap: 0 },
  open: { flexDirection: "row", gap: 12, paddingVertical: 8 },
  fill: { flex: 1, minWidth: 0 },
  pressed: { opacity: 0.6 },
  icon: { paddingTop: 2 },
  top: { flexDirection: "row", alignItems: "baseline", gap: 8 },
  status: { flexDirection: "row", gap: 8 },
  title: { flex: 1, fontWeight: fontWeight.medium },
  cover: { width: 160, height: 90, borderRadius: 12, overflow: "hidden", marginTop: 8 },
  approve: { marginTop: 10, paddingHorizontal: 14 },
});
