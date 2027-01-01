<template>
  <div class="app-shell">
    <Navbar
      :user="authState.user"
      @open-submit="openCreateModal"
      @open-auth="openAuth"
      @open-moderation="moderationModalOpen = true"
      @open-stats="navigateToPage(STATS_PATH)"
      @logout="handleLogout"
      @reset-home="handleResetHome"
    />

    <div class="app-shell-body">
      <ToolDetailPage
        v-if="selectedSlug"
        :slug="selectedSlug"
        :categories="categories"
        :user="authState.user"
        :reload-key="detailReloadKey"
        :back-href="listHref"
        @back="navigateHome()"
        @updated="handleAppScoreUpdated"
        @deleted="handleAppDeleted"
        @edit-app="openEditModal"
        @open-auth="openAuth"
        @suggestion-submitted="handleSuggestionSubmitted"
        @toast="showToast"
      />

      <StatsPage
        v-else-if="openPage === STATS_PATH"
        :user="authState.user"
        :auth-loaded="authState.loaded"
        :reload-key="detailReloadKey"
        @open-auth="openAuth"
        @open-queue="moderationModalOpen = true"
        @open-votes="navigateToPage(VOTES_PATH)"
        @open-app="navigateToTool"
      />

      <VotesPage
        v-else-if="openPage === VOTES_PATH"
        :user="authState.user"
        :auth-loaded="authState.loaded"
        @open-auth="openAuth"
        @open-app="navigateToTool"
        @changed="appsLoaded = false"
        @toast="showToast"
      />

      <PrivacyPage v-else-if="openPage === PRIVACY_PATH" />

      <ChangelogPage v-else-if="openPage === CHANGELOG_PATH" />

      <template v-else>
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
          v-model:selected-systems="filters.systems"
          v-model:selected-platforms="filters.platforms"
          v-model:selected-pricing="filters.pricing"
          v-model:selected-stages="filters.stages"
          v-model:verified-only="filters.verifiedOnly"
          v-model:open-source-only="filters.openSourceOnly"
          v-model:hide-ai="filters.hideAi"
          v-model:include-agnostic="filters.includeAgnostic"
          @toggle-category="toggleCategory"
          @clear-categories="filters.categories = []"
        />

        <main class="container">
          <div class="results-meta">
            <div class="results-meta-left">
              <span>{{ apps.length }} {{ apps.length === 1 ? 'tool' : 'tools' }}</span>
              <button v-if="filterSearchQuery" type="button" class="text-link" @click="copyFilterLink">
                Copy link
              </button>
              <button v-if="hasActiveFilters" type="button" class="text-link" @click="resetFilters">
                Clear filters
              </button>
            </div>
            <label class="results-sort">
              <span>Sort</span>
              <select v-model="filters.sort" class="control-select" aria-label="Sort by">
                <option value="most_upvoted">Most upvoted</option>
                <option value="newest">Newest</option>
                <option value="name_asc">A–Z</option>
              </select>
            </label>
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
      </template>
    </div>

    <footer class="site-footer">
      <div class="container footer-inner">
        <div class="footer-meta">
          <div>
            GMShelf ·
            <a href="https://github.com/krisimmig/gmshelf" target="_blank" rel="noopener">Open source on GitHub ↗</a>
            ·
            <a href="mailto:kris@gmshelf.com">kris@gmshelf.com</a>
            ·
            <a :href="PRIVACY_PATH" @click="onPageLink($event, PRIVACY_PATH)">Impressum &amp; Privacy</a>
            ·
            <a :href="CHANGELOG_PATH" @click="onPageLink($event, CHANGELOG_PATH)">Changelog</a>
          </div>
          <div>
            Contributions welcome:
            <a href="https://github.com/krisimmig/gmshelf/issues" target="_blank" rel="noopener">open an issue</a>
            or submit a
            <a href="https://github.com/krisimmig/gmshelf/pulls" target="_blank" rel="noopener">pull request</a>.
          </div>
        </div>
        <a class="footer-sister" href="https://topoftheround.com" target="_blank" rel="noopener">
          <img src="/topoftheround-logo.svg" alt="" width="16" height="16" />
          From the creator of topoftheround.com
        </a>
      </div>
    </footer>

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
import { ref, reactive, computed, watch, nextTick, onMounted, onUnmounted } from 'vue';
import { api } from './api.js';
import { authState, refreshAuth, logoutUser } from './stores/auth.js';
import {
  defaultFilters,
  parseFiltersFromSearch,
  buildFilterSearch,
  reconcileSystemNames,
} from './filterQuery.js';
import Navbar from './components/Navbar.vue';
import FilterBar from './components/FilterBar.vue';
import AppCard from './components/AppCard.vue';
import ToolDetailPage from './components/ToolDetailPage.vue';
import StatsPage from './components/StatsPage.vue';
import VotesPage from './components/VotesPage.vue';
import PrivacyPage from './components/PrivacyPage.vue';
import ChangelogPage from './components/ChangelogPage.vue';
import SubmitAppModal from './components/SubmitAppModal.vue';
import AuthModal from './components/AuthModal.vue';
import ModerationModal from './components/ModerationModal.vue';
import ClaimInviteModal from './components/ClaimInviteModal.vue';

const DEFAULT_TITLE = 'GMShelf — Digital TTRPG resources';
const STATS_PATH = '/admin/stats';
const VOTES_PATH = '/admin/votes';
const PRIVACY_PATH = '/privacy';
const CHANGELOG_PATH = '/changelog';
const PAGE_TITLES = {
  [STATS_PATH]: 'Statistics — GMShelf',
  [VOTES_PATH]: 'Votes — GMShelf',
  [PRIVACY_PATH]: 'Impressum & Privacy — GMShelf',
  [CHANGELOG_PATH]: 'Changelog — GMShelf',
};

// Path of the page in PAGE_TITLES the URL points to, else ''.
function pageFromLocation() {
  const path = window.location.pathname.replace(/\/+$/, '');
  return PAGE_TITLES[path] ? path : '';
}

function parseToolSlugFromLocation() {
  const url = new URL(window.location.href);
  const pathMatch = url.pathname.match(/^\/tool\/([^/]+)\/?$/);
  if (pathMatch) {
    try {
      return decodeURIComponent(pathMatch[1]);
    } catch {
      return pathMatch[1];
    }
  }
  const legacyParam = url.searchParams.get('tool');
  if (legacyParam) {
    url.searchParams.delete('tool');
    const cleanPath = `/tool/${encodeURIComponent(legacyParam)}${url.search}${url.hash}`;
    window.history.replaceState({}, '', cleanPath);
    return legacyParam;
  }
  return null;
}

const categories = ref([]);
const systems = ref([]);
const apps = ref([]);
const appsLoaded = ref(false);
const loading = ref(true);

const selectedSlug = ref(parseToolSlugFromLocation());
const openPage = ref(pageFromLocation());
// The directory list is showing (not a tool page or one of PAGE_TITLES).
const onList = computed(() => !selectedSlug.value && !openPage.value);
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
let savedListScrollY = 0;
let fetchSeq = 0;
let immediateSearchNext = false;

const filters = reactive(
  onList.value ? parseFiltersFromSearch(window.location.search) : defaultFilters()
);

const filterSearchQuery = computed(() => buildFilterSearch(filters));
const listHref = computed(() => `/${filterSearchQuery.value}`);

const hasActiveFilters = computed(
  () =>
    Boolean(filters.search.trim()) ||
    filters.categories.length > 0 ||
    filters.systems.length > 0 ||
    filters.platforms.length > 0 ||
    filters.pricing.length > 0 ||
    filters.stages.length > 0 ||
    filters.verifiedOnly ||
    filters.openSourceOnly ||
    filters.hideAi
);

function listsEqual(a, b) {
  return a.length === b.length && a.every((v, i) => v === b[i]);
}

function applyFilters(next) {
  let changed = false;
  if (filters.search !== next.search) {
    filters.search = next.search;
    changed = true;
  }
  for (const key of ['categories', 'systems', 'platforms', 'pricing', 'stages']) {
    if (!listsEqual(filters[key], next[key])) {
      filters[key] = [...next[key]];
      changed = true;
    }
  }
  for (const key of ['verifiedOnly', 'openSourceOnly', 'hideAi', 'includeAgnostic', 'sort']) {
    if (filters[key] !== next[key]) {
      filters[key] = next[key];
      changed = true;
    }
  }
  return changed;
}

function syncUrlWithFilters() {
  if (!onList.value) return;
  const nextSearch = buildFilterSearch(filters, window.location.search);
  const nextUrl = `/${nextSearch}${window.location.hash}`;
  const currentUrl = `${window.location.pathname}${window.location.search}${window.location.hash}`;
  if (nextUrl !== currentUrl) {
    window.history.replaceState({}, '', nextUrl);
  }
}

async function copyFilterLink() {
  if (searchTimer) {
    clearTimeout(searchTimer);
    searchTimer = null;
    syncUrlWithFilters();
    fetchApps();
  }
  const shareUrl = `${window.location.origin}${listHref.value}`;
  try {
    await navigator.clipboard.writeText(shareUrl);
    showToast('Filter link copied.');
  } catch {
    showToast('Copy the URL from the address bar.');
  }
}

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
  const normalizedSystems = reconcileSystemNames(filters.systems, systems.value);
  if (!listsEqual(filters.systems, normalizedSystems)) {
    filters.systems = normalizedSystems;
  }
}

async function fetchApps() {
  const seq = ++fetchSeq;
  loading.value = !appsLoaded.value;
  try {
    const data = await api.getApps({
      q: filters.search.trim(),
      categories: filters.categories.join(','),
      system: filters.systems.join(','),
      platform: filters.platforms.join(','),
      pricing: filters.pricing.join(','),
      stage: filters.stages.join(','),
      hideAi: filters.hideAi ? 'true' : '',
      openSource: filters.openSourceOnly ? 'true' : '',
      verified: filters.verifiedOnly ? 'true' : '',
      includeAgnostic: filters.includeAgnostic ? 'true' : 'false',
      sort: filters.sort,
    });
    if (seq !== fetchSeq) return;
    apps.value = data.apps;
    appsLoaded.value = true;
  } catch (err) {
    if (seq !== fetchSeq) return;
    showToast(err.message || 'Failed to load tools');
  } finally {
    if (seq === fetchSeq) loading.value = false;
  }
}

// Before opening another page: puts pending search text in the URL and remembers the scroll position.
function leaveList() {
  if (!onList.value) return;
  if (searchTimer) {
    clearTimeout(searchTimer);
    searchTimer = null;
    syncUrlWithFilters();
  }
  savedListScrollY = window.scrollY;
}

function navigateToPage(path) {
  leaveList();
  selectedSlug.value = null;
  openPage.value = path;
  document.title = PAGE_TITLES[path];
  if (pageFromLocation() !== path) window.history.pushState({}, '', path);
  window.scrollTo(0, 0);
}

function onPageLink(e, path) {
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
  e.preventDefault();
  navigateToPage(path);
}

function navigateToTool(slug, { replace = false } = {}) {
  leaveList();
  openPage.value = '';
  selectedSlug.value = slug;
  const targetPath = `/tool/${encodeURIComponent(slug)}`;
  if (window.location.pathname !== targetPath) {
    if (replace) window.history.replaceState({}, '', targetPath);
    else window.history.pushState({}, '', targetPath);
  }
  window.scrollTo(0, 0);
}

async function navigateHome({ reset = false, replace = false } = {}) {
  const wasOnList = onList.value;
  selectedSlug.value = null;
  openPage.value = '';
  document.title = DEFAULT_TITLE;

  if (reset) {
    resetFilters();
    savedListScrollY = 0;
  }

  const targetUrl = `/${buildFilterSearch(filters)}`;
  const currentUrl = `${window.location.pathname}${window.location.search}${window.location.hash}`;
  if (currentUrl !== targetUrl) {
    if (replace) window.history.replaceState({}, '', targetUrl);
    else window.history.pushState({}, '', targetUrl);
  }

  if (!appsLoaded.value) {
    await fetchApps();
  }

  if (!wasOnList) {
    await nextTick();
    window.scrollTo(0, reset ? 0 : savedListScrollY);
  }
}

function handlePopState() {
  const slug = parseToolSlugFromLocation();
  selectedSlug.value = slug;
  openPage.value = pageFromLocation();
  if (openPage.value) {
    document.title = PAGE_TITLES[openPage.value];
  } else if (!slug) {
    document.title = DEFAULT_TITLE;
    if (searchTimer) {
      clearTimeout(searchTimer);
      searchTimer = null;
    }
    immediateSearchNext = true;
    const changed = applyFilters(parseFiltersFromSearch(window.location.search));
    if (!changed) {
      immediateSearchNext = false;
      if (!appsLoaded.value) fetchApps();
    }
  }
}

function toggleCategory(slug) {
  const idx = filters.categories.indexOf(slug);
  if (idx >= 0) filters.categories.splice(idx, 1);
  else filters.categories.push(slug);
}

function resetFilters() {
  if (searchTimer) {
    clearTimeout(searchTimer);
    searchTimer = null;
  }
  applyFilters(defaultFilters());
}

function handleResetHome() {
  navigateHome({ reset: true });
}

function openAuth(mode = 'login') {
  authModalMode.value = mode;
  authModalOpen.value = true;
}

async function handleAuthenticated() {
  if (appsLoaded.value || onList.value) await fetchApps();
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
  if (appsLoaded.value || onList.value) await fetchApps();
}

function openAppDetail(app) {
  navigateToTool(app.slug);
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
  if (appsLoaded.value) await fetchApps();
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
  await Promise.all([fetchCategories(), appsLoaded.value ? fetchApps() : Promise.resolve(), refreshAuth()]);
  navigateToTool(app.slug);
}

async function handleAppSaved(app) {
  await Promise.all([fetchCategories(), appsLoaded.value ? fetchApps() : Promise.resolve()]);
  detailReloadKey.value++;
  navigateToTool(app.slug, { replace: true });
}

async function handleModerationChanged() {
  await Promise.all([
    fetchCategories(),
    appsLoaded.value ? fetchApps() : Promise.resolve(),
    refreshAuth(),
  ]);
  detailReloadKey.value++;
}

async function handleSuggestionSubmitted() {
  if (authState.user?.role === 'admin') {
    await refreshAuth();
  }
}

function openAppFromModeration(slug) {
  moderationModalOpen.value = false;
  navigateToTool(slug);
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
  await Promise.all([fetchCategories(), appsLoaded.value ? fetchApps() : Promise.resolve(), refreshAuth()]);
  navigateToTool(app.slug, { replace: true });
  editingApp.value = app;
  submitModalOpen.value = true;
}

async function handleAppDeleted() {
  await Promise.all([fetchCategories(), appsLoaded.value ? fetchApps() : Promise.resolve(), refreshAuth()]);
}

watch(
  () => [
    filters.search.trim(),
    filters.categories.join(','),
    filters.systems.join(','),
    filters.platforms.join(','),
    filters.pricing.join(','),
    filters.stages.join(','),
    filters.verifiedOnly,
    filters.openSourceOnly,
    filters.hideAi,
    filters.includeAgnostic,
    filters.sort,
  ],
  (nextVal, prevVal) => {
    if (searchTimer) {
      clearTimeout(searchTimer);
      searchTimer = null;
    }
    if (!onList.value && !appsLoaded.value) return;

    const onlySearchChanged =
      nextVal[0] !== prevVal[0] &&
      nextVal.slice(1).every((v, idx) => v === prevVal[idx + 1]);

    if (onlySearchChanged && nextVal[0] !== '' && !immediateSearchNext) {
      searchTimer = setTimeout(() => {
        searchTimer = null;
        syncUrlWithFilters();
        fetchApps();
      }, 180);
      return;
    }

    immediateSearchNext = false;
    syncUrlWithFilters();
    fetchApps();
  }
);

onMounted(async () => {
  window.addEventListener('popstate', handlePopState);
  if (openPage.value) document.title = PAGE_TITLES[openPage.value];

  await refreshAuth();
  const tasks = [fetchCategories()];
  if (onList.value) tasks.push(fetchApps());
  await Promise.all(tasks);

  const url = new URL(window.location.href);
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

onUnmounted(() => {
  window.removeEventListener('popstate', handlePopState);
});
</script>
