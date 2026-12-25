import { useLingui } from "@lingui/react/macro";
import type { Bot, TicketListItem, TicketStatus } from "@rakazo/contracts";
import { WORKING_RUN_STATUSES } from "@rakazo/core";
import { boardColumns, isMoveTarget } from "@rakazo/core/nurlings-board";
import { typeScale } from "@rakazo/ui-tokens";
import { useLocalSearchParams, useNavigation, useRouter } from "expo-router";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { FlatList, Pressable, Text, View } from "react-native";
import { KeyboardAvoidingView } from "react-native-keyboard-controller";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { glassHeaderOptions } from "../../components/native/glass-title";
import { BoardPages } from "../../components/nurlings-board/board-pages";
import { NurlingFilter } from "../../components/nurlings-board/nurling-filter";
import { QuickAdd } from "../../components/nurlings-board/quick-add";
import { rpc } from "../../lib/api/api";
import { errorText } from "../../lib/api/user-error";
import { useFloatingHeaderInset, useHeaderHeightIfAny } from "../../lib/layout/floating-header";
import { useMobileTokens } from "../../lib/native/native";
import { iosAtLeast } from "../../lib/native/native-controls";
import type { CardMenuAction } from "../../lib/nurlings-board/card-menu";
import { useNurlingsBoardEnabled } from "../../lib/nurlings-board/enabled";
import {
  useBoardBots,
  useBoardMe,
  useBoardStream,
  useRevisions,
} from "../../lib/nurlings-board/live";
import { NURLINGS_TICKET_PATH } from "../../lib/nurlings-board/routes";

/** The Board: a Nurling filter, six paged columns of live cards, and quick-add. */
export default function BoardScreen() {
  const { t } = useLingui();
  const tokens = useMobileTokens();
  const router = useRouter();
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const topInset = useFloatingHeaderInset();
  const headerHeight = useHeaderHeightIfAny();
  const enabled = useNurlingsBoardEnabled();
  const [tickets, setTickets] = useState<TicketListItem[]>([]);
  // Opened from a Nurling's own screen, the Board starts on that Nurling.
  const { botId } = useLocalSearchParams<{ botId?: string }>();
  const [owner, setOwner] = useState<string | null>(botId || null);
  const [error, setError] = useState("");
  const [refreshing, setRefreshing] = useState(false);
  const revisions = useRevisions();
  const bots: Bot[] = useBoardBots(revisions.get());
  const { timeZone } = useBoardMe();

  useLayoutEffect(() => {
    navigation.setOptions(glassHeaderOptions(t`Board`));
  }, [navigation, t]);

  // A board that is off, or a link into one, goes home without showing anything.
  useEffect(() => {
    if (enabled === false) router.replace("/");
  }, [enabled, router]);

  // Null until Archived is chosen; archived tickets never reach the columns.
  const [archived, setArchived] = useState<TicketListItem[] | null>(null);
  const loadArchived = useCallback(async () => {
    setArchived(await listTickets("archived"));
  }, []);
  const archivedOpen = useRef(false);
  archivedOpen.current = archived !== null;

  const reload = useCallback(async () => {
    setTickets(await listTickets("board"));
    // A restore or archive elsewhere also changes the open Archived list.
    if (archivedOpen.current) await loadArchived();
  }, [loadArchived]);

  useEffect(() => {
    if (enabled) void reload().catch((cause) => setError(errorText(cause)));
  }, [enabled, reload]);

  useBoardStream({
    onOpen: () => {
      revisions.bump();
      void reload().then(
        () => setError(""),
        (cause) => setError(errorText(cause)),
      );
    },
    onChange: () => {
      revisions.bump();
      void reload().catch(() => undefined);
    },
    onError: (cause) => setError(errorText(cause)),
  });

  // A run can finish without changing its ticket, so a change in who is working reloads the cards.
  const working = bots
    .filter((bot) => WORKING_RUN_STATUSES.some((status) => status === bot.status))
    .map((bot) => bot.id)
    .join(",");
  useEffect(() => {
    if (bots.length) void reload().catch(() => undefined);
  }, [working]);

  const [showClosed, setShowClosed] = useState(false);
  const columns = useMemo(
    () =>
      boardColumns(tickets, owner, new Date()).filter(
        (column) => showClosed || column.status !== "archived",
      ),
    [tickets, owner, showClosed],
  );

  async function act(change: () => Promise<unknown>) {
    setError("");
    try {
      await change();
    } catch (cause) {
      setError(errorText(cause));
    } finally {
      await reload().catch(() => undefined);
    }
  }

  function onAction(ticket: TicketListItem, action: CardMenuAction) {
    if (action.type === "open") {
      router.push({ pathname: NURLINGS_TICKET_PATH, params: { ticketId: ticket.id } });
    } else if (action.type === "archive") {
      void act(() => changeTicket({ id: ticket.id, archived: true }));
    } else if (action.type === "approve") {
      void act(() => rpc("tickets/approve", { id: ticket.id }));
    } else if (isMoveTarget(ticket.status, action.status)) {
      const status: TicketStatus = action.status;
      // Shown now; the reload after the call puts the card back if the server refused.
      setTickets((rows) => rows.map((row) => (row.id === ticket.id ? { ...row, status } : row)));
      void act(() => changeTicket({ id: ticket.id, status }));
    }
  }

  if (enabled !== true) return <View style={{ flex: 1, backgroundColor: tokens.background }} />;

  return (
    <KeyboardAvoidingView
      behavior="padding"
      keyboardVerticalOffset={iosAtLeast(26) ? 0 : headerHeight}
      style={{ flex: 1, backgroundColor: tokens.background, paddingTop: topInset }}
    >
      <NurlingFilter
        bots={bots}
        value={owner}
        onChange={setOwner}
        showClosed={showClosed}
        onToggleClosed={() => setShowClosed((value) => !value)}
        showArchived={archived !== null}
        onToggleArchived={() => {
          if (archived) setArchived(null);
          else void loadArchived().catch((cause) => setError(errorText(cause)));
        }}
      />
      {error ? (
        <Text
          accessibilityRole="alert"
          style={[
            typeScale.caption,
            { color: tokens.destructive, paddingHorizontal: 16, paddingVertical: 6 },
          ]}
        >
          {error}
        </Text>
      ) : null}
      {archived ? (
        <FlatList
          testID="board-archived-list"
          style={{ flex: 1 }}
          data={archived}
          keyExtractor={(row) => row.id}
          // Back from a restored ticket, the list reads again.
          refreshing={refreshing}
          onRefresh={() => {
            setRefreshing(true);
            void loadArchived()
              .catch((cause) => setError(errorText(cause)))
              .finally(() => setRefreshing(false));
          }}
          ListEmptyComponent={
            <Text
              style={[
                typeScale.body,
                { color: tokens.mutedForeground, textAlign: "center", padding: 24 },
              ]}
            >
              {t`No archived tickets`}
            </Text>
          }
          renderItem={({ item }) => (
            <Pressable
              accessibilityRole="button"
              onPress={() =>
                router.push({ pathname: NURLINGS_TICKET_PATH, params: { ticketId: item.id } })
              }
              style={{ flexDirection: "row", gap: 12, paddingHorizontal: 16, paddingVertical: 14 }}
            >
              <Text style={[typeScale.caption, { color: tokens.mutedForeground }]}>{item.ref}</Text>
              <Text
                numberOfLines={1}
                style={[typeScale.body, { flex: 1, color: tokens.foreground }]}
              >
                {item.title}
              </Text>
            </Pressable>
          )}
        />
      ) : null}
      <View style={{ flex: 1, display: archived ? "none" : "flex" }}>
        <BoardPages
          columns={columns}
          bots={bots}
          timeZone={timeZone}
          bottomInset={12}
          refreshing={refreshing}
          onRefresh={() => {
            setRefreshing(true);
            void reload()
              .catch((cause) => setError(errorText(cause)))
              .finally(() => setRefreshing(false));
          }}
          onAction={onAction}
        />
      </View>
      <View style={{ paddingBottom: Math.max(insets.bottom, 8) }}>
        <QuickAdd
          bots={bots}
          onCreated={() => void reload().catch(() => undefined)}
          onError={setError}
        />
      </View>
    </KeyboardAvoidingView>
  );
}

/** The board's own columns, or the archived tickets that stay off them. */
async function listTickets(scope: "board" | "archived") {
  return (await rpc("tickets/list", scope === "board" ? {} : { scope })).tickets;
}

/** A move or an archive: both are the same ticket update on the server. */
function changeTicket(change: { id: string; status?: TicketStatus; archived?: boolean }) {
  return rpc("tickets/update", change);
}
