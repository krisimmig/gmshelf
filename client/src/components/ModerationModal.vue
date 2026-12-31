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
            type="button"
            class="filter-tag"
            :class="{ active: tab === 'submissions' }"
            @click="tab = 'submissions'"
          >
            New tools ({{ submissions.length }} waiting)
          </button>
          <button
            type="button"
            class="filter-tag"
            :class="{ active: tab === 'claims' }"
            @click="tab = 'claims'"
          >
            Creator claims ({{ pendingClaimsCount }} pending)
          </button>
          <button
            type="button"
            class="filter-tag"
            :class="{ active: tab === 'suggestions' }"
            @click="tab = 'suggestions'"
          >
            Edits &amp; removals ({{ openSuggestionsCount }} open)
          </button>
        </div>

        <div v-if="loading" style="padding: 24px; text-align: center; color: var(--ink-muted)">
          Loading...
        </div>

        <div v-else-if="tab === 'submissions'" class="form-stack">
          <div v-if="submissions.length === 0" class="alert-info">No tools waiting for review.</div>
          <div v-for="a in submissions" :key="a.id" class="box">
            <div style="display: flex; justify-content: space-between; align-items: baseline; gap: 8px; margin-bottom: 6px">
              <strong>{{ a.name }}</strong>
              <button type="button" class="text-link" @click="$emit('open-app', a.slug)">Open listing</button>
            </div>
            <div class="mod-line" style="overflow-wrap: anywhere">
              URL: <a :href="a.url" target="_blank" rel="noopener noreferrer">{{ a.url }}</a>
            </div>
            <div v-if="a.source_url" class="mod-line" style="overflow-wrap: anywhere">
              Imported from: <a :href="a.source_url" target="_blank" rel="noopener noreferrer">{{ a.source_url }}</a>
            </div>
            <div v-else class="mod-line">
              Account: <strong>{{ a.username || 'deleted account' }}</strong><span v-if="a.email"> ({{ a.email }})</span>
            </div>
            <div v-if="a.category_names" class="mod-line">Categories: {{ a.category_names }}</div>
            <p style="margin: 6px 0 0; font-size: 0.85rem">{{ a.tagline }}</p>
            <p style="margin: 4px 0 0; font-size: 0.85rem; color: var(--ink-secondary)">{{ a.description }}</p>
            <div v-if="a.same_name.length" class="alert-info" style="margin-top: 8px">
              Same name already listed:
              <template v-for="(d, i) in a.same_name" :key="d.slug">
                <span v-if="i">, </span>
                <button type="button" class="text-link" @click="$emit('open-app', d.slug)">{{ d.name }}</button>
                <span v-if="d.review_status === 'pending'"> (waiting for review)</span>
                ({{ d.url }})
              </template>
            </div>
            <div style="display: flex; gap: 8px; flex-wrap: wrap; align-items: center; margin-top: 10px">
              <button type="button" class="btn btn-primary btn-sm" :disabled="busy" @click="approveSubmission(a)">
                Publish
              </button>
              <input
                v-model="rejectReasons[a.id]"
                class="input"
                style="flex: 1; min-width: 160px"
                maxlength="300"
                placeholder="Reason for rejecting (shown to the submitter)"
              />
              <button type="button" class="btn btn-danger btn-sm" :disabled="busy" @click="rejectSubmission(a)">
                Reject
              </button>
            </div>
          </div>
        </div>

        <div v-else-if="tab === 'claims'" class="form-stack">
          <div v-if="claims.length === 0" class="alert-info">No claim requests yet.</div>
          <div v-for="c in claims" :key="c.id" class="box">
            <div style="display: flex; justify-content: space-between; align-items: baseline; gap: 8px; margin-bottom: 6px">
              <div>
                <strong>{{ c.app_name }}</strong>
                <span style="margin-left: 6px; font-size: 0.78rem; color: var(--ink-muted)">[{{ c.status }}]</span>
              </div>
              <button type="button" class="text-link" @click="$emit('open-app', c.app_slug)">Open listing</button>
            </div>
            <div class="mod-line">
              Official URL: <a :href="c.app_url" target="_blank" rel="noopener noreferrer">{{ c.app_url }}</a>
            </div>
            <div class="mod-line">
              Account: <strong>{{ c.username }}</strong> ({{ c.email }})
            </div>
            <div v-if="c.proof_url" class="mod-line">
              Requested official contact: <strong>{{ c.proof_url }}</strong>
            </div>
            <p v-if="c.note" style="margin: 6px 0 0; font-size: 0.85rem">{{ c.note }}</p>
            <div v-if="generatedLinks[c.id]" style="margin-top: 8px">
              <code style="word-break: break-all">{{ generatedLinks[c.id] }}</code>
            </div>
            <div v-if="c.status === 'pending'" style="display: flex; gap: 8px; flex-wrap: wrap; margin-top: 10px">
              <button type="button" class="btn btn-primary btn-sm" @click="generateLink(c)">
                Copy 1-click claim link
              </button>
              <button type="button" class="btn btn-sm" @click="approve(c)">
                Approve directly
              </button>
              <button type="button" class="btn btn-danger btn-sm" @click="reject(c)">
                Reject
              </button>
            </div>
          </div>
        </div>

        <div v-else class="form-stack">
          <div v-if="suggestions.length === 0" class="alert-info">No edit or removal requests yet.</div>
          <div v-for="s in suggestions" :key="s.id" class="box">
            <div style="display: flex; justify-content: space-between; align-items: baseline; gap: 8px; margin-bottom: 6px">
              <div>
                <strong>{{ s.app_name }}</strong>
                <span style="margin-left: 6px; font-size: 0.78rem; color: var(--ink-muted)">
                  [{{ s.kind }} · {{ s.status }}]
                </span>
              </div>
              <button type="button" class="text-link" @click="$emit('open-app', s.app_slug)">Open listing</button>
            </div>
            <div v-if="s.submitter_name || s.contact_email" class="mod-line">
              From: {{ s.submitter_name || 'Visitor' }} <span v-if="s.contact_email">({{ s.contact_email }})</span>
            </div>
            <p style="margin: 6px 0 0; font-size: 0.85rem">{{ s.message }}</p>
            <div v-if="s.status === 'open'" style="margin-top: 8px">
              <button type="button" class="btn btn-sm" @click="resolve(s)">Mark resolved</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { api } from '../api.js';

const emit = defineEmits(['close', 'changed', 'open-app', 'toast']);

const tab = ref('submissions');
const loading = ref(true);
const busy = ref(false);
const submissions = ref([]);
const rejectReasons = ref({});
const claims = ref([]);
const suggestions = ref([]);
const generatedLinks = ref({});

const pendingClaimsCount = computed(() => claims.value.filter((c) => c.status === 'pending').length);
const openSuggestionsCount = computed(() => suggestions.value.filter((s) => s.status === 'open').length);

async function load() {
  loading.value = true;
  try {
    const data = await api.getModeration();
    submissions.value = data.submissions || [];
    claims.value = data.claims || [];
    suggestions.value = data.suggestions || [];
  } catch (err) {
    emit('toast', err.message);
    emit('close');
  } finally {
    loading.value = false;
  }
}

async function generateLink(c) {
  try {
    const res = await api.createClaimInvite(c.app_id);
    const fullUrl = `${window.location.origin}${res.path}`;
    generatedLinks.value = { ...generatedLinks.value, [c.id]: fullUrl };
    try {
      await navigator.clipboard.writeText(fullUrl);
      emit('toast', `Copied 1-click claim link for ${c.app_name}.`);
    } catch {
      emit('toast', `Generated link for ${c.app_name}.`);
    }
  } catch (err) {
    emit('toast', err.message);
  }
}

async function approveSubmission(a) {
  busy.value = true;
  try {
    await api.approveSubmission(a.id);
    emit('toast', `Published ${a.name}.`);
    await load();
    emit('changed');
  } catch (err) {
    emit('toast', err.message);
  } finally {
    busy.value = false;
  }
}

async function rejectSubmission(a) {
  busy.value = true;
  try {
    await api.rejectSubmission(a.id, rejectReasons.value[a.id] || '');
    emit('toast', `Rejected ${a.name}.`);
    await load();
    emit('changed');
  } catch (err) {
    emit('toast', err.message);
  } finally {
    busy.value = false;
  }
}

async function approve(c) {
  await api.approveClaim(c.id);
  emit('toast', `Approved ${c.username} for ${c.app_name}.`);
  await load();
  emit('changed');
}

async function reject(c) {
  await api.rejectClaim(c.id);
  emit('toast', `Rejected claim.`);
  await load();
  emit('changed');
}

async function resolve(s) {
  await api.resolveSuggestion(s.id);
  emit('toast', 'Marked resolved.');
  await load();
  emit('changed');
}

onMounted(load);
</script>

<style scoped>
.mod-line {
  font-size: 0.82rem;
  color: var(--ink-secondary);
  margin-bottom: 3px;
}
</style>
