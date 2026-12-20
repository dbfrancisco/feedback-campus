import { createRouter, createWebHistory } from 'vue-router';
import { authSession, initializeSession, logout } from '../services/authService';
import AdminHomeView from '../views/AdminHomeView.vue';
import AdminCategoriesView from '../views/AdminCategoriesView.vue';
import AdminFeedbackDetailView from '../views/AdminFeedbackDetailView.vue';
import AdminFeedbackListView from '../views/AdminFeedbackListView.vue';
import AdminUsersView from '../views/AdminUsersView.vue';
import LoginView from '../views/LoginView.vue';
import RegisterView from '../views/RegisterView.vue';
import StudentFeedbackDetailView from '../views/StudentFeedbackDetailView.vue';
import StudentFeedbackFormView from '../views/StudentFeedbackFormView.vue';
import StudentHomeView from '../views/StudentHomeView.vue';

const routes = [
  { path: '/', redirect: '/login' },
  { path: '/login', name: 'login', component: LoginView, meta: { guestOnly: true } },
  { path: '/cadastro', name: 'cadastro', component: RegisterView, meta: { guestOnly: true } },
  {
    path: '/aluno',
    name: 'aluno',
    component: StudentHomeView,
    meta: { requiresAuth: true, perfil: 'aluno' },
  },
  {
    path: '/aluno/feedbacks/novo',
    name: 'feedback-create',
    component: StudentFeedbackFormView,
    meta: { requiresAuth: true, perfil: 'aluno' },
  },
  {
    path: '/aluno/feedbacks/:id/editar',
    name: 'feedback-edit',
    component: StudentFeedbackFormView,
    meta: { requiresAuth: true, perfil: 'aluno' },
  },
  {
    path: '/aluno/feedbacks/:id',
    name: 'feedback-detail',
    component: StudentFeedbackDetailView,
    meta: { requiresAuth: true, perfil: 'aluno' },
  },
  {
    path: '/admin',
    name: 'admin',
    component: AdminHomeView,
    meta: { requiresAuth: true, perfil: 'administrador' },
  },
  {
    path: '/admin/feedbacks',
    name: 'admin-feedbacks',
    component: AdminFeedbackListView,
    meta: { requiresAuth: true, perfil: 'administrador' },
  },
  {
    path: '/admin/feedbacks/:id',
    name: 'admin-feedback-detail',
    component: AdminFeedbackDetailView,
    meta: { requiresAuth: true, perfil: 'administrador' },
  },
  {
    path: '/admin/categorias',
    name: 'admin-categories',
    component: AdminCategoriesView,
    meta: { requiresAuth: true, perfil: 'administrador' },
  },
  {
    path: '/admin/usuarios',
    name: 'admin-users',
    component: AdminUsersView,
    meta: { requiresAuth: true, perfil: 'administrador' },
  },
  {
    path: '/admin/usuarios/novo',
    name: 'admin-user-create',
    component: AdminUsersView,
    meta: { requiresAuth: true, perfil: 'administrador' },
  },
  {
    path: '/admin/usuarios/:id/editar',
    name: 'admin-user-edit',
    component: AdminUsersView,
    meta: { requiresAuth: true, perfil: 'administrador' },
  },
  {
    path: '/admin/usuarios/:id',
    name: 'admin-user-detail',
    component: AdminUsersView,
    meta: { requiresAuth: true, perfil: 'administrador' },
  },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

window.addEventListener('feedback-campus:unauthorized', () => {
  logout();
  if (router.currentRoute.value.meta.requiresAuth) {
    void router.replace({ name: 'login' });
  }
});

function homeForUser(user) {
  return user.perfil === 'administrador' ? { name: 'admin' } : { name: 'aluno' };
}

router.beforeEach(async (to) => {
  try {
    await initializeSession();
  } catch {
    if (to.meta.requiresAuth) {
      return { name: 'login' };
    }

    return true;
  }

  const user = authSession.user;
  if (to.meta.guestOnly && user) {
    return homeForUser(user);
  }

  if (!to.meta.requiresAuth) {
    return true;
  }

  if (!user) {
    return { name: 'login' };
  }

  if (user.perfil !== to.meta.perfil) {
    return homeForUser(user);
  }

  return true;
});

export default router;
