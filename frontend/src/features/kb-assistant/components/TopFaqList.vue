<script setup lang="ts">
defineProps<{
  title: string;
  items: string[];
}>();

defineEmits<{
  select: [value: string];
}>();
</script>

<template>
  <section class="side-card top-faq">
    <h3>{{ title }}</h3>
    <ol class="top-faq-list">
      <li v-for="item in items" :key="item">
        <button
          type="button"
          class="top-faq-btn"
          @click="$emit('select', item)"
        >
          {{ item }}
        </button>
      </li>
    </ol>
  </section>
</template>
