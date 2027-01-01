<template>
  <div class="modal-backdrop" @click.self="$emit('close')">
    <div class="modal-panel medium" role="dialog" aria-modal="true">
      <div class="modal-header">
        <h2>Suggest edit for {{ app.name }}</h2>
        <button type="button" class="modal-close" aria-label="Close" @click="$emit('close')">×</button>
      </div>

      <div class="modal-body">
        <form class="form-stack" @submit.prevent="handleSubmit">
          <div v-if="error" class="alert-error">{{ error }}</div>

          <div class="form-grid-2">
            <div class="field">
              <label for="suggest-kind">Type</label>
              <select id="suggest-kind" v-model="kind" class="select">
                <option value="update">Update info</option>
                <option value="broken_link">Broken link</option>
                <option value="removal">Request removal</option>
              </select>
            </div>
            <div class="field">
              <label for="suggest-email">Email (optional)</label>
              <input id="suggest-email" v-model="contactEmail" type="email" class="input" maxlength="120" />
            </div>
          </div>

          <template v-if="kind === 'update'">
            <div class="field-hint" style="margin-top: -4px">
              Edit any fields that need updating. Only the fields you change will be sent to the moderation queue.
            </div>

            <div class="form-grid-2">
              <div class="field">
                <label for="suggest-name">Name</label>
                <input id="suggest-name" v-model="form.name" class="input" maxlength="80" />
              </div>

              <div class="field">
                <label for="suggest-url">Official URL</label>
                <input
                  id="suggest-url"
                  v-model="form.url"
                  type="url"
                  class="input"
                  placeholder="https://..."
                  @input="urlBlocked = ''"
                  @change="checkUrl(form.url)"
                />
                <div v-if="urlBlocked" class="alert-error" role="alert">{{ urlBlocked }}</div>
              </div>
            </div>

            <div class="field">
              <label for="suggest-tagline">One-line summary ({{ form.tagline.length }}/140)</label>
              <input id="suggest-tagline" v-model="form.tagline" class="input" maxlength="140" />
            </div>

            <div class="field">
              <label for="suggest-desc">Description</label>
              <textarea id="suggest-desc" v-model="form.description" class="textarea"></textarea>
            </div>

            <div class="field">
              <label>Categories (up to {{ MAX_CATEGORIES }})</label>
              <div class="chip-selector">
                <button
                  v-for="cat in categories"
                  :key="cat.slug"
                  type="button"
                  class="chip-option"
                  :class="{ selected: form.category_slugs.includes(cat.slug) }"
                  :disabled="form.category_slugs.length >= MAX_CATEGORIES && !form.category_slugs.includes(cat.slug)"
                  @click="toggleItem(form.category_slugs, cat.slug)"
                >
                  {{ cat.name }}
                </button>
              </div>
            </div>

            <div class="field">
              <label>Supported systems</label>
              <div class="chip-selector">
                <button
                  v-for="sys in systemChoices"
                  :key="sys"
                  type="button"
                  class="chip-option"
                  :class="{ selected: form.systems.includes(sys) }"
                  @click="toggleItem(form.systems, sys)"
                >
                  {{ sys }}
                </button>
              </div>
            </div>

            <div class="form-grid-2">
              <div class="field">
                <label for="suggest-pricing">Pricing</label>
                <select id="suggest-pricing" v-model="form.pricing_model" class="select">
                  <option v-for="model in PRICING_MODELS" :key="model" :value="model">{{ model }}</option>
                </select>
              </div>

              <div class="field">
                <label for="suggest-maker">Maker</label>
                <select id="suggest-maker" v-model="form.maker_type" class="select">
                  <option v-for="m in MAKER_TYPES" :key="m.value" :value="m.value">{{ m.label }}</option>
                </select>
              </div>
            </div>

            <div class="form-grid-2">
              <div class="field">
                <label for="suggest-stage">Project stage</label>
                <select id="suggest-stage" v-model="form.project_stage" class="select">
                  <option value="">{{ UNDETERMINED_LABEL }}</option>
                  <option v-for="stage in PROJECT_STAGES" :key="stage.value" :value="stage.value">
                    {{ stage.label }} — {{ stage.hint }}
                  </option>
                </select>
              </div>

              <div class="field">
                <label for="suggest-ai-used">Created with AI</label>
                <select id="suggest-ai-used" v-model="form.ai_used" class="select">
                  <option value="">{{ UNDETERMINED_LABEL }}</option>
                  <option v-for="opt in AI_USAGE_OPTIONS" :key="opt.value" :value="opt.value">
                    {{ opt.label }}
                  </option>
                </select>
              </div>
            </div>

            <div class="field">
              <label for="suggest-price-note">Pricing details</label>
              <input id="suggest-price-note" v-model="form.price_note" class="input" maxlength="80" placeholder="e.g. Free core; $5/mo Pro" />
            </div>

            <div class="checkbox-row">
              <label class="checkbox-label">
                <input v-model="form.open_source" type="checkbox" />
                <span>Open source</span>
              </label>
            </div>

            <div class="field">
              <label>Platforms</label>
              <div class="chip-selector">
                <button
                  v-for="plat in platformChoices"
                  :key="plat"
                  type="button"
                  class="chip-option"
                  :class="{ selected: form.platforms.includes(plat) }"
                  @click="toggleItem(form.platforms, plat)"
                >
                  {{ plat }}
                </button>
              </div>
            </div>

            <div class="field">
              <label>Main features (2 to 8 items)</label>
              <div class="form-stack" style="gap: 6px">
                <div v-for="(_feat, idx) in form.features" :key="idx" style="display: flex; gap: 6px">
                  <input v-model="form.features[idx]" class="input" :placeholder="`Feature #${idx + 1}`" />
                  <button
                    v-if="form.features.length > 2"
                    type="button"
                    class="btn btn-sm"
                    @click="form.features.splice(idx, 1)"
                  >
                    ×
                  </button>
                </div>
              </div>
              <button
                v-if="form.features.length < 8"
                type="button"
                class="btn btn-sm"
                style="margin-top: 6px"
                @click="form.features.push('')"
              >
                + Add feature
              </button>
            </div>

            <div class="field">
              <label for="suggest-note">
                Note {{ changedLabels.length ? '(optional)' : '*' }}
              </label>
              <textarea
                id="suggest-note"
                v-model="message"
                class="textarea"
                style="min-height: 56px"
                maxlength="800"
                :placeholder="changedLabels.length ? 'Optional source or reason for the changes' : 'Describe what needs to be updated'"
              ></textarea>
            </div>
          </template>

          <template v-else-if="kind === 'broken_link'">
            <div class="field">
              <label for="suggest-new-url">Working URL (optional)</label>
              <input
                id="suggest-new-url"
                v-model="brokenLinkUrl"
                type="url"
                class="input"
                placeholder="https://... (leave blank if the site is gone)"
                @input="urlBlocked = ''"
                @change="checkUrl(brokenLinkUrl)"
              />
              <div v-if="urlBlocked" class="alert-error" role="alert">{{ urlBlocked }}</div>
            </div>

            <div class="field">
              <label for="suggest-broken-note">
                Details {{ hasBrokenLinkUrlChange ? '(optional)' : '*' }}
              </label>
              <textarea
                id="suggest-broken-note"
                v-model="message"
                class="textarea"
                style="min-height: 64px"
                maxlength="800"
                placeholder="What happened when you opened the link?"
              ></textarea>
            </div>
          </template>

          <template v-else>
            <div class="field">
              <label for="suggest-removal-note">Details *</label>
              <textarea
                id="suggest-removal-note"
                v-model="message"
                class="textarea"
                style="min-height: 64px"
                maxlength="800"
                placeholder="Reason for requesting removal (e.g. creator opt-out or discontinued tool)"
              ></textarea>
            </div>
          </template>

          <div style="display: flex; justify-content: flex-end; align-items: center; gap: 8px; padding-top: 8px; border-top: 1px solid var(--border)">
            <span v-if="kind === 'update'" class="field-hint" style="margin-right: auto">
              <template v-if="changedLabels.length">Changed: {{ changedLabels.join(', ') }}</template>
              <template v-else>No fields changed yet.</template>
            </span>
            <button type="button" class="btn" @click="$emit('close')">Cancel</button>
            <button type="submit" class="btn btn-primary" :disabled="busy">
              {{ busy ? 'Sending...' : 'Send suggestion' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { reactive, ref, computed } from 'vue';
import { api } from '../api.js';
import { PROJECT_STAGES, UNDETERMINED_LABEL } from '../projectStages.js';
import { PRICING_MODELS, PLATFORMS, ALL_SYSTEMS, MAKER_TYPES, AI_USAGE_OPTIONS } from '../toolOptions.js';

const props = defineProps({
  app: { type: Object, required: true },
  categories: { type: Array, default: () => [] },
  user: { type: Object, default: null },
});

const emit = defineEmits(['close', 'submitted', 'toast']);

const MAX_CATEGORIES = 3;

const kind = ref('update');
const contactEmail = ref(props.user?.email || '');
const message = ref('');
const brokenLinkUrl = ref('');
const busy = ref(false);
const error = ref('');
const urlBlocked = ref('');

const initial = {
  name: String(props.app.name || ''),
  url: String(props.app.url || ''),
  tagline: String(props.app.tagline || ''),
  description: String(props.app.description || ''),
  category_slugs: (props.app.categories || []).map((c) => c.slug),
  systems: props.app.systems?.length ? [...props.app.systems] : ['System-Agnostic'],
  pricing_model: PRICING_MODELS.includes(props.app.pricing_model) ? props.app.pricing_model : 'Freemium',
  price_note: String(props.app.price_note || ''),
  open_source: Boolean(props.app.open_source),
  maker_type: props.app.maker_type === 'Open Source' ? 'Community' : props.app.maker_type || 'Indie',
  project_stage: String(props.app.project_stage || ''),
  ai_used: String(props.app.ai_used || ''),
  platforms: props.app.platforms?.length ? [...props.app.platforms] : ['Web'],
  features: props.app.features?.length ? [...props.app.features] : ['', ''],
};

const form = reactive({
  name: initial.name,
  url: initial.url,
  tagline: initial.tagline,
  description: initial.description,
  category_slugs: [...initial.category_slugs],
  systems: [...initial.systems],
  pricing_model: initial.pricing_model,
  price_note: initial.price_note,
  open_source: initial.open_source,
  maker_type: initial.maker_type,
  project_stage: initial.project_stage,
  ai_used: initial.ai_used,
  platforms: [...initial.platforms],
  features: [...initial.features],
});

const systemChoices = computed(() => [
  ...ALL_SYSTEMS,
  ...initial.systems.filter((s) => !ALL_SYSTEMS.includes(s)),
]);

const platformChoices = computed(() => [
  ...PLATFORMS,
  ...initial.platforms.filter((p) => !PLATFORMS.includes(p)),
]);

const FIELD_META = [
  ['name', 'Name'],
  ['url', 'URL'],
  ['tagline', 'Summary'],
  ['description', 'Description'],
  ['category_slugs', 'Categories'],
  ['systems', 'Systems'],
  ['pricing_model', 'Pricing'],
  ['price_note', 'Pricing details'],
  ['open_source', 'Open source'],
  ['maker_type', 'Maker'],
  ['project_stage', 'Stage'],
  ['ai_used', 'AI'],
  ['platforms', 'Platforms'],
  ['features', 'Features'],
];

function setEqual(a, b) {
  const listA = [...new Set(a.map((v) => String(v || '').trim()).filter(Boolean))];
  const listB = [...new Set(b.map((v) => String(v || '').trim()).filter(Boolean))];
  if (listA.length !== listB.length) return false;
  const setB = new Set(listB);
  return listA.every((v) => setB.has(v));
}

function arrayEqual(a, b) {
  const listA = a.map((v) => String(v || '').trim()).filter(Boolean);
  const listB = b.map((v) => String(v || '').trim()).filter(Boolean);
  return listA.length === listB.length && listA.every((v, i) => v === listB[i]);
}

function fieldChanged(key) {
  if (key === 'open_source') return Boolean(form.open_source) !== Boolean(initial.open_source);
  if (key === 'category_slugs' || key === 'systems' || key === 'platforms') {
    return !setEqual(form[key], initial[key]);
  }
  if (key === 'features') return !arrayEqual(form.features, initial.features);
  return String(form[key] ?? '').trim() !== String(initial[key] ?? '').trim();
}

const proposedChanges = computed(() => {
  const out = {};
  for (const [key] of FIELD_META) {
    if (!fieldChanged(key)) continue;
    if (key === 'features') {
      out.features = form.features.map((f) => f.trim()).filter(Boolean);
    } else if (Array.isArray(form[key])) {
      out[key] = [...form[key]];
    } else if (typeof form[key] === 'string') {
      out[key] = form[key].trim();
    } else {
      out[key] = form[key];
    }
  }
  return out;
});

const changedLabels = computed(() =>
  FIELD_META.filter(([key]) => Object.prototype.hasOwnProperty.call(proposedChanges.value, key)).map(([, label]) => label)
);

const hasBrokenLinkUrlChange = computed(() => {
  const clean = brokenLinkUrl.value.trim();
  return Boolean(clean) && clean !== initial.url.trim();
});

function toggleItem(arr, val) {
  const idx = arr.indexOf(val);
  if (idx >= 0) arr.splice(idx, 1);
  else arr.push(val);
}

async function checkUrl(value) {
  const url = String(value || '').trim();
  if (!url) {
    urlBlocked.value = '';
    return;
  }
  const { blocked } = await api.checkUrl(url).catch(() => ({}));
  const current = kind.value === 'broken_link' ? brokenLinkUrl.value.trim() : form.url.trim();
  if (url === current) urlBlocked.value = blocked || '';
}

async function handleSubmit() {
  error.value = '';
  if (urlBlocked.value) {
    error.value = urlBlocked.value;
    return;
  }

  let payloadChanges = null;
  if (kind.value === 'update') {
    const changes = proposedChanges.value;
    if ('category_slugs' in changes && (changes.category_slugs.length < 1 || changes.category_slugs.length > MAX_CATEGORIES)) {
      error.value = `Select 1 to ${MAX_CATEGORIES} categories.`;
      return;
    }
    if ('systems' in changes && changes.systems.length < 1) {
      error.value = 'Select at least one supported system.';
      return;
    }
    if ('platforms' in changes && changes.platforms.length < 1) {
      error.value = 'Select at least one platform.';
      return;
    }
    if ('features' in changes && changes.features.length < 2) {
      error.value = 'List at least two main features.';
      return;
    }
    if (Object.keys(changes).length === 0 && message.value.trim().length < 8) {
      error.value = 'Change at least one field or write a note (at least 8 characters).';
      return;
    }
    if (Object.keys(changes).length > 0) {
      payloadChanges = changes;
    }
  } else if (kind.value === 'broken_link') {
    if (hasBrokenLinkUrlChange.value) {
      payloadChanges = { url: brokenLinkUrl.value.trim() };
    } else if (message.value.trim().length < 8) {
      error.value = 'Enter a working URL or describe the broken link (at least 8 characters).';
      return;
    }
  } else if (message.value.trim().length < 8) {
    error.value = 'Please include a short description (at least 8 characters).';
    return;
  }

  busy.value = true;
  try {
    const res = await api.submitSuggestion(props.app.id, {
      kind: kind.value,
      contact_email: contactEmail.value,
      message: message.value,
      proposed_changes: payloadChanges,
    });
    emit('toast', res.message);
    emit('submitted');
    emit('close');
  } catch (err) {
    error.value = err.message;
  } finally {
    busy.value = false;
  }
}
</script>
