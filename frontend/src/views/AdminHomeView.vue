<template>
  <section class="admin-page">
    <div class="page-heading">
      <div>
        <h1>Painel administrativo</h1>
        <p>Resumo dos feedbacks ativos recebidos pela instituição.</p>
      </div>
    </div>

    <p v-if="loading" class="state-message" role="status">Carregando o painel...</p>
    <p v-else-if="errorMessage" class="form-message error-message" role="alert">
      {{ errorMessage }}
    </p>
    <template v-else>
      <dl class="admin-stat-grid">
        <div class="admin-stat">
          <dt>Feedbacks ativos</dt>
          <dd>{{ feedbacks.length }}</dd>
        </div>
        <div v-for="status in statuses" :key="status.value" class="admin-stat">
          <dt>{{ status.label }}</dt>
          <dd>{{ statusCounts[status.value] }}</dd>
        </div>
      </dl>

      <section class="admin-section" aria-labelledby="recent-feedbacks-heading">
        <div class="admin-section-heading">
          <h2 id="recent-feedbacks-heading">Feedbacks recentes</h2>
          <RouterLink :to="{ name: 'admin-feedbacks' }">Ver todos</RouterLink>
        </div>
        <p v-if="feedbacks.length === 0" class="state-message">
          Não há feedbacks ativos no momento.
        </p>
        <ul v-else class="feedback-list">
          <li
            v-for="feedback in recentFeedbacks"
            :key="feedback.id"
            class="feedback-item"
          >
            <div class="feedback-item-heading">
              <h3>
                <RouterLink
                  :to="{ name: 'admin-feedback-detail', params: { id: feedback.id } }"
                >
                  {{ feedback.titulo }}
                </RouterLink>
              </h3>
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
          </li>
        </ul>
      </section>

      <nav class="admin-quick-links" aria-label="Acessos administrativos">
        <RouterLink :to="{ name: 'admin-feedbacks' }">Gerenciar feedbacks</RouterLink>
        <RouterLink :to="{ name: 'admin-categories' }">Gerenciar categorias</RouterLink>
        <RouterLink :to="{ name: 'admin-users' }">Gerenciar usuários</RouterLink>
      </nav>
    </template>
  </section>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue';
import { listFeedbacks } from '../services/feedbackService';

const feedbacks = ref([]);
const loading = ref(true);
const errorMessage = ref('');

const statuses = [
  { value: 'recebido', label: 'Recebidos' },
  { value: 'em_analise', label: 'Em análise' },
  { value: 'respondido', label: 'Respondidos' },
  { value: 'concluido', label: 'Concluídos' },
];

const statusCounts = computed(() =>
  Object.fromEntries(
    statuses.map((status) => [
      status.value,
      feedbacks.value.filter((feedback) => feedback.status === status.value).length,
    ]),
  ),
);
const recentFeedbacks = computed(() => feedbacks.value.slice(0, 5));

onMounted(loadDashboard);

async function loadDashboard() {
  loading.value = true;
  errorMessage.value = '';
  try {
    const result = await listFeedbacks({ perfil: 'administrador', archived: false });
    if (!result || !Array.isArray(result.feedbacks)) {
      throw new Error('A resposta da API não contém a lista de feedbacks.');
    }

    feedbacks.value = result.feedbacks;
  } catch (error) {
    errorMessage.value = error.message || 'Não foi possível carregar o painel.';
  } finally {
    loading.value = false;
  }
}

function statusLabel(status) {
  return statuses.find((item) => item.value === status)?.label || status;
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
</script>
