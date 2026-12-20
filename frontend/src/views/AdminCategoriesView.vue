<template>
  <section class="admin-page">
    <RouterLink class="back-link" :to="{ name: 'admin' }">Voltar ao painel</RouterLink>
    <div class="page-heading">
      <div>
        <h1>Gerenciar categorias</h1>
        <p>Cadastre, edite e desative categorias de feedback.</p>
      </div>
    </div>

    <p class="form-message field-help">
      A API atual lista somente categorias ativas e não oferece uma operação para reativar
      categorias desativadas.
    </p>
    <p v-if="successMessage" class="form-message success-message" role="status">
      {{ successMessage }}
    </p>
    <p v-if="actionError" class="form-message error-message" role="alert">
      {{ actionError }}
    </p>

    <form class="admin-form" @submit.prevent="saveCategory">
      <h2>{{ editingId ? 'Editar categoria' : 'Nova categoria' }}</h2>
      <label for="category-name">Nome</label>
      <input
        id="category-name"
        v-model="form.nome"
        type="text"
        maxlength="100"
        required
      />
      <label for="category-description">Descrição (opcional)</label>
      <textarea
        id="category-description"
        v-model="form.descricao"
        rows="3"
        maxlength="255"
      ></textarea>
      <div class="admin-actions">
        <button type="submit" :disabled="saving">
          {{ saving ? 'Salvando...' : editingId ? 'Salvar alterações' : 'Cadastrar categoria' }}
        </button>
        <button
          v-if="editingId"
          type="button"
          class="secondary-button"
          :disabled="saving"
          @click="resetForm"
        >
          Cancelar edição
        </button>
      </div>
    </form>

    <section class="admin-section" aria-labelledby="categories-heading">
      <h2 id="categories-heading">Categorias ativas</h2>
      <p v-if="loading" class="state-message" role="status">Carregando categorias...</p>
      <p v-else-if="loadError" class="form-message error-message" role="alert">
        {{ loadError }}
      </p>
      <p v-else-if="categories.length === 0" class="state-message">
        Não há categorias ativas.
      </p>
      <div v-else class="admin-table-wrap">
        <table class="admin-table">
          <thead>
            <tr>
              <th scope="col">Nome</th>
              <th scope="col">Descrição</th>
              <th scope="col">Ações</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="category in categories" :key="category.id">
              <td>{{ category.nome }}</td>
              <td>{{ category.descricao || '—' }}</td>
              <td>
                <div class="admin-actions">
                  <button
                    type="button"
                    class="secondary-button"
                    :disabled="saving || deactivatingId !== null"
                    @click="editCategory(category.id)"
                  >
                    Editar
                  </button>
                  <button
                    type="button"
                    class="text-button"
                    :disabled="saving || deactivatingId !== null"
                    @click="deactivate(category)"
                  >
                    {{ deactivatingId === category.id ? 'Desativando...' : 'Desativar' }}
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  </section>
</template>

<script setup>
import { onMounted, reactive, ref } from 'vue';
import {
  createCategory,
  deactivateCategory,
  getCategory,
  listCategories,
  updateCategory,
} from '../services/categoryService';

const categories = ref([]);
const loading = ref(true);
const saving = ref(false);
const deactivatingId = ref(null);
const editingId = ref('');
const loadError = ref('');
const actionError = ref('');
const successMessage = ref('');
const form = reactive({ nome: '', descricao: '' });

onMounted(loadCategories);

async function loadCategories() {
  loading.value = true;
  loadError.value = '';
  try {
    const result = await listCategories();
    if (!result || !Array.isArray(result.categories)) {
      throw new Error('A resposta da API não contém a lista de categorias.');
    }

    categories.value = result.categories;
  } catch (error) {
    loadError.value = error.message || 'Não foi possível carregar as categorias.';
  } finally {
    loading.value = false;
  }
}

async function editCategory(id) {
  editingId.value = String(id);
  actionError.value = '';
  successMessage.value = '';
  try {
    const result = await getCategory(id);
    if (!result || !result.category) {
      throw new Error('A resposta da API não contém a categoria.');
    }

    form.nome = result.category.nome;
    form.descricao = result.category.descricao || '';
  } catch (error) {
    resetForm();
    actionError.value = error.message || 'Não foi possível carregar a categoria.';
  }
}

function resetForm() {
  editingId.value = '';
  form.nome = '';
  form.descricao = '';
}

async function saveCategory() {
  if (!form.nome.trim() || saving.value) {
    return;
  }

  saving.value = true;
  actionError.value = '';
  successMessage.value = '';
  try {
    const payload = {
      nome: form.nome.trim(),
      descricao: form.descricao.trim() || null,
    };
    const result = editingId.value
      ? await updateCategory(editingId.value, payload)
      : await createCategory(payload);
    if (!result || !result.category) {
      throw new Error('A resposta da API não contém a categoria salva.');
    }

    successMessage.value = editingId.value
      ? 'Categoria atualizada com sucesso.'
      : 'Categoria cadastrada com sucesso.';
    resetForm();
    await loadCategories();
  } catch (error) {
    actionError.value = error.message || 'Não foi possível salvar a categoria.';
  } finally {
    saving.value = false;
  }
}

async function deactivate(category) {
  if (deactivatingId.value !== null) {
    return;
  }
  if (!window.confirm(`Deseja desativar a categoria "${category.nome}"?`)) {
    return;
  }

  deactivatingId.value = category.id;
  actionError.value = '';
  successMessage.value = '';
  try {
    const result = await deactivateCategory(category.id);
    if (!result || !result.category || result.category.ativa !== false) {
      throw new Error('A resposta da API não confirmou a desativação da categoria.');
    }

    successMessage.value = 'Categoria desativada com sucesso.';
    await loadCategories();
  } catch (error) {
    actionError.value = error.message || 'Não foi possível desativar a categoria.';
  } finally {
    deactivatingId.value = null;
  }
}
</script>
