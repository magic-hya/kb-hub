export const THINKING_MS = 1350;

export function nextCharDelay(text: string, index: number): number {
  const ch = text.charAt(index);
  if (/[。！？.!?]/.test(ch)) return 165;
  if (/[;；，,、]/.test(ch)) return 95;
  if (ch === "\n") return 55;
  if (/\s/.test(ch)) return 9;
  if (/[\u4e00-\u9fff\u3000-\u303f\uff00-\uffef]/.test(ch)) return 20;
  return 13;
}

export function revealText(text: string, count: number): string {
  return text.slice(0, Math.max(0, Math.min(count, text.length)));
}
