<script setup lang="ts">
import { ref } from "vue";

defineProps<{
  disabled: boolean;
  label: string;
  placeholder: string;
  sendLabel: string;
}>();

const emit = defineEmits<{
  send: [message: string];
}>();

const draft = ref("");

function submit() {
  const value = draft.value.trim();
  if (!value) return;
  emit("send", value);
  draft.value = "";
}
</script>

<template>
  <form class="composer" @submit.prevent="submit">
    <div class="composer-inner">
      <label class="sr-only" for="chat-input">{{ label }}</label>
      <textarea
        id="chat-input"
        v-model="draft"
        :disabled="disabled"
        :placeholder="placeholder"
        rows="1"
        autocomplete="off"
        @keydown.enter.exact.prevent="submit"
      />
      <button class="btn-primary" :disabled="disabled || !draft.trim()" type="submit">{{ sendLabel }}</button>
    </div>
  </form>
</template>
