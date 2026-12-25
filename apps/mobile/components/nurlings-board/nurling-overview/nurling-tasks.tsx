import { useLingui } from "@lingui/react/macro";
import { typeScale } from "@rakazo/ui-tokens";
import { useRouter } from "expo-router";
import { Alert, Pressable, StyleSheet, Text, View } from "react-native";
import { errorText } from "../../../lib/api/user-error";
import { useMobileTokens } from "../../../lib/native/native";
import { useNurlingsBoardEnabled } from "../../../lib/nurlings-board/enabled";
import { NURLINGS_BOARD_PATH, NURLINGS_TICKET_PATH } from "../../../lib/nurlings-board/routes";
import { useNurlingTasks } from "../../../lib/nurlings-board/use-nurling-tasks";
import { SettingsLabel } from "../../settings/settings-group";
import { Chevron } from "../../ui/row-accessories";
import { TaskRow } from "./task-row";

/** The Nurling's Board tickets that need the user or are in progress. Absent while the Board is off. */
export function NurlingTasks({ botId }: { botId: string }) {
  return useNurlingsBoardEnabled() ? <Tasks botId={botId} /> : null;
}

function Tasks({ botId }: { botId: string }) {
  const { t } = useLingui();
  const tokens = useMobileTokens();
  const router = useRouter();
  const { hasTickets, current, approve } = useNurlingTasks(botId, (cause) =>
    Alert.alert(t`Could not save`, errorText(cause, t`Try again.`)),
  );
  if (!hasTickets) return null;
  return (
    <View testID="nurling-tasks" style={styles.section}>
      <SettingsLabel>{t`Tasks`}</SettingsLabel>
      {current.map((ticket) => (
        <TaskRow
          key={ticket.id}
          ticket={ticket}
          busy={approve.pending}
          onOpen={() =>
            router.push({ pathname: NURLINGS_TICKET_PATH, params: { ticketId: ticket.id } })
          }
          onApprove={() => approve.run(ticket.id)}
        />
      ))}
      <Pressable
        accessibilityRole="button"
        onPress={() => router.push({ pathname: NURLINGS_BOARD_PATH, params: { botId } })}
        style={({ pressed }) => [styles.all, pressed && styles.pressed]}
      >
        <Text style={[typeScale.secondary, { color: tokens.foreground }]}>{t`All tasks`}</Text>
        <Chevron />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: 4 },
  all: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: 4,
    minHeight: 44,
    paddingHorizontal: 16,
  },
  pressed: { opacity: 0.6 },
});
