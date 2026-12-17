import type { BotAvatarFinish } from "@rakazo/contracts";
import {
  ACTIVE_RUN_STATUSES,
  avatarIdentitySeed,
  BRAND_BLOB_SHAPE_INDEX,
  organicAvatarPath,
  organicBotAvatarFrame,
  PICKABLE_ORGANIC_SHAPE_INDEXES,
} from "@rakazo/core";
import type { ReactNode } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { AvatarFinishProvider } from "./avatar-finish.js";
import {
  BOT_COLORS,
  BotAvatar,
  DEFAULT_BOT_AVATAR_COLOR,
  defaultBotAvatarValue,
  parseBotAvatar,
  resolvePersonaColorDef,
} from "./bot-avatar.js";
import { BotShapePreview } from "./components/ui/bot-shape-preview.js";

describe("BotAvatar", () => {
  // Button sizes any SVG without a size class, which beats width/height attributes but not inline styles.
  it("sizes the shape with an inline style so icon sizing in a button cannot shrink it", () => {
    const html = renderToString(<BotAvatar color="#8B5CF6::shape_0" size={26} />);
    const shape = html.match(/<svg[^>]*rakazo-organic-avatar[^>]*>/)?.[0];
    expect(shape).toMatch(/style="[^"]*width:26px;height:26px/);
  });

  it.each([...ACTIVE_RUN_STATUSES])("marks active run status %s as working", (status) => {
    const html = renderToString(<BotAvatar color="#3B82F6" status={status} />);
    expect(html).toContain("<svg");
    expect(html).toContain('data-working="true"');
  });

  it("keeps working attribute false when idle", () => {
    const html = renderToString(<BotAvatar color="#F59E0B" status="idle" />);
    expect(html).toContain('data-working="false"');
  });

  it("renders distinct shapes for distinct bot identities", () => {
    const maya = renderToString(<BotAvatar color={DEFAULT_BOT_AVATAR_COLOR} identity="maya" />);
    const github = renderToString(<BotAvatar color={DEFAULT_BOT_AVATAR_COLOR} identity="github" />);
    expect(maya).not.toEqual(github);
  });

  it("parses shape indexes from encoded color values", () => {
    const parsed = parseBotAvatar(`${DEFAULT_BOT_AVATAR_COLOR}::shape_3`);
    expect(parsed.color).toBe(DEFAULT_BOT_AVATAR_COLOR);
    expect(parsed.shapeIndex).toBe(3);
    expect(parsed.isImage).toBe(false);
  });

  it("keeps shape indexes up to 21 and wraps after that", () => {
    expect(parseBotAvatar(`${DEFAULT_BOT_AVATAR_COLOR}::shape_21`).shapeIndex).toBe(21);
    expect(parseBotAvatar(`${DEFAULT_BOT_AVATAR_COLOR}::shape_22`).shapeIndex).toBe(0);
  });

  it("normalizes malformed shape suffixes to shape 0", () => {
    expect(parseBotAvatar(`${DEFAULT_BOT_AVATAR_COLOR}::shape_-1`).shapeIndex).toBe(0);
    expect(parseBotAvatar(`${DEFAULT_BOT_AVATAR_COLOR}::shape_3junk`).shapeIndex).toBe(0);
    expect(parseBotAvatar(`${DEFAULT_BOT_AVATAR_COLOR}::shape_`).shapeIndex).toBe(0);
  });

  it("resolves explicit colors and shapes", () => {
    expect(resolvePersonaColorDef("bot", "#10B981").hex).toBe("#00C972");
    expect(resolvePersonaColorDef("bot", "#fff").hex).toBe("#fff");
    expect(BOT_COLORS.length).toBeGreaterThan(0);
  });

  it("falls back to the identity palette for invalid custom hex", () => {
    expect(resolvePersonaColorDef("bot", "#zzzzzz")).toEqual(resolvePersonaColorDef("bot"));
    expect(resolvePersonaColorDef("bot", "#ggg")).toEqual(resolvePersonaColorDef("bot"));
  });

  it("renders uploaded images without the geometric svg", () => {
    const html = renderToString(
      <BotAvatar color="data:image/png;base64,abc" identity="maya" size={32} />,
    );
    expect(html).toContain("<img");
    expect(html).not.toContain("<path");
    expect(html).not.toContain("bot-character-eyes");
  });

  it("keeps a working photo ring outside the clipped image and uses the status token", () => {
    const html = renderToString(
      <BotAvatar color="data:image/png;base64,abc" identity="maya" size={32} status="running" />,
    );
    expect(html).toContain('class="rakazo-bot-avatar relative shrink-0 select-none"');
    expect(html).toContain("rakazo-bot-avatar-picture");
    expect(html).toContain("rakazo-bot-avatar-ring-working");
    expect(html).toContain("stroke-status-working");
    expect(html).toContain('data-working="true"');
    expect(html.indexOf("rakazo-bot-avatar-picture")).toBeLessThan(
      html.indexOf("rakazo-bot-avatar-ring"),
    );
  });

  it("keeps idle photo avatars ring-free", () => {
    const html = renderToString(
      <BotAvatar color="data:image/png;base64,abc" identity="maya" size={32} status="idle" />,
    );
    expect(html).toContain("rakazo-bot-avatar-picture");
    expect(html).toContain('data-working="false"');
    expect(html).not.toContain("rakazo-bot-avatar-ring");
  });

  it("does not treat arbitrary http(s) color values as remote images", () => {
    const parsed = parseBotAvatar("https://evil.example/track.png");
    expect(parsed.isImage).toBe(false);
    expect(parsed.imageUrl).toBeUndefined();
    const html = renderToString(
      <BotAvatar color="https://evil.example/track.png" identity="maya" size={32} />,
    );
    expect(html).not.toContain("<img");
    expect(html).not.toContain("evil.example");
  });

  it("restores a plain color that renders the organic body instead of a pinned shape", () => {
    expect(defaultBotAvatarValue(`${DEFAULT_BOT_AVATAR_COLOR}::shape_3`)).toBe(
      DEFAULT_BOT_AVATAR_COLOR,
    );
    expect(defaultBotAvatarValue("#EAB308::shape_1")).toBe("#EAB308");
    expect(defaultBotAvatarValue("#abc::shape_2")).toBe("#abc");
    expect(defaultBotAvatarValue("#fff")).toBe("#fff");
    expect(defaultBotAvatarValue("data:image/png;base64,abc")).toBe(DEFAULT_BOT_AVATAR_COLOR);
    expect(defaultBotAvatarValue("#zzzzzz::shape_1")).toBe(DEFAULT_BOT_AVATAR_COLOR);
    expect(defaultBotAvatarValue("")).toBe(DEFAULT_BOT_AVATAR_COLOR);

    const restored = renderToString(
      <BotAvatar
        color={defaultBotAvatarValue(`${DEFAULT_BOT_AVATAR_COLOR}::shape_4`)}
        identity="maya"
      />,
    );
    const shaped = renderToString(
      <BotAvatar color={`${DEFAULT_BOT_AVATAR_COLOR}::shape_4`} identity="maya" />,
    );
    expect(restored).toContain("rakazo-organic-avatar");
    expect(shaped).toBe(
      renderToString(<BotAvatar color={DEFAULT_BOT_AVATAR_COLOR} identity="maya" />),
    );
  });

  it("exposes shape picker name and pressed state", () => {
    const html = renderToString(
      <BotShapePreview
        label="Shape 1"
        color="#8B5CF6::shape_9"
        selected
        onClick={() => undefined}
      />,
    );
    expect(html).toContain('aria-label="Shape 1"');
    expect(html).toContain('aria-pressed="true"');
    expect(html).toContain("focus-visible:ring-2");
  });

  it("previews an organic body when no studio shape is given", () => {
    const html = renderToString(
      <BotShapePreview identity="maya" label="Shape 1" color="#8B5CF6" selected={false} />,
    );
    expect(html).toContain('aria-label="Shape 1"');
    expect(html).toContain("rakazo-organic-avatar");
  });

  it("shows the working state only while a run works", () => {
    const stateOf = (status?: string) =>
      renderToString(<BotAvatar color="#8B5CF6" status={status} />).match(
        /data-state="(\w+)"/,
      )?.[1];
    expect(stateOf()).toBe("idle");
    expect(stateOf("running")).toBe("working");
    expect(stateOf("waiting_input")).toBe("needs");
    expect(stateOf("failed")).toBe("blocked");
    expect(stateOf("completed")).toBe("idle");
  });

  it("draws every plain-colour bot with the organic body", () => {
    const html = renderToString(<BotAvatar color={DEFAULT_BOT_AVATAR_COLOR} identity="maya" />);
    expect(html).toContain("rakazo-organic-avatar");
    expect(html).not.toContain("rakazo-bot-avatar-visor");
  });

  it("keeps uploaded images", () => {
    const html = renderToString(<BotAvatar color="data:image/png;base64,abc" identity="maya" />);
    expect(html).toContain("<img");
    expect(html).not.toContain("rakazo-organic-avatar");
  });

  it("draws a retired static shape as the organic body its bot id picks", () => {
    const retired = renderToString(
      <BotAvatar color={`${DEFAULT_BOT_AVATAR_COLOR}::shape_3`} identity="maya" />,
    );
    expect(retired).toBe(
      renderToString(<BotAvatar color={DEFAULT_BOT_AVATAR_COLOR} identity="maya" />),
    );
    expect(retired).not.toContain("bot-character-eyes");
  });

  it.each([9, 10, 11])("draws shape_%i with its own body and pill eyes", (index) => {
    const frame = organicBotAvatarFrame(index);
    const html = renderToString(<BotAvatar color={`#8B5CF6::shape_${index}`} identity="maya" />);
    expect(html).toContain(frame?.path);
    expect(html).not.toContain(organicAvatarPath(avatarIdentitySeed("maya")));
    // The stored gloss arc is drawn, and there are two pill eyes.
    expect(frame?.gloss).toMatch(/^M/);
    expect(html).toContain(frame?.gloss);
    expect(html.match(/<rect/g)).toHaveLength(2);
    expect(html).not.toContain("<animate");
  });

  it("fills the organic body with the resolved palette hex when the custom color is invalid", () => {
    const fallback = resolvePersonaColorDef("maya", "#zzzzzz");
    const html = renderToString(<BotAvatar color="#zzzzzz" identity="maya" />);
    expect(html).toContain("rakazo-organic-avatar");
    expect(html).toContain(`--c0:${fallback.hex}`);
    expect(html).not.toContain("#zzzzzz");
  });

  it("draws the brand blob as an organic avatar with its own body and pill eyes", () => {
    const index = BRAND_BLOB_SHAPE_INDEX;
    const colorDef = resolvePersonaColorDef("chief", DEFAULT_BOT_AVATAR_COLOR);
    const html = renderToString(
      <BotAvatar color={`${DEFAULT_BOT_AVATAR_COLOR}::shape_${index}`} identity="chief" />,
    );
    expect(html).toContain("rakazo-organic-avatar");
    expect(html).not.toContain("rakazo-bot-avatar");
    expect(html).not.toContain("url(#bot-ink-");
    expect(html).toContain(`--c0:${colorDef.hex}`);
    expect(html).toContain(organicBotAvatarFrame(index)?.path);
    expect(html.match(/<rect/g)).toHaveLength(2);
    expect(html).not.toContain("<ellipse");
    expect(html).toContain("rotate(-13)");
    expect(html).toContain('data-glint-tone="ink"');
    // The blob keeps its outline, so there is nothing to morph between.
    expect(html).not.toContain("<animate");
  });

  it("previews every pickable body in the shape picker", () => {
    for (const index of PICKABLE_ORGANIC_SHAPE_INDEXES) {
      const html = renderToString(
        <BotShapePreview
          label="Shape"
          color={`#8B5CF6::shape_${index}`}
          onClick={() => undefined}
        />,
      );
      expect(html).toContain(organicBotAvatarFrame(index)?.path);
    }
  });

  it("gives the brand blob the organic working state and eye patterns, like every retired shape", () => {
    const index = BRAND_BLOB_SHAPE_INDEX;
    const render = (color: string, identity: string, status?: string) =>
      renderToString(<BotAvatar color={color} identity={identity} status={status} />);
    const blob = render(`#8B5CF6::shape_${index}`, "chief", "running");
    expect(blob).toContain('data-working="true"');
    expect(blob).toMatch(/data-eye-pattern="[0-3]"/);
    expect(blob).toContain('data-state="working"');
    expect(blob).not.toContain("rakazo-bot-avatar-ring");

    const patterns = new Set(
      ["a", "b", "c", "d", "e", "f", "g", "h"].map(
        (id) => render(`#8B5CF6::shape_${index}`, id).match(/data-eye-pattern="(\d)"/)?.[1],
      ),
    );
    expect(patterns.size).toBeGreaterThan(1);
    expect(render(`#8B5CF6::shape_${index}`, "chief")).toBe(
      render(`#8B5CF6::shape_${index}`, "chief"),
    );

    const retired = render("#8B5CF6::shape_3", "chief", "running");
    expect(retired).toContain("rakazo-organic-avatar");
    expect(retired).not.toContain("rakazo-bot-avatar-ring");
  });
});

describe("avatar finish", () => {
  const draw = (finish: BotAvatarFinish | undefined, node: ReactNode) =>
    renderToString(
      finish ? <AvatarFinishProvider value={finish}>{node}</AvatarFinishProvider> : node,
    );

  it("draws glint with no provider, exactly as with an explicit glint", () => {
    for (const color of ["#8B5CF6", "#8B5CF6::shape_3", "#8B5CF6::shape_8"]) {
      const bare = draw(undefined, <BotAvatar color={color} identity="atlas" />);
      expect(bare).toContain('data-glint="true"');
      expect(bare).toContain("rakazo-av-gloss");
      expect(bare).toContain("rakazo-av-catch");
      expect(draw("glint", <BotAvatar color={color} identity="atlas" />)).toBe(bare);
    }
  });

  it("strips the gloss, catchlights and depth shading from organic bodies when flat", () => {
    // A plain colour, a hashed family shape and the brand blob all lose the effects.
    for (const color of ["#8B5CF6", "#8B5CF6::shape_3", "#8B5CF6::shape_8"]) {
      const flat = draw("flat", <BotAvatar color={color} identity="atlas" />);
      expect(flat).toContain('data-glint="false"');
      expect(flat).not.toContain("rakazo-av-gloss");
      expect(flat).not.toContain("-shade)");
      // The body and the eyes are still drawn.
      expect(flat).toContain("rakazo-av-fill");
      expect(flat.match(/<rect/g)).toHaveLength(2);
    }
  });

  it("strips the shading, shadows, eye sheen and glint from the logo avatar when flat", () => {
    const logo = <BotAvatar color="#8B5CF6" identity="atlas" avatarSet="rakazo" />;
    const glint = draw("glint", logo);
    expect(glint).toContain("logo-avatar-glint");
    expect(glint).toContain('fill="url(#body-shade-');
    expect(glint).toContain('fill="url(#hand-left-shadow-');
    expect(glint).toContain('fill="url(#logo-eye-');
    const flat = draw("flat", logo);
    expect(flat).not.toContain("logo-avatar-glint");
    // Only the paths that paint with them are gone; the shared lighting definitions are not drawn.
    expect(flat).not.toContain('fill="url(#body-shade-');
    expect(flat).not.toContain('fill="url(#hand-left-shadow-');
    expect(flat).not.toContain('fill="url(#hand-left-light-');
    expect(flat).not.toContain('fill="url(#logo-eye-');
    // The body, hands and eyes still draw.
    expect(flat).toContain("logo-avatar-body");
    expect(flat.match(/<ellipse/g)).toHaveLength(2);
  });
});
