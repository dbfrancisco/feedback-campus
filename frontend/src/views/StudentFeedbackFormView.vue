<template>
  <section class="student-page">
    <RouterLink class="back-link" :to="backRoute">Voltar</RouterLink>
    <h1>{{ isEditing ? 'Editar feedback' : 'Novo feedback' }}</h1>

    <p v-if="loading" class="state-message" role="status">
      Carregando {{ isEditing ? 'feedback e categorias' : 'categorias' }}...
    </p>
    <p v-else-if="errorMessage" class="form-message error-message" role="alert">
      {{ errorMessage }}
    </p>
    <div v-else-if="isEditing && !canEdit" class="empty-state">
      <p>Este feedback não pode mais ser editado. Somente feedbacks recebidos e não arquivados podem ser alterados.</p>
      <RouterLink :to="detailRoute">Voltar aos detalhes</RouterLink>
    </div>
    <form v-else class="feedback-form" @submit.prevent="submit">
      <p v-if="formError" class="form-message error-message" role="alert">
        {{ formError }}
      </p>

      <label for="feedback-title">Título</label>
      <input
        id="feedback-title"
        v-model="form.titulo"
        type="text"
        maxlength="160"
        required
        autocomplete="off"
      />

      <label for="feedback-description">Descrição</label>
      <textarea
        id="feedback-description"
        v-model="form.descricao"
        rows="7"
        maxlength="5000"
        required
      ></textarea>

      <fieldset class="category-fieldset">
        <legend>Categorias</legend>
        <p v-if="categories.length === 0" class="field-help">
          Não há categorias ativas disponíveis no momento.
        </p>
        <div v-else class="category-options">
          <label v-for="category in categories" :key="category.id" class="checkbox-field">
            <input
              v-model="selectedCategoryIds"
              type="checkbox"
              :value="String(category.id)"
            />
            <span>{{ category.nome }}</span>
          </label>
        </div>
        <p v-if="inactiveCategories.length > 0" class="field-help">
          Categorias inativas já associadas:
          {{ inactiveCategories.map((category) => category.nome).join(', ') }}.
          Elas serão preservadas se você não alterar a seleção.
        </p>
      </fieldset>

      <label class="checkbox-field">
        <input v-model="form.anonimo" type="checkbox" />
        <span>Enviar anonimamente</span>
      </label>

      <button type="submit" :disabled="saving || categories.length === 0">
        {{
          saving
            ? 'Salvando...'
            : isEditing
              ? 'Salvar alterações'
              : 'Enviar feedback'
        }}
      </button>
    </form>
  </section>
</template>

<script setup>
import { computed, reactive, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { listCategories } from '../services/categoryService';
import {
  createFeedback,
  getFeedback,
  listFeedbacks,
  updateFeedback,
} from '../services/feedbackService';

const route = useRoute();
const router = useRouter();
const categories = ref([]);
const selectedCategoryIds = ref([]);
const initialCategoryIds = ref([]);
const feedback = ref(null);
const loading = ref(true);
const saving = ref(false);
const canEdit = ref(true);
const errorMessage = ref('');
const formError = ref('');
const form = reactive({
  titulo: '',
  descricao: '',
  anonimo: false,
});
let loadSequence = 0;

const isEditing = computed(() => route.name === 'feedback-edit');
const feedbackId = computed(() => String(route.params.id || ''));
const detailRoute = computed(() => ({
  name: 'feedback-detail',
  params: { id: feedbackId.value },
}));
const backRoute = computed(() => (isEditing.value ? detailRoute.value : { name: 'aluno' }));
const inactiveCategories = computed(() => {
  if (!feedback.value || !Array.isArray(feedback.value.categorias)) {
    return [];
  }

  const activeIds = new Set(categories.value.map((category) => String(category.id)));
  return feedback.value.categorias.filter(
    (category) => !activeIds.has(String(category.id)),
  );
});
watch(
  () => route.fullPath,
  () => loadForm(),
  { immediate: true },
);

async function loadForm() {
  const sequence = ++loadSequence;
  loading.value = true;
  errorMessage.value = '';
  formError.value = '';
  feedback.value = null;
  canEdit.value = true;
  form.titulo = '';
  form.descricao = '';
  form.anonimo = false;
  categories.value = [];
  selectedCategoryIds.value = [];
  initialCategoryIds.value = [];

  try {
    const categoriesRequest = listCategories();
    const feedbackRequest = isEditing.value ? getFeedback(feedbackId.value) : Promise.resolve(null);
    const feedbackListRequest = isEditing.value ? listFeedbacks() : Promise.resolve(null);
    const [categoryResult, feedbackResult, feedbackListResult] = await Promise.all([
      categoriesRequest,
      feedbackRequest,
      feedbackListRequest,
    ]);

    if (sequence !== loadSequence) {
      return;
    }

    if (!categoryResult || !Array.isArray(categoryResult.categories)) {
      throw new Error('A resposta da API não contém a lista de categorias.');
    }
    categories.value = categoryResult.categories;

    if (isEditing.value) {
      const currentFeedback = feedbackResult && feedbackResult.feedback;
      if (!currentFeedback) {
        throw new Error('O feedback não foi encontrado.');
      }

      feedback.value = currentFeedback;
      if (!feedbackListResult || !Array.isArray(feedbackListResult.feedbacks)) {
        throw new Error('A resposta da API não contém a lista de feedbacks ativos.');
      }

      const feedbackIsActive = feedbackListResult.feedbacks.some(
        (item) => String(item.id) === feedbackId.value,
      );
      if (
        currentFeedback.status !== 'recebido' ||
        currentFeedback.arquivado_em ||
        !feedbackIsActive
      ) {
        canEdit.value = false;
        return;
      }

      form.titulo = currentFeedback.titulo || '';
      form.descricao = currentFeedback.descricao || '';
      form.anonimo = Boolean(currentFeedback.anonimo);

      const activeIds = new Set(categories.value.map((category) => String(category.id)));
      const currentActiveIds = (currentFeedback.categorias || [])
        .map((category) => String(category.id))
        .filter((id) => activeIds.has(id))
        .sort();
      initialCategoryIds.value = [...currentActiveIds];
      selectedCategoryIds.value = [...currentActiveIds];
    }
  } catch (error) {
    if (sequence === loadSequence) {
      errorMessage.value = error.message || 'Não foi possível carregar o formulário.';
    }
  } finally {
    if (sequence === loadSequence) {
      loading.value = false;
    }
  }
}

async function submit() {
  formError.value = '';
  if (!form.titulo.trim() || !form.descricao.trim()) {
    formError.value = 'Preencha o título e a descrição.';
    return;
  }

  const selectedIds = selectedCategoryIds.value.map(String).sort();
  const categoriesChanged =
    JSON.stringify(selectedIds) !== JSON.stringify(initialCategoryIds.value);

  if ((!isEditing.value || categoriesChanged) && selectedIds.length === 0) {
    formError.value = 'Selecione ao menos uma categoria.';
    return;
  }

  const payload = {
    titulo: form.titulo.trim(),
    descricao: form.descricao,
    anonimo: form.anonimo,
  };
  if (!isEditing.value || categoriesChanged) {
    payload.categorias = selectedIds;
  }

  saving.value = true;
  try {
    if (isEditing.value) {
      const result = await updateFeedback(feedbackId.value, payload);
      if (!result || !result.feedback) {
        throw new Error('A resposta da API não contém o feedback atualizado.');
      }

      await router.replace({
        ...detailRoute.value,
        query: { atualizado: 'sucesso' },
      });
      return;
    }

    const result = await createFeedback(payload);
    if (!result || !result.feedback || !result.feedback.id) {
      throw new Error('A resposta da API não contém o feedback criado.');
    }

    await router.replace({ name: 'aluno', query: { feedback: 'criado' } });
  } catch (error) {
    formError.value = error.message || 'Não foi possível salvar o feedback.';
  } finally {
    saving.value = false;
  }
}
</script>
