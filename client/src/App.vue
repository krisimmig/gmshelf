<template>
  <div>
    <Navbar
      :user="authState.user"
      @open-submit="openCreateModal"
      @open-auth="openAuth"
      @open-moderation="moderationModalOpen = true"
      @logout="handleLogout"
      @reset-home="resetFilters"
    />

    <section class="container page-intro">
      <h1>Digital TTRPG resources</h1>
      <p>
        Find your next favorite TTRPG tool for DMing, map-making, character creation, world building, etc.
      </p>
    </section>

    <FilterBar
      :categories="categories"
      :systems="systems"
      v-model:search="filters.search"
      :selected-categories="filters.categories"
      v-model:system="filters.system"
      v-model:stage="filters.stage"
      v-model:verified-only="filters.verifiedOnly"
      v-model:include-agnostic="filters.includeAgnostic"
      v-model:sort="filters.sort"
      @toggle-category="toggleCategory"
      @clear-categories="filters.categories = []"
    />

    <main class="container">
      <div class="results-meta">
        <span>{{ apps.length }} {{ apps.length === 1 ? 'tool' : 'tools' }}</span>
        <button v-if="hasActiveFilters" type="button" class="text-link" @click="resetFilters">
          Clear filters
        </button>
      </div>

      <div v-if="loading" class="empty-state">
        <p style="margin: 0">Loading...</p>
      </div>

      <div v-else-if="apps.length === 0" class="empty-state">
        <p style="margin: 0 0 12px">No matching tools found.</p>
        <button class="btn" @click="resetFilters">Clear filters</button>
      </div>

      <div v-else class="apps-grid">
        <AppCard
          v-for="app in apps"
          :key="app.id"
          :app="app"
          @select="openAppDetail"
          @upvote="handleCardUpvote"
        />
      </div>
    </main>

    <footer class="site-footer">
      <div class="container footer-inner">
        <span>
          GMShelf ·
          <a href="https://github.com/krisimmig/gmshelf" target="_blank" rel="noopener">Source on GitHub ↗</a>
          ·
          <a href="mailto:kris@gmshelf.com">kris@gmshelf.com</a>
        </span>
        <a class="footer-sister" href="https://topoftheround.com" target="_blank" rel="noopener">
          <img src="/topoftheround-logo.svg" alt="" width="16" height="16" />
          From the creator of topoftheround.com
        </a>
      </div>
    </footer>

    <AppDetailModal
      v-if="selectedSlug"
      :slug="selectedSlug"
      :user="authState.user"
      :reload-key="detailReloadKey"
      @close="selectedSlug = null"
      @updated="handleAppScoreUpdated"
      @deleted="handleAppDeleted"
      @edit-app="openEditModal"
      @open-auth="openAuth"
      @toast="showToast"
    />

    <SubmitAppModal
      v-if="submitModalOpen"
      :categories="categories"
      :user="authState.user"
      :edit-app="editingApp"
      @close="closeSubmitModal"
      @submitted="handleAppSubmitted"
      @saved="handleAppSaved"
      @open-auth="openAuth"
      @toast="showToast"
    />

    <ModerationModal
      v-if="moderationModalOpen"
      @close="moderationModalOpen = false"
      @changed="handleModerationChanged"
      @open-app="openAppFromModeration"
      @toast="showToast"
    />

    <ClaimInviteModal
      v-if="claimInviteToken"
      :token="claimInviteToken"
      :user="authState.user"
      @close="closeClaimInvite"
      @claimed="handleInviteClaimed"
      @open-auth="openAuth"
      @toast="showToast"
    />

    <AuthModal
      v-if="authModalOpen"
      :initial-mode="authModalMode"
      @close="authModalOpen = false"
      @authenticated="handleAuthenticated"
      @toast="showToast"
    />

    <div v-if="toastMessage" class="toast" role="status">
      {{ toastMessage }}
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, watch, onMounted } from 'vue';
import { api } from './api.js';
import { authState, refreshAuth, logoutUser } from './stores/auth.js';
import Navbar from './components/Navbar.vue';
import FilterBar from './components/FilterBar.vue';
import AppCard from './components/AppCard.vue';
import AppDetailModal from './components/AppDetailModal.vue';
import SubmitAppModal from './components/SubmitAppModal.vue';
import AuthModal from './components/AuthModal.vue';
import ModerationModal from './components/ModerationModal.vue';
import ClaimInviteModal from './components/ClaimInviteModal.vue';

const categories = ref([]);
const systems = ref([]);
const apps = ref([]);
const loading = ref(true);

const selectedSlug = ref(null);
const detailReloadKey = ref(0);
const submitModalOpen = ref(false);
const editingApp = ref(null);
const moderationModalOpen = ref(false);
const claimInviteToken = ref('');
// Set by the `/?queue=1` link in admin alerts; opens the queue once an admin is signed in.
const queueRequested = ref(false);
const authModalOpen = ref(false);
const authModalMode = ref('login');
const toastMessage = ref('');
let toastTimer = null;
let searchTimer = null;

const filters = reactive({
  search: '',
  categories: [],
  system: 'all',
  stage: 'all',
  verifiedOnly: false,
  includeAgnostic: true,
  sort: 'most_upvoted',
});

const hasActiveFilters = computed(
  () =>
    Boolean(filters.search.trim()) ||
    filters.categories.length > 0 ||
    filters.system !== 'all' ||
    filters.stage !== 'all' ||
    filters.verifiedOnly
);

function showToast(msg) {
  toastMessage.value = msg;
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastMessage.value = '';
  }, 3000);
}

async function fetchCategories() {
  const data = await api.getCategories();
  categories.value = data.categories;
  systems.value = data.systems || [];
}

async function fetchApps() {
  loading.value = apps.value.length === 0;
  try {
    const data = await api.getApps({
      q: filters.search.trim(),
      categories: filters.categories.join(','),
      system: filters.system,
      stage: filters.stage,
      verified: filters.verifiedOnly ? 'true' : '',
      includeAgnostic: filters.includeAgnostic ? 'true' : 'false',
      sort: filters.sort,
    });
    apps.value = data.apps;
  } catch (err) {
    showToast(err.message || 'Failed to load tools');
  } finally {
    loading.value = false;
  }
}

function toggleCategory(slug) {
  const idx = filters.categories.indexOf(slug);
  if (idx >= 0) filters.categories.splice(idx, 1);
  else filters.categories.push(slug);
}

function resetFilters() {
  filters.search = '';
  filters.categories = [];
  filters.system = 'all';
  filters.stage = 'all';
  filters.verifiedOnly = false;
  filters.includeAgnostic = true;
  filters.sort = 'most_upvoted';
}

function openAuth(mode = 'login') {
  authModalMode.value = mode;
  authModalOpen.value = true;
}

async function handleAuthenticated() {
  await fetchApps();
  openRequestedQueue();
}

function openRequestedQueue() {
  if (!queueRequested.value || authState.user?.role !== 'admin') return;
  queueRequested.value = false;
  moderationModalOpen.value = true;
}

async function handleLogout() {
  await logoutUser();
  showToast('Signed out.');
  await fetchApps();
}

function openAppDetail(app) {
  selectedSlug.value = app.slug;
}

async function handleCardUpvote(app) {
  try {
    const summary = await api.toggleUpvote(app.id);
    Object.assign(app, summary);
    showToast(summary.user_upvoted ? `Upvoted ${app.name}` : 'Upvote removed');
  } catch (err) {
    showToast(err.message);
  }
}

async function handleAppScoreUpdated(summary) {
  const target = apps.value.find((a) => a.id === summary.id);
  if (target) Object.assign(target, summary);
  await fetchApps();
  if (authState.user) await refreshAuth();
}

function openCreateModal() {
  editingApp.value = null;
  submitModalOpen.value = true;
}

function openEditModal(app) {
  editingApp.value = app;
  submitModalOpen.value = true;
}

function closeSubmitModal() {
  submitModalOpen.value = false;
  editingApp.value = null;
}

async function handleAppSubmitted(app) {
  await Promise.all([fetchCategories(), fetchApps(), refreshAuth()]);
  selectedSlug.value = app.slug;
}

async function handleAppSaved(app) {
  await Promise.all([fetchCategories(), fetchApps()]);
  detailReloadKey.value++;
  selectedSlug.value = app.slug;
}

async function handleModerationChanged() {
  await Promise.all([fetchApps(), refreshAuth()]);
  detailReloadKey.value++;
}

function openAppFromModeration(slug) {
  moderationModalOpen.value = false;
  selectedSlug.value = slug;
}

function closeClaimInvite() {
  claimInviteToken.value = '';
  const url = new URL(window.location.href);
  if (url.searchParams.has('claim')) {
    url.searchParams.delete('claim');
    window.history.replaceState({}, '', url.pathname + url.search + url.hash);
  }
}

async function handleInviteClaimed(app) {
  closeClaimInvite();
  await Promise.all([fetchCategories(), fetchApps(), refreshAuth()]);
  selectedSlug.value = app.slug;
  editingApp.value = app;
  submitModalOpen.value = true;
}

async function handleAppDeleted() {
  await Promise.all([fetchCategories(), fetchApps(), refreshAuth()]);
}

watch(
  () => [
    filters.categories.join(','),
    filters.system,
    filters.stage,
    filters.verifiedOnly,
    filters.includeAgnostic,
    filters.sort,
  ],
  () => {
    fetchApps();
  }
);

watch(
  () => filters.search,
  () => {
    if (searchTimer) clearTimeout(searchTimer);
    searchTimer = setTimeout(fetchApps, 180);
  }
);

// Keep ?tool=<slug> in the address bar in sync with the open listing, so every listing
// has a shareable link (used by the owner badge too).
watch(selectedSlug, (slug) => {
  const url = new URL(window.location.href);
  if (slug) url.searchParams.set('tool', slug);
  else url.searchParams.delete('tool');
  window.history.replaceState({}, '', url.pathname + url.search + url.hash);
});

onMounted(async () => {
  await refreshAuth();
  await Promise.all([fetchCategories(), fetchApps()]);
  const url = new URL(window.location.href);
  const toolParam = url.searchParams.get('tool');
  if (toolParam) {
    selectedSlug.value = toolParam;
  }
  const claimParam = url.searchParams.get('claim');
  if (claimParam) {
    claimInviteToken.value = claimParam;
  }
  if (url.searchParams.has('queue')) {
    url.searchParams.delete('queue');
    window.history.replaceState({}, '', url.pathname + url.search + url.hash);
    queueRequested.value = true;
    if (!authState.user) {
      openAuth('login');
    } else {
      openRequestedQueue();
    }
  }
});
</script>
