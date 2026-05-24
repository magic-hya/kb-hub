<script setup lang="ts">
import SourceAccordion from "./SourceAccordion.vue";
import type { ChatMessage } from "../types";

defineProps<{
  message: ChatMessage;
  assistantKicker: string;
  sourcesLabel: string;
  sourceToggleHint: string;
  sourceOpenLabel: string;
  disclaimer: string;
}>();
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
      <div class="bubble-body" :class="{ 'bubble-body--streaming': typeof message.streamReveal === 'number' }">
        {{ message.text }}<span v-if="typeof message.streamReveal === 'number'" class="stream-cursor" aria-hidden="true" />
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
