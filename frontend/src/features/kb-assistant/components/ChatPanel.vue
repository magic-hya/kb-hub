<script setup lang="ts">
import ChatComposer from "./ChatComposer.vue";
import MessageBubble from "./MessageBubble.vue";
import StarterPrompts from "./StarterPrompts.vue";
import type { ChatMessage } from "../types";

defineProps<{
  title: string;
  heroBadge: string;
  messages: ChatMessage[];
  isThinking: boolean;
  isBusy: boolean;
  emptyHint: string;
  starterPrompts: string[];
  composerLabel: string;
  composerPlaceholder: string;
  sendLabel: string;
  assistantKicker: string;
  sourcesLabel: string;
  sourceToggleHint: string;
  sourceOpenLabel: string;
  disclaimer: string;
  thinkingTitle: string;
  thinkingSteps: string[];
  metaItems: { label: string; value: string }[];
}>();

defineEmits<{
  send: [message: string];
}>();
</script>

<template>
  <section class="card chat-panel" aria-labelledby="chat-heading">
    <div class="chat-panel-head">
      <div class="chat-panel-title-wrap">
        <span class="chat-panel-title-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
            <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
            <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
          </svg>
        </span>
        <h1 id="chat-heading" class="chat-panel-title">{{ title }}</h1>
      </div>
      <div class="chat-panel-head-trail">
        <div class="chat-panel-meta-inline" role="status" aria-live="polite" aria-atomic="true">
          <span class="meta-bar-chips">
            <span v-for="item in metaItems" :key="item.label" class="meta-chip">
              <span class="meta-chip-label">{{ item.label }}</span>
              <span class="meta-chip-value">{{ item.value }}</span>
            </span>
          </span>
        </div>
        <span class="chat-phase-badge">{{ heroBadge }}</span>
      </div>
    </div>

    <div class="chat-messages" :aria-label="title" role="log" aria-live="polite" aria-relevant="additions">
        <MessageBubble
          v-for="message in messages"
          :key="message.id"
          :message="message"
          :assistant-kicker="assistantKicker"
          :sources-label="sourcesLabel"
          :source-toggle-hint="sourceToggleHint"
          :source-open-label="sourceOpenLabel"
          :disclaimer="disclaimer"
        />

        <div v-if="isThinking" class="bubble bubble--assistant" aria-busy="true">
          <div class="search-loading" style="margin:0;border:none;background:transparent;padding:1rem 1rem 1.15rem;">
            <div class="thinking-block">
              <div class="thinking-head">
                <span>{{ thinkingTitle }}</span>
                <span class="thinking-dots" aria-hidden="true"><span /><span /><span /></span>
              </div>
              <ul class="thinking-steps">
                <li v-for="step in thinkingSteps" :key="step" class="thinking-line">{{ step }}</li>
              </ul>
            </div>
          </div>
        </div>
    </div>

    <p v-if="!messages.length && !isThinking" class="chat-empty-hint">{{ emptyHint }}</p>
    <StarterPrompts v-if="!messages.length && !isThinking" :items="starterPrompts" @select="$emit('send', $event)" />

    <ChatComposer
      :disabled="isBusy"
      :label="composerLabel"
      :placeholder="composerPlaceholder"
      :send-label="sendLabel"
      @send="$emit('send', $event)"
    />
  </section>
</template>
