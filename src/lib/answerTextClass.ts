/**
 * Reading style of answer text (rules in globals.css, .answer-text). English is set in Inter: the Latin
 * letters of the Bangla font are narrow and light. The first letter decides, so the font never changes
 * while the text is being typed out.
 */
export function answerTextClass(text: string, compact = false): string {
  const first = text.match(/[A-Za-z\u0980-\u09E5]/)?.[0] ?? '';
  const latin = /[A-Za-z]/.test(first);
  return `answer-text${compact ? ' answer-text-compact' : ''}${latin ? ' answer-text-latin' : ''}`;
}
