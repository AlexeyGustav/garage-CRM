<template>
  <nav>
    <router-link :to="{ name: 'homePage' }">Дашборд</router-link>
    <router-link :to="{ name: 'garages' }">Гаражи</router-link>
    <router-link :to="{ name: 'tenants' }">Арендаторы</router-link>
    <router-link :to="{ name: 'payments' }">Платежи</router-link>
    <router-link :to="{ name: 'calc' }">Калькулятор</router-link>

    <button class="theme-toggle" type="button" @click="toggleTheme">
      {{ theme === 'dark' ? '☀ Светлая' : '☾ Тёмная' }}
    </button>
  </nav>

  <RouterView />
</template>

<script setup>
import { RouterView } from 'vue-router';
import { ref, watch } from 'vue';

let saved;
try {
  saved = localStorage.getItem('theme');
} catch {
  // localStorage недоступен — останется светлая тема
}

// Тема: 'light' (фон #f8f9fa) или 'dark'; выбор хранится в localStorage
const theme = ref(saved === 'dark' ? 'dark' : 'light');

watch(
  theme,
  (value) => {
    document.documentElement.dataset.theme = value;
    try {
      localStorage.setItem('theme', value);
    } catch {
      // localStorage недоступен — тема просто не сохранится между сессиями
    }
  },
  { immediate: true },
);

function toggleTheme() {
  theme.value = theme.value === 'dark' ? 'light' : 'dark';
}
</script>

<style scoped></style>
