<script setup lang="ts">
import { computed, ref } from "vue";
import type { SourceCitation } from "../types";

interface SourceMedia {
  type: "image" | "video";
  url: string;
  alt: string;
}

const props = defineProps<{
  source: SourceCitation;
  toggleHint: string;
  openLabel: string;
}>();

const DOCUMENT_BODY_MARKERS = ["【常见问法】", "【解答】"];
const previewMedia = ref<SourceMedia | null>(null);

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
  if (!title || !content) return null;
  return { title, content };
}

function mediaTypeForUrl(url: string): SourceMedia["type"] {
  const path = url.split(/[?#]/)[0].toLowerCase();
  return /\.(mp4|webm|ogg|ogv|mov|m4v)$/.test(path) ? "video" : "image";
}

function extractMarkdownMedia(value: string): { text: string; media: SourceMedia[] } {
  const media: SourceMedia[] = [];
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

  text = text.replace(/!\[([^\]]*)\]\(([^)\s]+)(?:\s+["'][^"']*["'])?\)/g, (_match, alt: string, url: string) => {
    media.push({ type: mediaTypeForUrl(url), url, alt: alt.trim() });
    return alt.trim();
  });

  return {
    text: text.replace(/[ \t]+\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim(),
    media,
  };
}

const normalizedSource = computed(() => {
  const rawContent = props.source.content || props.source.snippet || "";
  const parsed = splitMarkdownHeading(rawContent);
  if (!parsed) {
    return {
      title: props.source.title,
      content: rawContent,
    };
  }
  return parsed;
});

const sourceBody = computed(() => extractMarkdownMedia(normalizedSource.value.content));

function openPreview(media: SourceMedia) {
  previewMedia.value = media;
}

function closePreview() {
  previewMedia.value = null;
}
</script>

<template>
  <details class="source-accordion">
    <summary class="source-summary">
      <span class="source-summary-title">{{ normalizedSource.title }}</span>
      <span class="source-summary-end">
        <span class="source-summary-meta">{{ toggleHint }}</span>
        <svg class="source-chevron" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M6 9l6 6 6-6" />
        </svg>
      </span>
    </summary>
    <div class="source-panel-body">
      <div class="source-snippet source-snippet--full">
        <div class="source-snippet-text source-snippet-text--clamped">
          {{ sourceBody.text }}
        </div>
        <div v-if="sourceBody.media.length" class="source-media-list">
          <template v-for="media in sourceBody.media" :key="`${media.type}-${media.url}`">
            <button
              v-if="media.type === 'image'"
              type="button"
              class="source-media-button"
              :aria-label="media.alt || normalizedSource.title"
              @dblclick="openPreview(media)"
              @keydown.enter.prevent="openPreview(media)"
              @keydown.space.prevent="openPreview(media)"
            >
              <img
                class="source-media-image"
                :src="media.url"
                :alt="media.alt || normalizedSource.title"
                loading="lazy"
              />
            </button>
            <video
              v-else
              class="source-media-video"
              :src="media.url"
              controls
              preload="metadata"
            />
          </template>
        </div>
      </div>
      <a href="#" class="source-full-link" @click.prevent>
        {{ openLabel }}
      </a>
    </div>
    <div
      v-if="previewMedia"
      class="media-preview-backdrop"
      role="dialog"
      aria-modal="true"
      @click.self="closePreview"
    >
      <div class="media-preview-panel">
        <button type="button" class="media-preview-close" aria-label="关闭预览" @click="closePreview">×</button>
        <img
          v-if="previewMedia.type === 'image'"
          class="media-preview-image"
          :src="previewMedia.url"
          :alt="previewMedia.alt || normalizedSource.title"
        />
        <video
          v-else
          class="media-preview-video"
          :src="previewMedia.url"
          controls
          autoplay
        />
      </div>
    </div>
  </details>
</template>
