import type { SourceCitation } from "../types";

export interface DisplayMedia {
  type: "image" | "video";
  url: string;
  alt: string;
}

const DOCUMENT_BODY_MARKERS = ["【常见问法】", "【解答】"];

export function mediaTypeForUrl(url: string): DisplayMedia["type"] {
  const path = url.split(/[?#]/)[0].toLowerCase();
  return /\.(mp4|webm|ogg|ogv|mov|m4v)$/.test(path) ? "video" : "image";
}

function replaceMarkdownMedia(value: string, media: DisplayMedia[]): string {
  return value.replace(
    /!\[([^\]]*)\]\(([^)\s]+)(?:\s+["'][^"']*["'])?\)/g,
    (_match, alt: string, url: string) => {
      media.push({ type: mediaTypeForUrl(url), url, alt: alt.trim() });
      return alt.trim();
    },
  );
}

export function extractAssistantMedia(value: string): { text: string; media: DisplayMedia[] } {
  const media: DisplayMedia[] = [];
  const text = replaceMarkdownMedia(value, media);

  return {
    text: text
      .replace(/[ \t]+\n/g, "\n")
      .replace(/^[ \t]*(?:[-*+]|\d+[.)])[ \t]*$/gm, "")
      .replace(/\n{3,}/g, "\n\n")
      .trim(),
    media,
  };
}

export function extractSourceMedia(value: string): { text: string; media: DisplayMedia[] } {
  const media: DisplayMedia[] = [];
  let text = value.replace(
    /<video\b[^>]*src=["']([^"']+)["'][^>]*>[\s\S]*?<\/video>/gi,
    (_match, url: string) => {
      media.push({ type: "video", url, alt: "video" });
      return "";
    },
  );
  text = text.replace(
    /<video\b[^>]*>[\s\S]*?<source\b[^>]*src=["']([^"']+)["'][^>]*>[\s\S]*?<\/video>/gi,
    (_match, url: string) => {
      media.push({ type: "video", url, alt: "video" });
      return "";
    },
  );
  text = replaceMarkdownMedia(text, media);

  return {
    text: text.replace(/[ \t]+\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim(),
    media,
  };
}

function splitMarkdownHeading(value: string): { title: string; content: string } | null {
  const text = value.replace(/\r\n/g, "\n").replace(/\r/g, "\n").trim();
  if (text.startsWith("#")) {
    const withoutHeadingMarker = text.replace(/^#+\s*/, "").trim();
    const markerIndexes = DOCUMENT_BODY_MARKERS.map((marker) => withoutHeadingMarker.indexOf(marker)).filter(
      (index) => index >= 0,
    );
    if (markerIndexes.length) {
      const bodyStart = Math.min(...markerIndexes);
      const title = withoutHeadingMarker.slice(0, bodyStart).trim();
      const content = withoutHeadingMarker.slice(bodyStart).trim();
      if (title && content) return { title, content };
    }
  }

  const lines = text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
  if (lines.length < 2 || !lines[0].startsWith("#")) return null;

  const title = lines[0].replace(/^#+\s*/, "").trim();
  const content = lines.slice(1).join("\n").trim();
  return title && content ? { title, content } : null;
}

export function normalizeSource(source: SourceCitation): { title: string; content: string } {
  const content = source.content || source.snippet || "";
  return splitMarkdownHeading(content) ?? { title: source.title, content };
}
