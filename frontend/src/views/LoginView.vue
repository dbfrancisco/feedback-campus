<template>
  <section class="auth-page" aria-labelledby="login-title">
    <h1 id="login-title">Entrar</h1>
    <p class="auth-intro">Acesse sua conta do Feedback Campus.</p>

    <p v-if="registrationSucceeded" class="form-message success-message" role="status">
      Cadastro realizado. Entre com seu e-mail e senha.
    </p>
    <p v-if="authSession.error" class="form-message error-message" role="alert">
      {{ authSession.error }}
    </p>
    <p v-if="errorMessage" class="form-message error-message" role="alert">
      {{ errorMessage }}
    </p>

    <form class="auth-form" @submit.prevent="submitLogin">
      <label for="login-email">E-mail</label>
      <input
        id="login-email"
        v-model="email"
        type="email"
        name="email"
        autocomplete="email"
        maxlength="254"
        required
      />

      <label for="login-password">Senha</label>
      <input
        id="login-password"
        v-model="password"
        type="password"
        name="senha"
        autocomplete="current-password"
        required
      />

      <button type="submit" :disabled="loading">
        {{ loading ? 'Entrando...' : 'Entrar' }}
      </button>
    </form>

    <p class="auth-link">
      Ainda não tem conta?
      <RouterLink to="/cadastro">Cadastre-se</RouterLink>
    </p>
  </section>
</template>

<script setup>
import { computed, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { authSession, login, refreshCurrentUser } from '../services/authService';

const route = useRoute();
const router = useRouter();
const email = ref('');
const password = ref('');
const errorMessage = ref('');
const loading = ref(false);
const registrationSucceeded = computed(() => route.query.cadastro === 'sucesso');

async function submitLogin() {
  errorMessage.value = '';
  loading.value = true;

  try {
    await login({ email: email.value.trim(), senha: password.value });
    const user = await refreshCurrentUser();

    if (!user) {
      errorMessage.value = 'Não foi possível iniciar a sessão. Confira suas credenciais e tente novamente.';
      return;
    }

    if (user.perfil === 'aluno') {
      await router.replace({ name: 'aluno' });
    } else if (user.perfil === 'administrador') {
      await router.replace({ name: 'admin' });
    } else {
      errorMessage.value = 'O perfil da conta não pode acessar esta aplicação.';
    }
  } catch (error) {
    errorMessage.value = Number.isInteger(error.status)
      ? error.message
      : 'Não foi possível conectar ao servidor. Tente novamente.';
  } finally {
    loading.value = false;
  }
}
</script>
