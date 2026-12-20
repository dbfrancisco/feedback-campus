<template>
  <div class="app-shell">
    <AppNavigation />
    <p v-if="authSession.loading" class="session-loading" role="status">
      Verificando sessão...
    </p>
    <main class="page-content">
      <RouterView />
    </main>
  </div>
</template>

<script setup>
import AppNavigation from './components/AppNavigation.vue';
import { authSession } from './services/authService';
</script>
