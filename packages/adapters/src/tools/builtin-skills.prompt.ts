import { buildSkillMd } from "@rakazo/core";

/**
 * Built-in Agent Skills (SKILL.md recipes) available to every user.
 * Only generic how-tos; no account-specific content.
 * Descriptions show in the / picker (truncated at 72) and inject every turn in the skills catalog.
 */
const SKILLS: Array<{ name: string; description: string; body: string }> = [
  {
    name: "Grill Me",
    description: "Interview me relentlessly about a plan or design until we align.",
    body: `Interview the user relentlessly about every aspect of their plan or design until you reach a shared understanding. Walk down each branch of the decision tree, resolving dependencies between decisions one by one. For each question, provide your recommended answer.

Ask one question at a time.

If a question can be answered by exploring the codebase or available context, explore it instead of asking.`,
  },
  {
    name: "Dashboards",
    description: "Build a clean HTML dashboard artifact: layout, charts, tiles",
    body: `Build a dashboard as one self-contained HTML file and attach it with attach_file, giving it a name and a one-line description. To refresh it, attach again with the exact same name so it becomes a new version.

The page runs isolated: no network, no external scripts, fonts or images, so inline everything (CSS, JavaScript, SVG) and embed the first numbers in the file.

Look: monochrome. Ink text on a plain surface, muted greys for secondary text and borders, one accent only for a real status (red problem, green ok, amber warning). Follow the viewer with \`prefers-color-scheme\`. System font, no decoration, generous spacing, rounded 8px cards.

\`\`\`html
<style>
:root{--bg:#fff;--fg:#111;--muted:#6b6b6b;--line:#e5e5e5;--card:#fafafa}
@media(prefers-color-scheme:dark){:root{--bg:#111;--fg:#f2f2f2;--muted:#9a9a9a;--line:#2a2a2a;--card:#181818}}
body{margin:0;padding:24px;background:var(--bg);color:var(--fg);font:14px system-ui,sans-serif}
.tiles{display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:12px}
.tile{background:var(--card);border:1px solid var(--line);border-radius:8px;padding:16px}
.tile b{display:block;font-size:28px}.tile span{color:var(--muted)}
</style>
\`\`\`

Live numbers: keep the data in its own JSON file and attach it with attach_file under a fixed name (for example sales.json); to refresh, attach it again with the same name and leave the dashboard alone. In the Artifacts tab the page can read the latest version of a JSON file made by the same bot, and should re-read it every 10 seconds:

\`\`\`js
const load = (name) => new Promise((done) => {
  const id = Math.random().toString(36).slice(2);
  const onReply = (e) => { if (e.data && e.data.id === id) { removeEventListener("message", onReply); done(e.data.value); } };
  addEventListener("message", onReply);
  parent.postMessage({ type: "nurlings:data", id, name }, "*");
});
// load("sales.json").then(draw); setInterval(() => load("sales.json").then(draw), 10000);
\`\`\`

It resolves to null when the file does not exist or this view cannot read it, so show an empty state. Everywhere else (chat previews) the page only has the numbers embedded in the HTML.

Layout: a title, a row of stat tiles (one big number plus a short label), then one chart or table per question the user asked. Draw charts as inline SVG: bars for comparing, lines for change over time, no pie charts, label axes and units, start bars at zero. Tables get right-aligned numbers. Show an empty state in words when there is no data. Keep it to what the user asked for; do not add sections to fill space.`,
  },
  {
    name: "Nurlings",
    description: "How to use or set up Nurlings: chat apps, computer, billing, hosting",
    body: `Nurlings is Nurturist AI's product. Nurturist AI is a small AI automation agency that builds workflow systems, AI agents and CRM automations for real estate wholesalers and investors, senior care, and service businesses.

Answer questions about Nurlings from this skill's own text. If the answer isn't covered here, say it isn't documented yet instead of guessing. Never present Rakazo's docs as Nurlings docs. Never invent menus, buttons, steps, links, features or pricing. Account-specific facts (credit balance, plan, usage) aren't covered here: point to the screen that shows them.`,
  },
];

export const BUILTIN_AGENT_SKILLS: Array<{
  name: string;
  description: string;
  content: string;
}> = SKILLS.map(({ name, description, body }) => ({
  name,
  description,
  content: buildSkillMd({ name, description, body }),
}));
