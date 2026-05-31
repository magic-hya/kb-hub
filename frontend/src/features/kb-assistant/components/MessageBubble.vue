<script setup lang="ts">
import { computed, ref } from "vue";
import SourceAccordion from "./SourceAccordion.vue";
import type { ChatMessage } from "../types";

interface ChatMedia {
  type: "image" | "video";
  url: string;
  alt: string;
}

const props = defineProps<{
  message: ChatMessage;
  assistantKicker: string;
  sourcesLabel: string;
  sourceToggleHint: string;
  sourceOpenLabel: string;
  disclaimer: string;
}>();

const previewMedia = ref<ChatMedia | null>(null);

function mediaTypeForUrl(url: string): ChatMedia["type"] {
  const path = url.split(/[?#]/)[0].toLowerCase();
  return /\.(mp4|webm|ogg|ogv|mov|m4v)$/.test(path) ? "video" : "image";
}

function extractMarkdownMedia(value: string): { text: string; media: ChatMedia[] } {
  const media: ChatMedia[] = [];
  const text = value.replace(
    /!\[([^\]]*)\]\(([^)\s]+)(?:\s+["'][^"']*["'])?\)/g,
    (_match, alt: string, url: string) => {
      media.push({ type: mediaTypeForUrl(url), url, alt: alt.trim() });
      return alt.trim();
    },
  );

  return {
    text: text
      .replace(/[ \t]+\n/g, "\n")
      .replace(/^[ \t]*(?:[-*+]|\d+[.)])[ \t]*$/gm, "")
      .replace(/\n{3,}/g, "\n\n")
      .trim(),
    media,
  };
}

const assistantBody = computed(() => extractMarkdownMedia(props.message.text));

function openPreview(media: ChatMedia) {
  previewMedia.value = media;
}

function closePreview() {
  previewMedia.value = null;
}
</script>

<template>
  <article
    class="bubble"
    :class="
      message.role === 'user'
        ? 'bubble--user'
        : ['bubble--assistant', typeof message.streamReveal === 'number' ? 'bubble--streaming' : '']
    "
    :aria-busy="message.role === 'assistant' && typeof message.streamReveal === 'number'"
  >
    <template v-if="message.role === 'assistant'">
      <div class="bubble-kicker">{{ assistantKicker }}</div>
      <div
        v-if="assistantBody.text || typeof message.streamReveal === 'number'"
        class="bubble-body"
        :class="{ 'bubble-body--streaming': typeof message.streamReveal === 'number' }"
      >
        {{ assistantBody.text }}<span v-if="typeof message.streamReveal === 'number'" class="stream-cursor" aria-hidden="true" />
      </div>
      <div v-if="assistantBody.media.length" class="chat-media-list">
        <template v-for="media in assistantBody.media" :key="`${media.type}-${media.url}`">
          <button
            v-if="media.type === 'image'"
            type="button"
            class="chat-media-button"
            :aria-label="media.alt || assistantKicker"
            @dblclick="openPreview(media)"
            @keydown.enter.prevent="openPreview(media)"
            @keydown.space.prevent="openPreview(media)"
          >
            <img
              class="chat-media-image"
              :src="media.url"
              :alt="media.alt || assistantKicker"
              loading="lazy"
            />
          </button>
          <video
            v-else
            class="chat-media-video"
            :src="media.url"
            controls
            preload="metadata"
          />
        </template>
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
            :alt="previewMedia.alt || assistantKicker"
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
      <div v-if="message.sources?.length && typeof message.streamReveal !== 'number'" class="sources-block">
        <div class="sources-title">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
            <path d="M4 19.5A2.5 2.5 0 016.5 17H20" />
            <path d="M6.5 2H20v20H6.5A2.5 2.5 0 014 19.5v-15A2.5 2.5 0 016.5 2z" />
          </svg>
          {{ sourcesLabel }}
        </div>
        <SourceAccordion
          v-for="source in message.sources"
          :key="source.id"
          :source="source"
          :toggle-hint="sourceToggleHint"
          :open-label="sourceOpenLabel"
        />
      </div>
      <p v-if="typeof message.streamReveal !== 'number'" class="bubble-disclaimer">
        {{ disclaimer }}
      </p>
    </template>
    <template v-else>
      <div class="bubble-body">{{ message.text }}</div>
    </template>
  </article>
</template>
