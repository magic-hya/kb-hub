<script setup lang="ts">
import { formatUpdateDate } from "@/shared/utils/date";
import type { LanguageId, RecentUpdate } from "../types";

defineProps<{
  title: string;
  items: RecentUpdate[];
  language: LanguageId;
  legacyLabel: string;
}>();
</script>

<template>
  <section class="side-card updates-feed">
    <h3>{{ title }}</h3>
    <ul>
      <li v-for="item in items" :key="`${item.date}-${item.title}`">
        <span class="upd-title">{{ item.title }}</span>
        <time class="upd-time" :datetime="item.date">{{ formatUpdateDate(item.date, language) }}</time>
      </li>
    </ul>
    <a href="#" class="weak-link" @click.prevent>
      <span aria-hidden="true">↗</span>
      {{ legacyLabel }}
    </a>
  </section>
</template>
