/** Text that shows as written inside a Markdown link's label. */
export function escapeMarkdownLabel(text: string): string {
  return text.replace(/\s+/g, " ").replace(/[\\[\]*_`<>~]/g, "\\$&");
}
