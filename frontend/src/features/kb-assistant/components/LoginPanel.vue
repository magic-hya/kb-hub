<script setup lang="ts">
import { ref } from "vue";
defineProps<{
  brandName: string;
  brandSub: string;
  lead: string;
  foot: string;
  usernameLabel: string;
  passwordLabel: string;
  buttonLabel: string;
}>();

const emit = defineEmits<{
  submit: [username: string, password: string];
}>();

const username = ref("demo@mrml.kb");
const password = ref("Demo2026!");
</script>

<template>
  <div class="login-page">
    <div class="login-shell">
      <div class="login-bg" aria-hidden="true" />
      <div class="login-grid-pattern" aria-hidden="true" />
      <div class="login-card">
        <div class="login-brand">
          <div class="login-logo-large" aria-hidden="true">KB</div>
          <div class="login-title">{{ brandName }}</div>
          <div class="login-tagline-login">{{ brandSub }}</div>
        </div>

        <p class="login-lead">{{ lead }}</p>

        <form class="login-form" @submit.prevent="emit('submit', username, password)">
          <label class="login-label" for="login-user">{{ usernameLabel }}</label>
          <input id="login-user" v-model="username" class="login-input" autocomplete="username" type="text" />
          <label class="login-label" for="login-pass">{{ passwordLabel }}</label>
          <input id="login-pass" v-model="password" class="login-input" autocomplete="current-password" type="password" />
          <button class="btn-primary login-submit" type="submit">{{ buttonLabel }}</button>
        </form>

        <p class="login-foot">{{ foot }}</p>
      </div>
    </div>
  </div>
</template>
