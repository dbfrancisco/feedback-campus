<template>
  <section class="admin-page">
    <RouterLink class="back-link" :to="{ name: 'admin' }">Voltar ao painel</RouterLink>
    <div class="page-heading">
      <div>
        <h1>{{ pageTitle }}</h1>
        <p v-if="isList">Consulte e gerencie as contas da instituição.</p>
        <p v-else-if="isCreate">O cadastro administrativo cria somente contas de aluno.</p>
      </div>
      <RouterLink
        v-if="isList"
        class="primary-link"
        :to="{ name: 'admin-user-create' }"
      >
        Cadastrar aluno
      </RouterLink>
    </div>

    <p v-if="successMessage" class="form-message success-message" role="status">
      {{ successMessage }}
    </p>
    <p v-if="actionError" class="form-message error-message" role="alert">
      {{ actionError }}
    </p>
    <p v-if="loading" class="state-message" role="status">Carregando usuários...</p>
    <p v-else-if="loadError" class="form-message error-message" role="alert">
      {{ loadError }}
    </p>

    <template v-else-if="isList">
      <p v-if="users.length === 0" class="state-message">Não há usuários cadastrados.</p>
      <div v-else class="admin-table-wrap">
        <table class="admin-table">
          <thead>
            <tr>
              <th scope="col">Nome</th>
              <th scope="col">E-mail</th>
              <th scope="col">Perfil</th>
              <th scope="col">Situação</th>
              <th scope="col">Ações</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="user in users" :key="user.id">
              <td>{{ user.nome }}</td>
              <td>{{ user.email }}</td>
              <td>{{ profileLabel(user.perfil) }}</td>
              <td>{{ user.ativo ? 'Ativo' : 'Inativo' }}</td>
              <td>
                <div class="admin-actions">
                  <RouterLink :to="{ name: 'admin-user-detail', params: { id: user.id } }">
                    Detalhes
                  </RouterLink>
                  <RouterLink :to="{ name: 'admin-user-edit', params: { id: user.id } }">
                    Editar
                  </RouterLink>
                  <button
                    v-if="!user.ativo"
                    type="button"
                    class="secondary-button"
                    :disabled="changingUserId !== null"
                    @click="setUserActive(user, true)"
                  >
                    {{ changingUserId === user.id ? 'Ativando...' : 'Ativar' }}
                  </button>
                  <button
                    v-else-if="!deactivationBlockedReason(user)"
                    type="button"
                    class="text-button"
                    :disabled="changingUserId !== null"
                    @click="setUserActive(user, false)"
                  >
                    {{ changingUserId === user.id ? 'Desativando...' : 'Desativar' }}
                  </button>
                  <span v-else class="field-help">
                    {{ deactivationBlockedReason(user) }}
                  </span>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </template>

    <template v-else-if="isDetail && user">
      <section class="detail-section" aria-labelledby="user-detail-heading">
        <h2 id="user-detail-heading">Dados da conta</h2>
        <dl class="admin-detail-list">
          <div><dt>Nome</dt><dd>{{ user.nome }}</dd></div>
          <div><dt>E-mail</dt><dd>{{ user.email }}</dd></div>
          <div><dt>Perfil</dt><dd>{{ profileLabel(user.perfil) }}</dd></div>
          <div><dt>Situação</dt><dd>{{ user.ativo ? 'Ativo' : 'Inativo' }}</dd></div>
          <div><dt>Criado em</dt><dd>{{ formatDate(user.criado_em) }}</dd></div>
          <div><dt>Atualizado em</dt><dd>{{ formatDate(user.atualizado_em) }}</dd></div>
        </dl>
        <RouterLink
          class="secondary-link"
          :to="{ name: 'admin-user-edit', params: { id: user.id } }"
        >
          Editar dados permitidos
        </RouterLink>
      </section>
    </template>

    <form v-else-if="isCreate || isEdit" class="admin-form" @submit.prevent="saveUser">
      <label for="user-name">Nome</label>
      <input id="user-name" v-model="form.nome" type="text" maxlength="120" required />
      <label for="user-email">E-mail</label>
      <input id="user-email" v-model="form.email" type="email" maxlength="254" required />
      <template v-if="isCreate">
        <label for="user-password">Senha inicial</label>
        <input
          id="user-password"
          v-model="form.senha"
          type="password"
          minlength="8"
          maxlength="72"
          autocomplete="new-password"
          required
        />
        <p class="field-help">A senha deve ter pelo menos 8 caracteres.</p>
      </template>
      <p v-else-if="user" class="field-help">
        Perfil: {{ profileLabel(user.perfil) }}. O perfil e a senha não podem ser alterados aqui.
      </p>
      <button type="submit" :disabled="saving">
        {{ saving ? 'Salvando...' : isCreate ? 'Cadastrar aluno' : 'Salvar alterações' }}
      </button>
    </form>
  </section>
</template>

<script setup>
import { computed, reactive, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { authSession } from '../services/authService';
import {
  createUser,
  deactivateUser,
  getUser,
  listUsers,
  updateUser,
} from '../services/userService';

const route = useRoute();
const router = useRouter();
const users = ref([]);
const user = ref(null);
const loading = ref(true);
const saving = ref(false);
const changingUserId = ref(null);
const loadError = ref('');
const actionError = ref('');
const successMessage = ref('');
const form = reactive({ nome: '', email: '', senha: '' });
let loadSequence = 0;

const isList = computed(() => route.name === 'admin-users');
const isCreate = computed(() => route.name === 'admin-user-create');
const isEdit = computed(() => route.name === 'admin-user-edit');
const isDetail = computed(() => route.name === 'admin-user-detail');
const pageTitle = computed(() => {
  if (isCreate.value) return 'Cadastrar aluno';
  if (isEdit.value) return 'Editar usuário';
  if (isDetail.value) return 'Detalhes do usuário';
  return 'Gerenciar usuários';
});
const activeAdministratorCount = computed(
  () => users.value.filter((item) => item.perfil === 'administrador' && item.ativo).length,
);

watch(
  () => route.fullPath,
  () => loadPage(),
  { immediate: true },
);

async function loadPage() {
  const sequence = ++loadSequence;
  loading.value = true;
  loadError.value = '';
  actionError.value = '';
  user.value = null;
  form.nome = '';
  form.email = '';
  form.senha = '';
  successMessage.value =
    route.query.sucesso === 'criado'
      ? 'Aluno cadastrado com sucesso.'
      : route.query.sucesso === 'atualizado'
        ? 'Usuário atualizado com sucesso.'
        : '';

  try {
    if (isList.value) {
      const result = await listUsers();
      if (!result || !Array.isArray(result.users)) {
        throw new Error('A resposta da API não contém a lista de usuários.');
      }
      if (sequence === loadSequence) {
        users.value = result.users;
      }
      return;
    }

    if (isCreate.value) {
      return;
    }

    if (isDetail.value || isEdit.value) {
      const result = await getUser(route.params.id);
      if (!result || !result.user) {
        throw new Error('A resposta da API não contém o usuário.');
      }
      if (sequence === loadSequence) {
        user.value = result.user;
        if (isEdit.value) {
          form.nome = result.user.nome;
          form.email = result.user.email;
        }
      }
    }
  } catch (error) {
    if (sequence === loadSequence) {
      loadError.value = error.message || 'Não foi possível carregar os usuários.';
    }
  } finally {
    if (sequence === loadSequence) {
      loading.value = false;
    }
  }
}

function profileLabel(profile) {
  return profile === 'administrador' ? 'Administrador' : 'Aluno';
}

function formatDate(value) {
  if (!value) {
    return 'Data indisponível';
  }
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? value
    : new Intl.DateTimeFormat('pt-BR', {
        dateStyle: 'short',
        timeStyle: 'short',
      }).format(date);
}

function deactivationBlockedReason(target) {
  if (String(target.id) === String(authSession.user?.id)) {
    return 'Sua própria conta não pode ser desativada.';
  }
  if (
    target.perfil === 'administrador' &&
    target.ativo &&
    activeAdministratorCount.value <= 1
  ) {
    return 'Não é possível desativar o último administrador ativo.';
  }
  return '';
}

async function setUserActive(target, active) {
  if (changingUserId.value !== null || (!active && deactivationBlockedReason(target))) {
    return;
  }
  if (
    !active &&
    !window.confirm(`Deseja desativar a conta de "${target.nome}"?`)
  ) {
    return;
  }

  changingUserId.value = target.id;
  actionError.value = '';
  successMessage.value = '';
  try {
    const result = active
      ? await updateUser(target.id, { ativo: true })
      : await deactivateUser(target.id);
    if (!result || !result.user || result.user.ativo !== active) {
      throw new Error('A resposta da API não confirmou a alteração da conta.');
    }

    successMessage.value = active
      ? 'Conta ativada com sucesso.'
      : 'Conta desativada com sucesso.';
    const listResult = await listUsers();
    if (!listResult || !Array.isArray(listResult.users)) {
      throw new Error('A resposta da API não contém a lista atualizada de usuários.');
    }
    users.value = listResult.users;
  } catch (error) {
    actionError.value = error.message || 'Não foi possível atualizar a conta.';
  } finally {
    changingUserId.value = null;
  }
}

async function saveUser() {
  if (!form.nome.trim() || !form.email.trim() || saving.value) {
    return;
  }

  saving.value = true;
  actionError.value = '';
  try {
    const payload = { nome: form.nome.trim(), email: form.email.trim() };
    if (isCreate.value) {
      payload.senha = form.senha;
      const result = await createUser(payload);
      if (!result || !result.user || !result.user.id) {
        throw new Error('A resposta da API não contém o usuário cadastrado.');
      }
      await router.replace({ name: 'admin-users', query: { sucesso: 'criado' } });
      return;
    }

    const result = await updateUser(route.params.id, payload);
    if (!result || !result.user) {
      throw new Error('A resposta da API não contém o usuário atualizado.');
    }
    await router.replace({ name: 'admin-users', query: { sucesso: 'atualizado' } });
  } catch (error) {
    actionError.value = error.message || 'Não foi possível salvar o usuário.';
  } finally {
    saving.value = false;
  }
}
</script>
