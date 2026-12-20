<template>
  <section class="admin-page">
    <RouterLink class="back-link" :to="backRoute">Voltar à lista</RouterLink>
    <p v-if="loading" class="state-message" role="status">Carregando feedback...</p>
    <p v-else-if="errorMessage" class="form-message error-message" role="alert">
      {{ errorMessage }}
    </p>
    <template v-else-if="feedback">
      <p v-if="successMessage" class="form-message success-message" role="status">
        {{ successMessage }}
      </p>
      <p v-if="actionError" class="form-message error-message" role="alert">
        {{ actionError }}
      </p>
      <p v-if="isArchived" class="field-help" role="status">Feedback arquivado.</p>
      <div class="page-heading">
        <div>
          <h1>{{ feedback.titulo }}</h1>
          <p class="feedback-meta">
            {{ authorLabel }} · {{ formatDate(feedback.criado_em) }}
          </p>
        </div>
        <span class="feedback-status" :class="`status-${feedback.status}`">
          {{ statusLabel(feedback.status) }}
        </span>
      </div>

      <section class="detail-section" aria-labelledby="admin-feedback-information">
        <h2 id="admin-feedback-information">Detalhes</h2>
        <p class="feedback-description">{{ feedback.descricao }}</p>
        <p>
          <strong>Categorias:</strong>
          {{ categoryNames(feedback.categorias) }}
        </p>
        <button
          v-if="!isArchived"
          type="button"
          class="text-button"
          :disabled="archiving"
          @click="archive"
        >
          {{ archiving ? 'Arquivando...' : 'Arquivar feedback' }}
        </button>
      </section>

      <section class="detail-section" aria-labelledby="admin-status-heading">
        <h2 id="admin-status-heading">Status</h2>
        <form v-if="!isArchived && nextStatus" class="admin-form" @submit.prevent="changeStatus">
          <p>Próxima transição permitida: {{ statusLabel(nextStatus) }}.</p>
          <label for="status-note">Observação (opcional)</label>
          <textarea
            id="status-note"
            v-model="statusNote"
            rows="3"
            maxlength="255"
          ></textarea>
          <button type="submit" :disabled="savingStatus">
            {{ savingStatus ? 'Atualizando...' : `Alterar para ${statusLabel(nextStatus)}` }}
          </button>
        </form>
        <p v-else-if="!isArchived" class="field-help">
          Não há transição de status disponível para este registro.
        </p>
      </section>

      <section class="detail-section" aria-labelledby="admin-messages-heading">
        <h2 id="admin-messages-heading">Mensagens</h2>
        <p v-if="messages.length === 0" class="state-message">
          Ainda não há mensagens nesta conversa.
        </p>
        <ol v-else class="conversation-list">
          <li v-for="message in messages" :key="message.id" class="conversation-item">
            <div class="conversation-heading">
              <strong>{{ message.autor?.nome || 'Participante' }}</strong>
              <time :datetime="toDateTime(message.criado_em)">
                {{ formatDate(message.criado_em) }}
              </time>
            </div>
            <p>{{ message.conteudo }}</p>
          </li>
        </ol>
        <form v-if="!isArchived" class="feedback-message-form" @submit.prevent="sendMessage">
          <label for="admin-reply">Responder como Administração</label>
          <textarea
            id="admin-reply"
            v-model="messageDraft"
            rows="4"
            maxlength="5000"
            required
          ></textarea>
          <button type="submit" :disabled="sending || !messageDraft.trim()">
            {{ sending ? 'Enviando...' : 'Enviar resposta' }}
          </button>
        </form>
        <p v-if="messageError" class="form-message error-message" role="alert">
          {{ messageError }}
        </p>
      </section>

      <section class="detail-section" aria-labelledby="admin-history-heading">
        <h2 id="admin-history-heading">Histórico de status</h2>
        <p v-if="history.length === 0" class="state-message">
          Nenhuma alteração de status registrada.
        </p>
        <ol v-else class="history-list">
          <li v-for="entry in history" :key="entry.id">
            <strong>{{ statusLabel(entry.status_novo) }}</strong>
            <span>
              {{ entry.status_anterior ? `— ${statusLabel(entry.status_anterior)}` : '— status inicial' }}
            </span>
            <p>
              {{ entry.responsavel }} · {{ formatDate(entry.criado_em) }}
              <template v-if="entry.observacao"> · {{ entry.observacao }}</template>
            </p>
          </li>
        </ol>
      </section>
    </template>
  </section>
</template>

<script setup>
import { computed, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import {
  archiveFeedback,
  getFeedback,
  getFeedbackHistory,
  listFeedbackMessages,
  listFeedbacks,
  sendFeedbackMessage,
  updateFeedbackStatus,
} from '../services/feedbackService';

const route = useRoute();
const router = useRouter();
const feedback = ref(null);
const messages = ref([]);
const history = ref([]);
const isArchived = ref(false);
const loading = ref(true);
const archiving = ref(false);
const savingStatus = ref(false);
const sending = ref(false);
const errorMessage = ref('');
const successMessage = ref('');
const actionError = ref('');
const messageError = ref('');
const messageDraft = ref('');
const statusNote = ref('');
let loadSequence = 0;

const feedbackId = computed(() => String(route.params.id || ''));
const backRoute = computed(() => ({
  name: 'admin-feedbacks',
  query: { arquivados: String(route.query.arquivados === 'true') },
}));
const nextStatus = computed(() => {
  const next = {
    recebido: 'em_analise',
    em_analise: 'respondido',
    respondido: 'concluido',
    concluido: 'em_analise',
  };
  return feedback.value ? next[feedback.value.status] || '' : '';
});
const authorLabel = computed(() =>
  feedback.value?.anonimo
    ? 'Aluno anônimo'
    : feedback.value?.autor?.nome || 'Autor não informado',
);

const STATUS_LABELS = {
  recebido: 'Recebido',
  em_analise: 'Em análise',
  respondido: 'Respondido',
  concluido: 'Concluído',
};

watch(
  () => route.fullPath,
  () => loadDetails(),
  { immediate: true },
);

async function loadDetails() {
  const sequence = ++loadSequence;
  loading.value = true;
  errorMessage.value = '';
  actionError.value = '';
  successMessage.value = '';
  feedback.value = null;
  messages.value = [];
  history.value = [];
  isArchived.value = false;
  messageError.value = '';

  try {
    const [feedbackResult, messageResult, historyResult, archivedResult] = await Promise.all([
      getFeedback(feedbackId.value),
      listFeedbackMessages(feedbackId.value),
      getFeedbackHistory(feedbackId.value),
      listFeedbacks({ perfil: 'administrador', archived: true }),
    ]);

    if (sequence !== loadSequence) {
      return;
    }
    if (!feedbackResult || !feedbackResult.feedback) {
      throw new Error('O feedback não foi encontrado.');
    }
    if (!messageResult || !Array.isArray(messageResult.mensagens)) {
      throw new Error('A resposta da API não contém as mensagens.');
    }
    if (!historyResult || !Array.isArray(historyResult.historico)) {
      throw new Error('A resposta da API não contém o histórico de status.');
    }
    if (!archivedResult || !Array.isArray(archivedResult.feedbacks)) {
      throw new Error('A resposta da API não contém a lista de feedbacks arquivados.');
    }

    feedback.value = feedbackResult.feedback;
    messages.value = messageResult.mensagens;
    history.value = historyResult.historico;
    isArchived.value = archivedResult.feedbacks.some(
      (item) => String(item.id) === feedbackId.value,
    );
  } catch (error) {
    if (sequence === loadSequence) {
      errorMessage.value = error.message || 'Não foi possível carregar o feedback.';
    }
  } finally {
    if (sequence === loadSequence) {
      loading.value = false;
    }
  }
}

function statusLabel(status) {
  return STATUS_LABELS[status] || status;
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

function toDateTime(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? undefined : date.toISOString();
}

async function changeStatus() {
  if (!nextStatus.value || isArchived.value || savingStatus.value) {
    return;
  }

  savingStatus.value = true;
  actionError.value = '';
  successMessage.value = '';
  try {
    const payload = { status: nextStatus.value };
    if (statusNote.value.trim()) {
      payload.observacao = statusNote.value.trim();
    }
    const result = await updateFeedbackStatus(feedbackId.value, payload);
    if (!result || !result.feedback) {
      throw new Error('A resposta da API não contém o status atualizado.');
    }

    statusNote.value = '';
    await loadDetails();
    successMessage.value = 'Status atualizado com sucesso.';
  } catch (error) {
    actionError.value = error.message || 'Não foi possível atualizar o status.';
  } finally {
    savingStatus.value = false;
  }
}

async function sendMessage() {
  const content = messageDraft.value.trim();
  if (!content || sending.value || isArchived.value) {
    return;
  }

  sending.value = true;
  messageError.value = '';
  try {
    const result = await sendFeedbackMessage(feedbackId.value, { conteudo: content });
    if (!result || !result.mensagem) {
      throw new Error('A resposta da API não contém a mensagem enviada.');
    }

    messages.value = [...messages.value, result.mensagem];
    messageDraft.value = '';
    successMessage.value = 'Resposta enviada com sucesso.';
  } catch (error) {
    messageError.value = error.message || 'Não foi possível enviar a resposta.';
  } finally {
    sending.value = false;
  }
}

async function archive() {
  if (isArchived.value || archiving.value || !feedback.value) {
    return;
  }
  if (!window.confirm(`Deseja arquivar o feedback "${feedback.value.titulo}"?`)) {
    return;
  }

  archiving.value = true;
  actionError.value = '';
  try {
    await archiveFeedback(feedbackId.value);
    await router.replace({
      name: 'admin-feedbacks',
      query: { feedback: 'arquivado' },
    });
  } catch (error) {
    actionError.value = error.message || 'Não foi possível arquivar o feedback.';
  } finally {
    archiving.value = false;
  }
}
</script>
