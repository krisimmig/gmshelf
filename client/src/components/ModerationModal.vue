<template>
  <div class="modal-backdrop" @click.self="$emit('close')">
    <div class="modal-panel medium" role="dialog" aria-modal="true">
      <div class="modal-header">
        <h2>Moderation queue</h2>
        <button type="button" class="modal-close" aria-label="Close" @click="$emit('close')">×</button>
      </div>

      <div class="modal-body">
        <div class="tab-row">
          <button
            v-for="t in tabs"
            :key="t.key"
            type="button"
            class="filter-tag"
            :class="{ active: tab === t.key }"
            @click="tab = t.key"
          >
            {{ t.label }} ({{ t.items.filter(isWaiting).length }} waiting)
          </button>
        </div>

        <div v-if="loading" style="padding: 24px; text-align: center; color: var(--ink-muted)">
          Loading...
        </div>

        <div v-else class="form-stack">
          <div v-if="activeTab.items.length === 0" class="alert-info">{{ activeTab.empty }}</div>
          <div v-for="item in activeTab.items" :key="item.id" class="box queue-row">
            <div class="queue-info">
              <div>
                {{ item.title }}: <strong>{{ item.name }}</strong>
                <span v-if="!isWaiting(item)" class="muted"> ({{ statusLabel(item.status) }})</span>
              </div>
              <div v-if="item.summary" class="queue-line">{{ item.summary }}</div>
              <div class="queue-line">{{ item.from }}</div>
            </div>
            <a
              :href="`/tool/${encodeURIComponent(item.slug)}`"
              class="btn btn-sm"
              :class="{ 'btn-primary': isWaiting(item) }"
              @click="onOpenTool($event, item.slug)"
            >
              {{ activeTab.button }}
            </a>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { api } from '../api.js';
import { isWaiting, statusLabel, suggestionLabel } from '../reviewLabels.js';

// Only lists what came in. Decisions are made on the tool's details page (ReviewPanel.vue).
const emit = defineEmits(['close', 'open-app', 'toast']);

const tab = ref('submissions');
const loading = ref(true);
const queue = ref({ submissions: [], claims: [], suggestions: [] });

const tabs = computed(() => [
  {
    key: 'submissions',
    label: 'New tools',
    empty: 'No tools waiting for review.',
    button: 'View submission',
    items: queue.value.submissions.map((a) => ({
      id: a.id,
      slug: a.slug,
      name: a.name,
      status: 'pending',
      title: 'New submission',
      summary: a.tagline,
      from: a.imported ? 'Imported from Reddit' : `From ${a.username || 'deleted account'}`,
    })),
  },
  {
    key: 'claims',
    label: 'Creator claims',
    empty: 'No claim requests yet.',
    button: 'View claim',
    items: queue.value.claims.map((c) => ({
      id: c.id,
      slug: c.app_slug,
      name: c.app_name,
      status: c.status,
      title: 'Creator claim',
      summary: '',
      from: `From ${c.username}`,
    })),
  },
  {
    key: 'suggestions',
    label: 'Edits & removals',
    empty: 'No edit or removal requests yet.',
    button: 'View request',
    items: queue.value.suggestions.map((s) => ({
      id: s.id,
      slug: s.app_slug,
      name: s.app_name,
      status: s.status,
      title: suggestionLabel(s.kind),
      summary: s.changed_fields.length ? `Changes: ${s.changed_fields.join(', ')}` : '',
      from: `From ${s.submitter_name || 'a visitor'}`,
    })),
  },
]);

const activeTab = computed(() => tabs.value.find((t) => t.key === tab.value));

async function load() {
  try {
    queue.value = await api.getModeration();
  } catch (err) {
    emit('toast', err.message);
    emit('close');
  } finally {
    loading.value = false;
  }
}

function onOpenTool(e, slug) {
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
  e.preventDefault();
  emit('open-app', slug);
}

onMounted(load);
</script>

<style scoped>
.queue-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.queue-info {
  min-width: 0;
  overflow-wrap: anywhere;
}

.queue-line {
  margin-top: 3px;
  font-size: 0.82rem;
  color: var(--ink-secondary);
}

.queue-row .btn {
  flex-shrink: 0;
}
</style>
