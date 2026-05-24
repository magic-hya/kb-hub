<script setup lang="ts">
import BaseSelect from "./BaseSelect.vue";
import type { LanguageId, RoleId } from "@/features/kb-assistant/types";

defineProps<{
  isLoggedIn: boolean;
  brandName: string;
  brandSub: string;
  role: RoleId;
  language: LanguageId;
  roleLabel: string;
  languageLabel: string;
  roleOptions: { value: RoleId; label: string }[];
  languageOptions: { value: LanguageId; label: string }[];
  userName?: string;
  userInitials?: string;
  userHint: string;
}>();

defineEmits<{
  "update:role": [value: RoleId];
  "update:language": [value: LanguageId];
  signOut: [];
}>();
</script>

<template>
  <header
    v-if="isLoggedIn"
    class="topbar"
    role="banner"
  >
    <div class="topbar-inner">
      <div class="topbar-left">
        <div class="brand-cluster">
          <div class="logo">
            <div class="logo-mark" aria-hidden="true">KB</div>
            <span class="logo-wordmark">{{ brandName }}</span>
          </div>
          <div class="topbar-tagline">{{ brandSub }}</div>
        </div>
      </div>
      <div class="topbar-right">
        <div class="topbar-app">
          <div class="topbar-controls" :aria-label="roleLabel">
            <div class="topbar-field">
              <BaseSelect :model-value="role" :label="roleLabel" :options="roleOptions" @update:model-value="$emit('update:role', $event)" />
            </div>
            <div class="topbar-field">
              <BaseSelect :model-value="language" :label="languageLabel" :options="languageOptions" @update:model-value="$emit('update:language', $event)" />
            </div>
          </div>
          <button type="button" class="user-pill" :title="userHint" @click="$emit('signOut')">
            <span class="user-avatar">{{ userInitials }}</span>
            <span class="user-name">{{ userName }}</span>
          </button>
        </div>
      </div>
    </div>
  </header>
</template>
