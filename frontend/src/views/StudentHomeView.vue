<template>
  <section class="student-page">
    <div class="page-heading">
      <div>
        <h1>Meus feedbacks</h1>
        <p>Acompanhe suas manifestações e as respostas da instituição.</p>
      </div>
      <RouterLink class="primary-link" :to="{ name: 'feedback-create' }">
        Novo feedback
      </RouterLink>
    </div>

    <p v-if="successMessage" class="form-message success-message" role="status">
      {{ successMessage }}
    </p>
    <p v-if="loading" class="state-message" role="status">Carregando seus feedbacks...</p>
    <p v-else-if="errorMessage" class="form-message error-message" role="alert">
      {{ errorMessage }}
    </p>

    <div v-else-if="feedbacks.length === 0" class="empty-state">
      <h2>Nenhum feedback encontrado</h2>
      <p>Quando você enviar uma manifestação, ela aparecerá aqui.</p>
      <RouterLink class="primary-link" :to="{ name: 'feedback-create' }">
        Criar feedback
      </RouterLink>
    </div>

    <ul v-else class="feedback-list">
      <li v-for="feedback in feedbacks" :key="feedback.id" class="feedback-item">
        <div class="feedback-item-heading">
          <h2>
            <RouterLink
              :to="{ name: 'feedback-detail', params: { id: feedback.id } }"
            >
              {{ feedback.titulo }}
            </RouterLink>
          </h2>
          <span class="feedback-status" :class="`status-${feedback.status}`">
            {{ statusLabel(feedback.status) }}
          </span>
        </div>
        <p class="feedback-meta">
          Enviado em {{ formatDate(feedback.criado_em) }}
        </p>
        <p class="feedback-categories">
          <strong>Categorias:</strong>
          {{ categoryNames(feedback.categorias) }}
        </p>
        <div class="feedback-actions">
          <RouterLink :to="{ name: 'feedback-detail', params: { id: feedback.id } }">
            Ver detalhes
          </RouterLink>
          <template v-if="canManage(feedback)">
            <RouterLink
              :to="{ name: 'feedback-edit', params: { id: feedback.id } }"
            >
              Editar
            </RouterLink>
            <button
              type="button"
              class="text-button"
              :disabled="archivingId === feedback.id"
              @click="archive(feedback)"
            >
              {{ archivingId === feedback.id ? 'Arquivando...' : 'Arquivar' }}
            </button>
          </template>
        </div>
      </li>
    </ul>
  </section>
</template>

<script setup>
import { onMounted, ref } from 'vue';
import { useRoute } from 'vue-router';
import { archiveFeedback, listFeedbacks } from '../services/feedbackService';

const route = useRoute();
const feedbacks = ref([]);
const loading = ref(true);
const errorMessage = ref('');
const successMessage = ref('');
const archivingId = ref(null);

const STATUS_LABELS = {
  recebido: 'Recebido',
  em_analise: 'Em análise',
  respondido: 'Respondido',
  concluido: 'Concluído',
};

onMounted(async () => {
  if (route.query.feedback === 'criado') {
    successMessage.value = 'Feedback enviado com sucesso.';
  }
  await loadFeedbacks();
});

async function loadFeedbacks() {
  loading.value = true;
  errorMessage.value = '';

  try {
    const result = await listFeedbacks({ perfil: 'aluno' });
    if (!result || !Array.isArray(result.feedbacks)) {
      throw new Error('A resposta da API não contém a lista de feedbacks.');
    }

    feedbacks.value = result.feedbacks;
  } catch (error) {
    errorMessage.value = error.message || 'Não foi possível carregar seus feedbacks.';
  } finally {
    loading.value = false;
  }
}

function canManage(feedback) {
  return feedback.status === 'recebido' && !feedback.arquivado_em;
}

function statusLabel(status) {
  return STATUS_LABELS[status] || status;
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

function categoryNames(categories) {
  return Array.isArray(categories) && categories.length > 0
    ? categories.map((category) => category.nome).join(', ')
    : 'Nenhuma categoria informada';
}

async function archive(feedback) {
  if (!canManage(feedback) || archivingId.value !== null) {
    return;
  }

  if (!window.confirm(`Deseja arquivar o feedback "${feedback.titulo}"?`)) {
    return;
  }

  archivingId.value = feedback.id;
  errorMessage.value = '';
  successMessage.value = '';
  try {
    await archiveFeedback(feedback.id);
    feedbacks.value = feedbacks.value.filter((item) => item.id !== feedback.id);
    successMessage.value = 'Feedback arquivado. Ele não será mais exibido nesta lista.';
  } catch (error) {
    errorMessage.value = error.message || 'Não foi possível arquivar o feedback.';
  } finally {
    archivingId.value = null;
  }
}
</script>
