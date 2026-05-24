<script setup lang="ts">
defineProps<{ items: string[] }>();
defineEmits<{ select: [value: string] }>();
</script>

<template>
  <div class="starters">
    <button
      v-for="item in items"
      :key="item"
      type="button"
      class="starter-chip"
      @click="$emit('select', item)"
    >
      {{ item }}
    </button>
  </div>
</template>
