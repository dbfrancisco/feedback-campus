<template>
  <section class="auth-page" aria-labelledby="register-title">
    <h1 id="register-title">Criar conta de aluno</h1>
    <p class="auth-intro">Preencha os dados para criar sua conta.</p>

    <p v-if="errorMessage" class="form-message error-message" role="alert">
      {{ errorMessage }}
    </p>

    <form class="auth-form" @submit.prevent="submitRegistration">
      <label for="register-name">Nome</label>
      <input
        id="register-name"
        v-model="name"
        type="text"
        name="nome"
        autocomplete="name"
        maxlength="120"
        required
      />

      <label for="register-email">E-mail</label>
      <input
        id="register-email"
        v-model="email"
        type="email"
        name="email"
        autocomplete="email"
        maxlength="254"
        required
      />

      <label for="register-password">Senha</label>
      <input
        id="register-password"
        v-model="password"
        type="password"
        name="senha"
        autocomplete="new-password"
        minlength="8"
        required
      />
      <p class="field-help">A senha deve ter pelo menos 8 caracteres.</p>

      <button type="submit" :disabled="loading">
        {{ loading ? 'Cadastrando...' : 'Criar conta' }}
      </button>
    </form>

    <p class="auth-link">
      Já tem conta?
      <RouterLink to="/login">Entrar</RouterLink>
    </p>
  </section>
</template>

<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { registerStudent } from '../services/authService';

const router = useRouter();
const name = ref('');
const email = ref('');
const password = ref('');
const errorMessage = ref('');
const loading = ref(false);

async function submitRegistration() {
  errorMessage.value = '';
  loading.value = true;

  try {
    await registerStudent({
      nome: name.value.trim(),
      email: email.value.trim(),
      senha: password.value,
    });
    await router.replace({ name: 'login', query: { cadastro: 'sucesso' } });
  } catch (error) {
    errorMessage.value = Number.isInteger(error.status)
      ? error.message
      : 'Não foi possível conectar ao servidor. Tente novamente.';
  } finally {
    loading.value = false;
  }
}
</script>
