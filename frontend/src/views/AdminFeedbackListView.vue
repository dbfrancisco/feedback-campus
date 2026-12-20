<template>
  <section class="admin-page">
    <RouterLink class="back-link" :to="{ name: 'admin' }">Voltar ao painel</RouterLink>
    <div class="page-heading">
      <div>
        <h1>Gerenciar feedbacks</h1>
        <p>Consulte, responda e acompanhe as manifestações recebidas.</p>
      </div>
    </div>

    <p v-if="successMessage" class="form-message success-message" role="status">
      {{ successMessage }}
    </p>
    <p v-if="actionError" class="form-message error-message" role="alert">
      {{ actionError }}
    </p>
    <nav class="admin-filter-links" aria-label="Filtro de feedbacks">
      <RouterLink :to="{ name: 'admin-feedbacks', query: { arquivados: 'false' } }">
        Ativos
      </RouterLink>
      <RouterLink :to="{ name: 'admin-feedbacks', query: { arquivados: 'true' } }">
        Arquivados
      </RouterLink>
    </nav>

    <p v-if="loading" class="state-message" role="status">Carregando feedbacks...</p>
    <p v-else-if="loadError" class="form-message error-message" role="alert">
      {{ loadError }}
    </p>
    <p v-else-if="feedbacks.length === 0" class="state-message">
      {{ showArchived ? 'Não há feedbacks arquivados.' : 'Não há feedbacks ativos.' }}
    </p>
    <ul v-else class="feedback-list">
      <li v-for="feedback in feedbacks" :key="feedback.id" class="feedback-item">
        <div class="feedback-item-heading">
          <h2>
            <RouterLink
              :to="detailRoute(feedback.id)"
            >
              {{ feedback.titulo }}
            </RouterLink>
          </h2>
          <span class="feedback-status" :class="`status-${feedback.status}`">
            {{ statusLabel(feedback.status) }}
          </span>
        </div>
        <p class="feedback-meta">
          {{ authorLabel(feedback) }} · {{ formatDate(feedback.criado_em) }}
        </p>
        <p class="feedback-categories">
          <strong>Categorias:</strong> {{ categoryNames(feedback.categorias) }}
        </p>
        <div class="feedback-actions">
          <RouterLink :to="detailRoute(feedback.id)">Ver detalhes</RouterLink>
          <button
            v-if="!showArchived"
            type="button"
            class="text-button"
            :disabled="archivingId === feedback.id"
            @click="archive(feedback)"
          >
            {{ archivingId === feedback.id ? 'Arquivando...' : 'Arquivar' }}
          </button>
        </div>
      </li>
    </ul>
  </section>
</template>

<script setup>
import { computed, ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import { archiveFeedback, listFeedbacks } from '../services/feedbackService';

const route = useRoute();
const feedbacks = ref([]);
const loading = ref(true);
const loadError = ref('');
const actionError = ref('');
const successMessage = ref('');
const archivingId = ref(null);

const showArchived = computed(() => route.query.arquivados === 'true');
const statuses = {
  recebido: 'Recebido',
  em_analise: 'Em análise',
  respondido: 'Respondido',
  concluido: 'Concluído',
};

watch(
  () => route.query.arquivados,
  () => loadFeedbacks(),
  { immediate: true },
);

watch(
  () => route.query.feedback,
  (value) => {
    successMessage.value =
      value === 'arquivado' ? 'Feedback arquivado com sucesso.' : '';
  },
  { immediate: true },
);

async function loadFeedbacks() {
  loading.value = true;
  loadError.value = '';
  actionError.value = '';
  try {
    const result = await listFeedbacks({
      perfil: 'administrador',
      archived: showArchived.value,
    });
    if (!result || !Array.isArray(result.feedbacks)) {
      throw new Error('A resposta da API não contém a lista de feedbacks.');
    }

    feedbacks.value = result.feedbacks;
  } catch (error) {
    loadError.value = error.message || 'Não foi possível carregar os feedbacks.';
  } finally {
    loading.value = false;
  }
}

function detailRoute(id) {
  return {
    name: 'admin-feedback-detail',
    params: { id },
    query: { arquivados: String(showArchived.value) },
  };
}

function statusLabel(status) {
  return statuses[status] || status;
}

function authorLabel(feedback) {
  return feedback.anonimo ? 'Aluno anônimo' : feedback.autor?.nome || 'Autor não informado';
}

function categoryNames(categories) {
  return Array.isArray(categories) && categories.length > 0
    ? categories.map((category) => category.nome).join(', ')
    : 'Nenhuma categoria informada';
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

async function archive(feedback) {
  if (showArchived.value || archivingId.value !== null) {
    return;
  }
  if (!window.confirm(`Deseja arquivar o feedback "${feedback.titulo}"?`)) {
    return;
  }

  archivingId.value = feedback.id;
  actionError.value = '';
  successMessage.value = '';
  try {
    await archiveFeedback(feedback.id);
    feedbacks.value = feedbacks.value.filter((item) => item.id !== feedback.id);
    successMessage.value = 'Feedback arquivado com sucesso.';
  } catch (error) {
    actionError.value = error.message || 'Não foi possível arquivar o feedback.';
  } finally {
    archivingId.value = null;
  }
}
</script>
