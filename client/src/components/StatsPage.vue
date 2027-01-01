<template>
  <main class="container stats-page">
    <div class="stats-head">
      <h1>Statistics</h1>
      <button v-if="isAdmin" type="button" class="btn btn-sm" :disabled="loading" @click="load">Refresh</button>
    </div>

    <div v-if="!authLoaded || (isAdmin && loading && !stats)" class="empty-state">
      <p style="margin: 0">Loading...</p>
    </div>

    <div v-else-if="!isAdmin" class="empty-state">
      <p style="margin: 0 0 12px">Only admins can see this page.</p>
      <button v-if="!user" type="button" class="btn" @click="$emit('open-auth', 'login')">Sign in</button>
    </div>

    <div v-else-if="error" class="empty-state">
      <p style="margin: 0">{{ error }}</p>
    </div>

    <template v-else-if="stats">
      <dl class="stats-grid">
        <div v-for="t in totals" :key="t.label" class="stats-tile">
          <dt>{{ t.label }}</dt>
          <dd>{{ format(t.value) }}</dd>
          <dd v-if="t.note" class="stats-note">{{ t.note }}</dd>
        </div>
      </dl>

      <section class="stats-section">
        <div class="stats-head">
          <h2>Queue</h2>
          <button type="button" class="btn btn-sm" @click="$emit('open-queue')">Open queue</button>
        </div>
        <div class="stats-table-wrap">
          <table class="stats-table">
            <thead>
              <tr>
                <th scope="col">Type</th>
                <th scope="col" class="num">Waiting</th>
                <th scope="col">Oldest</th>
                <th scope="col" class="num">Accepted</th>
                <th scope="col" class="num">Rejected</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="q in queueRows" :key="q.label">
                <th scope="row">{{ q.label }}</th>
                <td class="num" :class="{ 'stats-waiting': q.waiting > 0 }">{{ format(q.waiting) }}</td>
                <td>{{ q.waiting > 0 ? age(q.oldest) : '–' }}</td>
                <td class="num">{{ format(q.accepted) }}</td>
                <td class="num">{{ q.rejected === null ? '–' : format(q.rejected) }}</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p class="stats-hint">Edits and removals can only be marked resolved, which counts as accepted here.</p>
      </section>

      <div class="stats-columns">
        <section class="stats-section">
          <div class="stats-head">
            <h2>Most upvoted tools</h2>
            <a href="/admin/votes" class="btn btn-sm" @click="onVotesClick">Check votes</a>
          </div>
          <p v-if="stats.top_tools.length === 0" class="muted">No upvotes yet.</p>
          <table v-else class="stats-table">
            <thead>
              <tr>
                <th scope="col">Tool</th>
                <th scope="col" class="num">Upvotes</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="t in stats.top_tools" :key="t.slug">
                <th scope="row">
                  <a :href="`/tool/${encodeURIComponent(t.slug)}`" @click="onToolClick($event, t.slug)">{{ t.name }}</a>
                </th>
                <td class="num">{{ format(t.upvotes) }}</td>
              </tr>
            </tbody>
          </table>
        </section>

        <section class="stats-section">
          <h2>Tools per category</h2>
          <table class="stats-table">
            <thead>
              <tr>
                <th scope="col">Category</th>
                <th scope="col" class="num">Tools</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="c in stats.categories" :key="c.slug">
                <th scope="row">{{ c.name }}</th>
                <td class="num">{{ format(c.tools) }}</td>
              </tr>
            </tbody>
          </table>
          <p class="stats-hint">A tool can be in up to 3 categories.</p>
        </section>
      </div>
    </template>
  </main>
</template>

<script setup>
import { ref, computed, watch } from 'vue';
import { api } from '../api.js';

const props = defineProps({
  user: { type: Object, default: null },
  authLoaded: { type: Boolean, default: false },
  reloadKey: { type: Number, default: 0 },
});
const emit = defineEmits(['open-auth', 'open-queue', 'open-votes', 'open-app']);

const stats = ref(null);
const loading = ref(false);
const error = ref('');

const isAdmin = computed(() => props.user?.role === 'admin');

const totals = computed(() => {
  const { tools, community } = stats.value;
  return [
    { label: 'Tools', value: tools.published, note: `${format(tools.added_30d)} added in the last 30 days` },
    { label: 'Verified tools', value: tools.verified, note: 'claimed by their creator' },
    { label: 'Open-source tools', value: tools.open_source },
    { label: 'Tools without a screenshot', value: tools.without_screenshot },
    { label: 'Upvotes', value: community.upvotes, note: `${format(community.upvotes_30d)} in the last 30 days` },
    { label: 'Comments', value: community.comments, note: `${format(community.comments_30d)} in the last 30 days` },
    { label: 'Accounts', value: community.users, note: `${format(community.users_30d)} new in the last 30 days` },
  ];
});

const queueRows = computed(() => {
  const { submissions, claims, suggestions } = stats.value.queue;
  return [
    { label: 'New tools', ...submissions },
    { label: 'Creator claims', ...claims },
    { label: 'Edits & removals', ...suggestions, rejected: null },
  ];
});

function format(n) {
  return Number(n || 0).toLocaleString('en-US');
}

// SQLite timestamps are UTC without a timezone marker.
function age(timestamp) {
  const ms = Date.now() - new Date(`${timestamp.replace(' ', 'T')}Z`).getTime();
  const hours = Math.floor(ms / 3600000);
  if (hours < 1) return '< 1 hour';
  if (hours < 24) return hours === 1 ? '1 hour' : `${hours} hours`;
  const days = Math.floor(hours / 24);
  return days === 1 ? '1 day' : `${days} days`;
}

function onToolClick(e, slug) {
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
  e.preventDefault();
  emit('open-app', slug);
}

function onVotesClick(e) {
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
  e.preventDefault();
  emit('open-votes');
}

async function load() {
  loading.value = true;
  error.value = '';
  try {
    stats.value = await api.getStats();
  } catch (err) {
    error.value = err.message || 'Failed to load statistics.';
  } finally {
    loading.value = false;
  }
}

watch(
  [isAdmin, () => props.reloadKey],
  () => {
    if (isAdmin.value) load();
    else stats.value = null;
  },
  { immediate: true }
);
</script>
