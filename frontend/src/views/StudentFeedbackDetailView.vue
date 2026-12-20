<template>
  <section class="student-page">
    <RouterLink class="back-link" :to="{ name: 'aluno' }">Voltar aos meus feedbacks</RouterLink>

    <p v-if="loading" class="state-message" role="status">Carregando feedback...</p>
    <p v-else-if="errorMessage" class="form-message error-message" role="alert">
      {{ errorMessage }}
    </p>
    <template v-else-if="feedback">
      <p v-if="route.query.atualizado === 'sucesso'" class="form-message success-message" role="status">
        Feedback atualizado com sucesso.
      </p>
      <p v-if="isArchived" class="field-help" role="status">
        Este feedback está arquivado.
      </p>
      <div class="page-heading">
        <div>
          <h1>{{ feedback.titulo }}</h1>
          <p class="feedback-meta">Enviado em {{ formatDate(feedback.criado_em) }}</p>
        </div>
        <span class="feedback-status" :class="`status-${feedback.status}`">
          {{ statusLabel(feedback.status) }}
        </span>
      </div>

      <section class="detail-section" aria-labelledby="feedback-information-heading">
        <h2 id="feedback-information-heading">Detalhes</h2>
        <p class="feedback-description">{{ feedback.descricao }}</p>
        <p><strong>Envio:</strong> {{ feedback.anonimo ? 'Anônimo' : 'Identificado' }}</p>
        <p>
          <strong>Categorias:</strong>
          {{ categoryNames(feedback.categorias) }}
        </p>
        <RouterLink
          v-if="canEdit"
          class="secondary-link"
          :to="{ name: 'feedback-edit', params: { id: feedback.id } }"
        >
          Editar feedback
        </RouterLink>
      </section>

      <section class="detail-section" aria-labelledby="messages-heading">
        <h2 id="messages-heading">Mensagens</h2>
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

        <form v-if="canSendMessage" class="feedback-message-form" @submit.prevent="sendMessage">
          <label for="feedback-message">Enviar uma mensagem</label>
          <textarea
            id="feedback-message"
            v-model="messageDraft"
            rows="4"
            maxlength="5000"
            required
          ></textarea>
          <p v-if="messageError" class="form-message error-message" role="alert">
            {{ messageError }}
          </p>
          <button type="submit" :disabled="sending || !messageDraft.trim()">
            {{ sending ? 'Enviando...' : 'Enviar mensagem' }}
          </button>
        </form>
        <p v-else class="field-help">Este feedback está arquivado e não aceita novas mensagens.</p>
      </section>

      <section class="detail-section" aria-labelledby="history-heading">
        <h2 id="history-heading">Histórico de status</h2>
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
import { useRoute } from 'vue-router';
import {
  getFeedback,
  getFeedbackHistory,
  listFeedbacks,
  listFeedbackMessages,
  sendFeedbackMessage,
} from '../services/feedbackService';

const route = useRoute();
const feedback = ref(null);
const messages = ref([]);
const history = ref([]);
const isArchived = ref(false);
const loading = ref(true);
const errorMessage = ref('');
const messageError = ref('');
const messageDraft = ref('');
const sending = ref(false);
let loadSequence = 0;

const feedbackId = computed(() => String(route.params.id || ''));
const canEdit = computed(
  () =>
    feedback.value?.status === 'recebido' &&
    !feedback.value?.arquivado_em &&
    !isArchived.value,
);
const canSendMessage = computed(
  () => feedback.value && !feedback.value.arquivado_em && !isArchived.value,
);

const STATUS_LABELS = {
  recebido: 'Recebido',
  em_analise: 'Em análise',
  respondido: 'Respondido',
  concluido: 'Concluído',
};

watch(
  () => route.params.id,
  () => loadDetails(),
  { immediate: true },
);

async function loadDetails() {
  const sequence = ++loadSequence;
  loading.value = true;
  errorMessage.value = '';
  feedback.value = null;
  messages.value = [];
  history.value = [];
  isArchived.value = false;

  try {
    const [feedbackResult, messageResult, historyResult, feedbackListResult] = await Promise.all([
      getFeedback(feedbackId.value),
      listFeedbackMessages(feedbackId.value),
      getFeedbackHistory(feedbackId.value),
      listFeedbacks(),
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
    if (!feedbackListResult || !Array.isArray(feedbackListResult.feedbacks)) {
      throw new Error('A resposta da API não contém a lista de feedbacks ativos.');
    }

    feedback.value = feedbackResult.feedback;
    messages.value = messageResult.mensagens;
    history.value = historyResult.historico;
    isArchived.value = !feedbackListResult.feedbacks.some(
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

function categoryNames(categories) {
  return Array.isArray(categories) && categories.length > 0
    ? categories.map((category) => category.nome).join(', ')
    : 'Nenhuma categoria informada';
}

async function sendMessage() {
  const content = messageDraft.value.trim();
  if (!content || sending.value || !canSendMessage.value) {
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
  } catch (error) {
    messageError.value = error.message || 'Não foi possível enviar a mensagem.';
  } finally {
    sending.value = false;
  }
}
</script>
