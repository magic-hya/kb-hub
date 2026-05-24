<script setup lang="ts">
withDefaults(
  defineProps<{
    type?: "button" | "submit";
    disabled?: boolean;
    variant?: "primary" | "ghost";
  }>(),
  {
    type: "button",
    disabled: false,
    variant: "primary",
  },
);
</script>

<template>
  <button
    :type="type"
    :disabled="disabled"
    class="inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 font-ui text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/20 disabled:pointer-events-none disabled:opacity-55"
    :class="
      variant === 'primary'
        ? 'bg-brand text-white shadow-brand hover:bg-brand-dim'
        : 'border border-slate-200 bg-white/75 text-ink-body hover:border-brand/30 hover:text-ink-title'
    "
  >
    <slot />
  </button>
</template>
