<script setup lang="ts">
import type { SourceCitation } from "../types";

defineProps<{
  source: SourceCitation;
  toggleHint: string;
  openLabel: string;
}>();
</script>

<template>
  <details class="source-accordion">
    <summary class="source-summary">
      <span class="source-summary-title">{{ source.title }}</span>
      <span class="source-summary-end">
        <span class="source-summary-meta">{{ toggleHint }}</span>
        <svg class="source-chevron" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M6 9l6 6 6-6" />
        </svg>
      </span>
    </summary>
    <div class="source-panel-body">
      <p class="source-snippet source-snippet--full">
        {{ source.snippet }}
      </p>
      <a href="#" class="source-full-link" @click.prevent>
        {{ openLabel }}
      </a>
    </div>
  </details>
</template>
