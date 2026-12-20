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
      <div class="auth-password-field">
        <input
          id="login-password"
          v-model="password"
          :type="passwordVisible ? 'text' : 'password'"
          name="senha"
          autocomplete="current-password"
          required
        />
        <button
          class="password-visibility-toggle"
          type="button"
          :aria-label="passwordVisible ? 'Ocultar senha' : 'Mostrar senha'"
          :aria-pressed="passwordVisible"
          @click="passwordVisible = !passwordVisible"
        >
          <svg
            v-if="passwordVisible"
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <path d="M3 3l18 18" />
            <path d="M10.6 10.6a2 2 0 002.8 2.8" />
            <path d="M9.9 5.1A11 11 0 0112 5c6.4 0 10 7 10 7a15.7 15.7 0 01-4.1 4.8" />
            <path d="M6.2 6.2C3.5 8 2 12 2 12s3.6 7 10 7a10.8 10.8 0 004.1-.8" />
          </svg>
          <svg
            v-else
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" />
            <circle cx="12" cy="12" r="3" />
          </svg>
        </button>
      </div>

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
const passwordVisible = ref(false);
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
