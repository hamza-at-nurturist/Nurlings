import { brand } from "@nurlings/brand";
import type { BotAvatarSet, BotColorDef } from "@rakazo/contracts";
import {
  BOT_COLOR_LIST,
  BOT_COLORS,
  isIllustratedSet,
  parseBotAvatarValue,
} from "@rakazo/contracts";
import type { LogoAvatarActivity } from "@rakazo/core";
import {
  BRAND_BLOB_SHAPE_INDEX,
  DEFAULT_BOT_AVATAR_COLOR,
  isRunWaitingOnUser,
  isRunWorking,
  organicBotAvatarFrame,
  resolvePersonaColorDef,
  SHIPPED_BOT_AVATAR_SHAPE_KEYS,
  SHIPPED_BOT_AVATAR_SHAPES,
} from "@rakazo/core";
import type { ComponentProps } from "react";
import { lazy, memo, Suspense, useMemo, useState } from "react";
import {
  useBotAvatarActivity,
  useBotAvatarLive,
  useBotAvatarStateNames,
} from "./bot-avatar-activity.js";
import { BrandMark } from "./brand-mark.js";
import { useAvatarMotionVisibility } from "./hooks/use-avatar-motion-visibility.js";
import { cn } from "./lib/utils.js";
import { drawWorkingAvatar } from "./lib/working-avatar-clock.js";
import { LogoAvatar } from "./logo-avatar.js";
import { OrganicAvatar } from "./organic-avatar.js";
import "./styles.css";

export type { BotColorDef };
export { BOT_COLOR_LIST, BOT_COLORS, DEFAULT_BOT_AVATAR_COLOR, resolvePersonaColorDef };

export const BOT_SHAPES = SHIPPED_BOT_AVATAR_SHAPES;
export const SHIPPED_SHAPE_KEYS = SHIPPED_BOT_AVATAR_SHAPE_KEYS;

export const BOT_MASCOT_SHAPES = SHIPPED_SHAPE_KEYS.map(
  (k) => BOT_SHAPES[k] ?? FALLBACK_SHAPE_PATH,
);

const FALLBACK_SHAPE_PATH = BOT_SHAPES.hex ?? "";

const IllustratedAvatar = lazy(() =>
  import("./illustrated-avatar.js").catch(() => ({
    default: ({ color, identity, size }: BotAvatarProps) => (
      <BotAvatar color={color} identity={identity} size={size} activity="idle" />
    ),
  })),
);

export function parseBotAvatar(
  rawColor: string,
  _identity?: string,
): {
  color: string;
  shapeIndex?: number;
  isImage: boolean;
  imageUrl?: string;
} {
  // Only data: image URLs and the server's own avatar file route are rendered. Arbitrary
  // http(s)/blob values in `color` must not become <img src> (tracking when other members view
  // the bot).
  const parsed = parseBotAvatarValue(rawColor);
  if (parsed.kind === "image") {
    return { color: "#F97316", isImage: true, imageUrl: parsed.imageUrl };
  }
  if (parsed.kind === "shape") {
    return { color: parsed.color, shapeIndex: parsed.shapeIndex, isImage: false };
  }
  return { color: parsed.kind === "color" ? parsed.color : rawColor || "#F97316", isImage: false };
}

const AVATAR_HEX = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;

export function defaultBotAvatarValue(rawColor: string): string {
  const parsed = parseBotAvatar(rawColor);
  if (rawColor && !parsed.isImage && AVATAR_HEX.test(parsed.color)) return parsed.color;
  return DEFAULT_BOT_AVATAR_COLOR;
}

export interface BotAvatarProps {
  color: string;
  avatarSet?: BotAvatarSet;
  activity?: LogoAvatarActivity;
  size?: number;
  status?: string;
  identity?: string;
  /** The Nurling's name. With it the avatar is named "{name}, {state}"; without it it is decorative. */
  name?: string;
  /** The status of the ticket this avatar stands for, on views that show one. */
  ticketStatus?: string;
  /** The Nurling's computer is asleep. */
  asleep?: boolean;
  /** Real progress of the run, 0 to 1, when known. The ring shows only then. */
  progress?: number | null;
  className?: string;
}

export const BotAvatar = memo(function BotAvatar({
  color = "#F97316",
  avatarSet,
  activity,
  size = 36,
  status,
  identity = "",
  name,
  ticketStatus,
  asleep,
  progress,
  className,
}: BotAvatarProps) {
  const isWorking = isRunWorking(status) || isRunWaitingOnUser(status);
  const [failedImage, setFailedImage] = useState<string>();

  const parsed = useMemo(() => parseBotAvatar(color, identity), [color, identity]);
  const effectiveId = identity || parsed.color || "agent";

  const colorDef = useMemo(
    () => resolvePersonaColorDef(effectiveId, parsed.color),
    [effectiveId, parsed.color],
  );

  // An illustrated set draws a portrait (this fork offers none, but a bot may still carry one).
  const portrait = isIllustratedSet(avatarSet) && parseBotAvatarValue(color).kind === "color";
  const moving = portrait && size >= 32;
  const { ref, visible, reducedMotion } = useAvatarMotionVisibility<HTMLDivElement>(moving);
  const imageUrl = parsed.isImage ? parsed.imageUrl : undefined;
  // A photo that cannot load falls back to the bot's default look.
  if (portrait || (imageUrl && imageUrl !== failedImage)) {
    return (
      <div
        ref={ref}
        className={cn("rakazo-bot-avatar relative shrink-0 select-none", className)}
        data-working={isWorking}
        style={{ width: size, height: size }}
      >
        {portrait ? (
          <Suspense fallback={null}>
            <IllustratedAvatar
              animate={moving && visible && !reducedMotion}
              avatarSet={avatarSet}
              color={color}
              identity={effectiveId}
              size={size}
            />
          </Suspense>
        ) : (
          <div className="rakazo-bot-avatar-picture relative flex h-full w-full items-center justify-center overflow-hidden rounded-full border border-border bg-secondary">
            <img
              src={imageUrl}
              alt=""
              className="h-full w-full object-cover"
              onError={() => setFailedImage(imageUrl)}
            />
          </div>
        )}
        {isWorking ? (
          <svg
            className="rakazo-bot-avatar-ring rakazo-bot-avatar-ring-working absolute pointer-events-none"
            style={{
              inset: -4,
              width: size + 8,
              height: size + 8,
            }}
            viewBox="0 0 48 48"
            fill="none"
            aria-hidden="true"
          >
            <circle
              cx="24"
              cy="24"
              r="22"
              className="stroke-status-working"
              strokeWidth="3.2"
              strokeLinecap="round"
              strokeDasharray="45 80"
            />
          </svg>
        ) : null}
      </div>
    );
  }

  if (parsed.shapeIndex === undefined && avatarSet === "rakazo") {
    const Avatar = activity === undefined ? LiveLogoAvatar : LogoAvatar;
    return (
      <Avatar
        avatarValue={color ? colorDef.hex : undefined}
        identity={effectiveId}
        size={size}
        activity={activity}
        status={status}
        className={className}
      />
    );
  }
  // Shapes 9 to 11 and the brand blob (8) draw their own body and eyes; any other shape draws the
  // organic body the bot's id picks, in the stored colour.
  const frame =
    parsed.shapeIndex === undefined ? undefined : organicBotAvatarFrame(parsed.shapeIndex);
  return (
    <LiveOrganicAvatar
      color={colorDef.hex}
      identity={effectiveId}
      size={size}
      status={status}
      ticketStatus={ticketStatus}
      asleep={asleep}
      progress={progress}
      active={isWorking}
      frame={frame}
      reach={parsed.shapeIndex === BRAND_BLOB_SHAPE_INDEX ? 0.55 : 1}
      name={name}
      className={className}
    />
  );
});

/** An organic avatar that listens for its busy run's tool and reply writing only while that run is active. */
function LiveOrganicAvatar({
  active,
  identity,
  ...props
}: ComponentProps<typeof OrganicAvatar> & { active: boolean; identity: string }) {
  const live = useBotAvatarLive(identity, active);
  const stateNames = useBotAvatarStateNames();
  return (
    <OrganicAvatar
      {...props}
      identity={identity}
      tool={live.tool}
      composing={live.composing}
      stateNames={stateNames}
    />
  );
}

/** Only live Rakazo consumers subscribe to public activity updates. */
function LiveLogoAvatar({
  status,
  ...props
}: ComponentProps<typeof LogoAvatar> & { status?: string }) {
  const activity = useBotAvatarActivity(props.identity ?? "", status);
  return <LogoAvatar {...props} activity={activity} />;
}

export function Wordmark({ className }: { className?: string }) {
  return (
    <div className={cn("flex items-center gap-3", className)}>
      <div
        className="flex h-11 w-11 items-center justify-center rounded-full"
        style={{ backgroundColor: brand.colors.iconBackground, color: brand.colors.blob }}
      >
        <BrandMark className="h-5" />
      </div>
      <span
        // off-scale: wordmark sized to the 44px logo mark
        className="text-[28px] text-foreground"
        style={{
          fontFamily: `${brand.wordmarkFont.family}, ${brand.wordmarkFont.fallback}`,
          fontWeight: brand.wordmarkFont.weight,
          letterSpacing: brand.wordmarkFont.letterSpacing,
        }}
      >
        {brand.name}
      </span>
    </div>
  );
}
