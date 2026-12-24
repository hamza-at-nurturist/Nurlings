import type { TicketStatus } from "@rakazo/contracts";
import type { TicketIconKind } from "@rakazo/core/nurlings-board";
import {
  TICKET_ICON_DISC_R,
  TICKET_ICON_MARK_WIDTH,
  TICKET_ICON_RAY,
  TICKET_ICON_RAYS,
  TICKET_ICON_RING,
  TICKET_ICON_SHAPES,
  TICKET_ICON_TURN_MS,
} from "@rakazo/core/nurlings-board";
import { useEffect } from "react";
import { View } from "react-native";
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";
import Svg, { Circle, G, Path } from "react-native-svg";
import type { mobileTokens } from "../../lib/appearance/appearance";
import { useAvatarOnScreen } from "../../lib/bots/avatar-life";
import { ticketIconColor } from "../../lib/nurlings-board/ticket-icon-color";

type Tokens = ReturnType<typeof mobileTokens>;

/** Where a ticket stands: the web Board's icons, from the same shapes. */
export function TicketIcon({
  icon,
  tokens,
  size = 14,
}: {
  icon: TicketIconKind;
  tokens: Tokens;
  size?: number;
}) {
  const color = ticketIconColor(icon, tokens);
  return (
    <View
      testID={`ticket-icon-${icon}`}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={{ width: size, height: size }}
    >
      {icon === "working" ? (
        <WorkingIcon color={color} size={size} />
      ) : (
        <StillIcon icon={icon} color={color} cutout={tokens.background} size={size} />
      )}
    </View>
  );
}

function StillIcon({
  icon,
  color,
  cutout,
  size,
}: {
  icon: TicketStatus;
  color: string;
  cutout: string;
  size: number;
}) {
  const { ring, disc, fill, mark } = TICKET_ICON_SHAPES[icon];
  return (
    <Svg width={size} height={size} viewBox="0 0 16 16" fill="none">
      {ring ? (
        <Circle
          cx={8}
          cy={8}
          r={TICKET_ICON_RING.r}
          stroke={color}
          strokeWidth={TICKET_ICON_RING.width}
          strokeDasharray={ring === "dashed" ? TICKET_ICON_RING.dash : undefined}
        />
      ) : null}
      {disc ? <Circle cx={8} cy={8} r={TICKET_ICON_DISC_R} fill={color} /> : null}
      {fill ? <Path d={fill} fill={color} /> : null}
      {mark ? (
        <Path
          d={mark}
          stroke={disc ? cutout : color}
          strokeWidth={TICKET_ICON_MARK_WIDTH}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ) : null}
    </Svg>
  );
}

/** Turns one ray at a time, only while it can be seen. */
function WorkingIcon({ color, size }: { color: string; size: number }) {
  const onScreen = useAvatarOnScreen();
  const reducedMotion = useReducedMotion();
  const turns = useSharedValue(0);
  useEffect(() => {
    if (reducedMotion || !onScreen) return;
    turns.value = 0;
    turns.value = withRepeat(
      withTiming(1, {
        duration: TICKET_ICON_TURN_MS,
        easing: Easing.steps(TICKET_ICON_RAYS.length, false),
      }),
      -1,
    );
    return () => cancelAnimation(turns);
  }, [turns, reducedMotion, onScreen]);
  const turning = useAnimatedStyle(() => ({ transform: [{ rotate: `${turns.value * 360}deg` }] }));
  return (
    <Animated.View style={turning}>
      <Svg width={size} height={size} viewBox="0 0 16 16" fill="none">
        {TICKET_ICON_RAYS.map(({ angle, opacity }) => (
          <G key={angle} rotation={angle} origin="8, 8">
            <Path
              d={TICKET_ICON_RAY}
              stroke={color}
              strokeOpacity={opacity}
              strokeWidth={1.7}
              strokeLinecap="round"
            />
          </G>
        ))}
      </Svg>
    </Animated.View>
  );
}
