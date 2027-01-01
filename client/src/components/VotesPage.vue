<template>
  <main class="container stats-page">
    <div class="stats-head">
      <h1>Votes</h1>
      <button v-if="isAdmin" type="button" class="btn btn-sm" :disabled="loading" @click="load">Refresh</button>
    </div>

    <div v-if="!authLoaded || (isAdmin && loading && !data)" class="empty-state">
      <p style="margin: 0">Loading...</p>
    </div>

    <div v-else-if="!isAdmin" class="empty-state">
      <p style="margin: 0 0 12px">Only admins can see this page.</p>
      <button v-if="!user" type="button" class="btn" @click="$emit('open-auth', 'login')">Sign in</button>
    </div>

    <div v-else-if="error" class="empty-state">
      <p style="margin: 0">{{ error }}</p>
    </div>

    <template v-else-if="data">
      <p class="votes-intro">
        Your address as GMShelf sees it: <code>{{ data.your_address.ip }}</code>.
        <strong v-if="data.your_address.shared">
          This is a proxy or local address, so votes from different people count as one connection.
        </strong>
        <template v-else>It should be your own public IP address.</template>
      </p>

      <section class="stats-section">
        <h2>Unusual voting in the last 30 days</h2>
        <p v-if="data.unusual.length === 0" class="muted" style="margin: 0">Nothing unusual.</p>
        <div v-for="t in data.unusual" :key="t.app_slug" class="votes-tool">
          <div class="stats-head">
            <h3>
              <a :href="toolHref(t.app_slug)" @click="onToolClick($event, t.app_slug)">{{ t.app_name }}</a>
            </h3>
            <button type="button" class="btn btn-sm btn-danger" :disabled="busy" @click="removeAll(t)">
              Remove {{ t.votes.length }} votes
            </button>
          </div>
          <ul class="votes-reasons">
            <li v-for="r in t.reasons" :key="r">{{ r }}</li>
          </ul>
          <VoteTable :votes="t.votes" action="Remove" :busy="busy" @act="change('removeVotes', [$event.id])" />
        </div>
        <p class="stats-hint">
          These can be real votes too, for example from one household or after a popular post. Votes with the same
          connection code came from the same internet connection.
        </p>
      </section>

      <section class="stats-section">
        <h2>Latest votes</h2>
        <p v-if="data.latest.length === 0" class="muted" style="margin: 0">No upvotes yet.</p>
        <VoteTable
          v-else
          :votes="data.latest"
          show-tool
          action="Remove"
          :busy="busy"
          @act="change('removeVotes', [$event.id])"
          @open-app="$emit('open-app', $event)"
        />
      </section>

      <section v-if="data.removed.length" class="stats-section">
        <h2>Removed votes</h2>
        <VoteTable
          :votes="data.removed"
          show-tool
          action="Restore"
          :busy="busy"
          @act="change('restoreVotes', [$event.id])"
          @open-app="$emit('open-app', $event)"
        />
        <p class="stats-hint">These don't count, and the same voter can't add them again.</p>
      </section>
    </template>
  </main>
</template>

<script setup>
import { ref, computed, watch } from 'vue';
import { api } from '../api.js';
import VoteTable from './VoteTable.vue';

const props = defineProps({
  user: { type: Object, default: null },
  authLoaded: { type: Boolean, default: false },
});
const emit = defineEmits(['open-auth', 'open-app', 'changed', 'toast']);

const data = ref(null);
const loading = ref(false);
const busy = ref(false);
const error = ref('');

const isAdmin = computed(() => props.user?.role === 'admin');

const toolHref = (slug) => `/tool/${encodeURIComponent(slug)}`;

function onToolClick(e, slug) {
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
  e.preventDefault();
  emit('open-app', slug);
}

async function load() {
  loading.value = true;
  error.value = '';
  try {
    data.value = await api.getVotes();
  } catch (err) {
    error.value = err.message || 'Failed to load votes.';
  } finally {
    loading.value = false;
  }
}

// method: 'removeVotes' or 'restoreVotes'
async function change(method, ids) {
  busy.value = true;
  try {
    const { changed } = await api[method](ids);
    const what = changed === 1 ? '1 vote' : `${changed} votes`;
    emit('toast', `${method === 'removeVotes' ? 'Removed' : 'Restored'} ${what}.`);
    emit('changed');
    await load();
  } catch (err) {
    emit('toast', err.message);
  } finally {
    busy.value = false;
  }
}

function removeAll(tool) {
  if (!window.confirm(`Remove ${tool.votes.length} votes for "${tool.app_name}"? You can restore them later.`)) return;
  change('removeVotes', tool.votes.map((v) => v.id));
}

watch(
  isAdmin,
  (admin) => {
    if (admin) load();
    else data.value = null;
  },
  { immediate: true }
);
</script>
