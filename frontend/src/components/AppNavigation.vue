<template>
  <header class="site-header">
    <RouterLink class="brand" :to="homePath">Feedback Campus</RouterLink>
    <nav class="site-nav" aria-label="Navegação principal">
      <template v-if="authSession.user">
        <span class="user-name">{{ authSession.user.nome }}</span>
        <template v-if="authSession.user.perfil === 'administrador'">
          <RouterLink :to="{ name: 'admin' }">Painel</RouterLink>
          <RouterLink :to="{ name: 'admin-feedbacks' }">Feedbacks</RouterLink>
          <RouterLink :to="{ name: 'admin-categories' }">Categorias</RouterLink>
          <RouterLink :to="{ name: 'admin-users' }">Usuários</RouterLink>
        </template>
        <RouterLink v-else :to="homePath">Minha área</RouterLink>
        <button class="nav-logout" type="button" @click="handleLogout">Sair</button>
      </template>
      <template v-else>
        <RouterLink to="/login">Entrar</RouterLink>
        <RouterLink to="/cadastro">Cadastro</RouterLink>
      </template>
    </nav>
  </header>
</template>

<script setup>
import { computed } from 'vue';
import { useRouter } from 'vue-router';
import { authSession, logout } from '../services/authService';

const router = useRouter();
const homePath = computed(() => {
  if (!authSession.user) {
    return '/login';
  }

  return authSession.user.perfil === 'administrador' ? '/admin' : '/aluno';
});

async function handleLogout() {
  logout();
  await router.replace({ name: 'login' });
}
</script>
