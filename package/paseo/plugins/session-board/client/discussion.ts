/** Quote the selected item so replies retain their question and section. */
export function quoteBoardItem(section: string, text: string): string {
  const quote = text
    .split(/\r?\n/)
    .map((line) => `> ${line}`)
    .join("\n");
  return `セッションボード「${section}」の項目:\n${quote}`;
}

/** Append an editable discussion without replacing an existing draft. */
export function appendDiscussion(
  draft: string,
  section: string,
  text: string,
): string {
  const discussion = `${quoteBoardItem(section, text)}\n\nこの項目について議論したいです。\n`;
  return draft ? `${draft}\n\n${discussion}` : discussion;
}
