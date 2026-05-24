<script setup lang="ts" generic="T extends string">
defineProps<{
  modelValue: T;
  label: string;
  options: { value: T; label: string }[];
}>();

defineEmits<{
  "update:modelValue": [value: T];
}>();
</script>

<template>
  <label>
    <span class="sr-only">{{ label }}</span>
    <select
      :value="modelValue"
      :aria-label="label"
      class="topbar-select"
      @change="$emit('update:modelValue', ($event.target as HTMLSelectElement).value as T)"
    >
      <option v-for="option in options" :key="option.value" :value="option.value">
        {{ option.label }}
      </option>
    </select>
  </label>
</template>
