export function normalizeText(value: string): string {
  return String(value || "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

export function normalizeForMatch(value: string): string {
  return String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

export function excerptFromBody(body: string, maxLength: number): string {
  const first = String(body).split(/\n\n+/)[0] || body;
  const line = first.replace(/\n/g, " ").trim();
  if (line.length <= maxLength) return line;
  return `${line.slice(0, maxLength - 1).trim()}…`;
}

export function makeSourceId(language: string, index: number, title: string): string {
  return `kb-${language}-${index}-${title.slice(0, 18).replace(/\W/g, "")}`;
}
