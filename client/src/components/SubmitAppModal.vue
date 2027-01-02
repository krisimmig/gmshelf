<template>
  <div class="modal-backdrop" @click.self="$emit('close')">
    <div class="modal-panel medium" role="dialog" aria-modal="true">
      <div class="modal-header">
        <h2>{{ isEditing ? `Edit ${editApp.name}` : 'Submit a TTRPG tool' }}</h2>
        <button type="button" class="modal-close" aria-label="Close" @click="$emit('close')">×</button>
      </div>

      <div class="modal-body">
        <div v-if="!user" class="alert-info">
          Sign in or create an account to submit a tool.
          <div style="margin-top: 10px; display: flex; gap: 8px">
            <button type="button" class="btn btn-primary btn-sm" @click="$emit('open-auth', 'register')">Create account</button>
            <button type="button" class="btn btn-sm" @click="$emit('open-auth', 'login')">Sign in</button>
          </div>
        </div>

        <form v-else class="form-stack" @submit.prevent="handleSubmit">
          <div v-if="error" ref="errorBox" class="alert-error" role="alert">{{ error }}</div>

          <div class="form-grid-2">
            <div class="field">
              <label for="app-name">Name *</label>
              <input id="app-name" v-model="form.name" class="input" maxlength="80" required />
            </div>

            <div class="field">
              <label for="app-url">Official URL *</label>
              <input id="app-url" v-model="form.url" type="url" class="input" required placeholder="https://..." @input="urlBlocked = ''" @change="checkUrl" />
              <div v-if="urlBlocked" class="alert-error" role="alert">{{ urlBlocked }}</div>
            </div>
          </div>

          <div class="field">
            <label for="app-tagline">One-line summary * ({{ form.tagline.length }}/140)</label>
            <input id="app-tagline" v-model="form.tagline" class="input" maxlength="140" required />
          </div>

          <div class="field">
            <label for="app-desc">Description *</label>
            <textarea id="app-desc" v-model="form.description" class="textarea" required></textarea>
          </div>

          <div class="field">
            <label>Categories * (up to {{ MAX_CATEGORIES }})</label>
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
            <div class="field-hint">What people would pick this tool for, not every feature it has.</div>
          </div>

          <div class="field">
            <label>Supported systems *</label>
            <div class="chip-selector">
              <button
                v-for="sys in ALL_SYSTEMS"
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
              <label for="app-pricing">Pricing *</label>
              <select id="app-pricing" v-model="form.pricing_model" class="select">
                <option v-for="model in PRICING_MODELS" :key="model" :value="model">{{ model }}</option>
              </select>
            </div>

            <div class="field">
              <label for="app-maker">Maker *</label>
              <select id="app-maker" v-model="form.maker_type" class="select">
                <option v-for="m in MAKER_TYPES" :key="m.value" :value="m.value">{{ m.label }}</option>
              </select>
            </div>
          </div>

          <div class="form-grid-2">
            <div class="field">
              <label for="app-stage">Project stage{{ isEditing ? '' : ' *' }}</label>
              <select id="app-stage" v-model="form.project_stage" class="select" :required="!isEditing">
                <option value="" :disabled="!isEditing">{{ isEditing ? UNDETERMINED_LABEL : 'Choose…' }}</option>
                <option v-for="stage in PROJECT_STAGES" :key="stage.value" :value="stage.value">
                  {{ stage.label }} — {{ stage.hint }}
                </option>
              </select>
              <div class="field-hint">How far along the tool is, so visitors know what to expect.</div>
            </div>

            <div class="field">
              <label for="app-ai-used">Created with AI{{ isEditing ? '' : ' *' }}</label>
              <select id="app-ai-used" v-model="form.ai_used" class="select" :required="!isEditing">
                <option value="" :disabled="!isEditing">{{ isEditing ? UNDETERMINED_LABEL : 'Choose…' }}</option>
                <option v-for="opt in AI_USAGE_OPTIONS" :key="opt.value" :value="opt.value">
                  {{ opt.label }}
                </option>
              </select>
              <div class="field-hint">Whether AI was used to build or create this tool.</div>
            </div>
          </div>

          <div class="field">
            <label for="app-price-note">Pricing details (optional)</label>
            <input id="app-price-note" v-model="form.price_note" class="input" maxlength="80" placeholder="e.g. Free core; $5/mo Pro" />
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
                v-for="plat in PLATFORMS"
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
            <label>Main features * (2 to 8 items)</label>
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
            <label>{{ needsScreenshot ? `Screenshots * (1 to ${MAX_SHOTS})` : `Screenshots (up to ${MAX_SHOTS})` }}</label>
            <div style="display: flex; gap: 8px; flex-wrap: wrap; align-items: center; margin-bottom: 8px">
              <label class="btn btn-sm" style="margin: 0; cursor: pointer">
                <span>{{ uploading ? 'Uploading...' : 'Upload file(s)' }}</span>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  style="display: none"
                  :disabled="uploading"
                  @change="handleFileUpload"
                />
              </label>

              <div style="display: flex; gap: 6px; flex: 1; min-width: 220px">
                <input
                  v-model="screenshotUrlInput"
                  type="url"
                  class="input"
                  placeholder="Or paste image URL (https://...)"
                />
                <button type="button" class="btn btn-sm" @click="addScreenshotUrl">Add</button>
              </div>
            </div>

            <div v-if="form.screenshots.length" class="shot-preview-grid">
              <div v-for="(shot, i) in form.screenshots" :key="shot.url + i" class="shot-preview">
                <div class="shot-preview-item" :class="{ 'is-cover': i === 0 }">
                  <img :src="shot.url" alt="Screenshot preview" />
                  <button type="button" class="shot-remove" aria-label="Remove screenshot" @click="form.screenshots.splice(i, 1)">×</button>
                </div>
                <label v-if="form.screenshots.length > 1" class="shot-cover">
                  <input type="radio" name="cover-shot" :checked="i === 0" @change="setCover(i)" />
                  Cover image
                </label>
              </div>
            </div>
            <div v-if="form.screenshots.length > 1" class="field-hint">
              The cover image comes first and is shown on the overview card.
            </div>
          </div>

          <div v-if="isVerifiedOwner" class="field">
            <label>Badge for your site</label>
            <div class="box">
              <OwnerBadge :app="editApp" @toast="$emit('toast', $event)" />
            </div>
          </div>

          <div style="display: flex; justify-content: flex-end; align-items: center; gap: 8px; padding-top: 8px; border-top: 1px solid var(--border)">
            <span v-if="needsReview" class="field-hint" style="margin-right: auto">
              A moderator checks new tools before they appear in the directory.
            </span>
            <button type="button" class="btn" @click="$emit('close')">Cancel</button>
            <button type="submit" class="btn btn-primary" :disabled="submitting || uploading">
              {{ submitting ? 'Saving...' : submitLabel }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { reactive, ref, computed, nextTick } from 'vue';
import { api } from '../api.js';
import OwnerBadge from './OwnerBadge.vue';
import { PROJECT_STAGES, UNDETERMINED_LABEL } from '../projectStages.js';
import { PRICING_MODELS, PLATFORMS, ALL_SYSTEMS, MAKER_TYPES, AI_USAGE_OPTIONS } from '../toolOptions.js';

const props = defineProps({
  categories: { type: Array, default: () => [] },
  user: { type: Object, default: null },
  editApp: { type: Object, default: null },
});

const emit = defineEmits(['close', 'submitted', 'saved', 'open-auth', 'toast']);

const isEditing = computed(() => Boolean(props.editApp));
const isVerifiedOwner = computed(
  () =>
    isEditing.value &&
    Boolean(props.user) &&
    props.editApp.claim_status === 'verified' &&
    props.editApp.owner_user_id === props.user.id
);
// New submissions from non-admins, and edits that resubmit a rejected listing, go to the Queue.
const needsReview = computed(
  () =>
    props.user?.role !== 'admin' &&
    (!isEditing.value || props.editApp.review_status === 'rejected')
);
// Same rule as the server: required until a tool is published. Older and imported listings may
// not have a screenshot, so they can still be edited without one.
const needsScreenshot = computed(
  () =>
    !isEditing.value ||
    (props.user?.role !== 'admin' && props.editApp.review_status !== 'published')
);
const submitLabel = computed(() => {
  if (needsReview.value) return isEditing.value ? 'Resubmit for review' : 'Submit for review';
  return isEditing.value ? 'Save changes' : 'Publish';
});
const MAX_SHOTS = 4;
const MAX_CATEGORIES = 3;

const form = reactive({
  name: props.editApp?.name || '',
  url: props.editApp?.url || '',
  tagline: props.editApp?.tagline || '',
  description: props.editApp?.description || '',
  pricing_model: PRICING_MODELS.includes(props.editApp?.pricing_model) ? props.editApp.pricing_model : 'Freemium',
  open_source: Boolean(props.editApp?.open_source),
  price_note: props.editApp?.price_note || '',
  maker_type: props.editApp?.maker_type === 'Open Source' ? 'Community' : props.editApp?.maker_type || 'Indie',
  project_stage: props.editApp?.project_stage || '',
  ai_used: props.editApp?.ai_used || '',
  category_slugs: props.editApp?.categories ? props.editApp.categories.map((c) => c.slug) : [],
  systems: props.editApp?.systems?.length ? [...props.editApp.systems] : ['System-Agnostic'],
  platforms: props.editApp?.platforms?.length ? [...props.editApp.platforms] : ['Web'],
  features: props.editApp?.features?.length ? [...props.editApp.features] : ['', '', ''],
  screenshots: props.editApp?.screenshots
    ? coverFirst(props.editApp.screenshots).map((s) => ({ url: s.url, caption: s.caption || '' }))
    : [],
});

// The first screenshot in the form is the cover; choosing another one moves it to the front.
function coverFirst(shots) {
  const cover = shots.find((s) => s.is_cover);
  return cover ? [cover, ...shots.filter((s) => s !== cover)] : [...shots];
}

function setCover(idx) {
  const [shot] = form.screenshots.splice(idx, 1);
  form.screenshots.unshift(shot);
}

const screenshotUrlInput = ref('');
const uploading = ref(false);
const submitting = ref(false);
const error = ref('');
const errorBox = ref(null);
const urlBlocked = ref('');

// Tells people right away that a tool can't be listed; the server checks again on submit.
async function checkUrl() {
  const url = form.url;
  const { blocked } = await api.checkUrl(url).catch(() => ({}));
  if (url === form.url) urlBlocked.value = blocked || '';
}

function toggleItem(arr, val) {
  const idx = arr.indexOf(val);
  if (idx >= 0) arr.splice(idx, 1);
  else arr.push(val);
}

async function handleFileUpload(e) {
  const picked = Array.from(e.target.files || []);
  if (!picked.length) return;
  const room = MAX_SHOTS - form.screenshots.length;
  if (room <= 0) {
    error.value = `A listing can have at most ${MAX_SHOTS} screenshots. Remove one first.`;
    e.target.value = '';
    return;
  }
  // Only upload what fits, so extra files are neither rejected by the server nor left unused on disk.
  const files = picked.slice(0, room);
  uploading.value = true;
  error.value = '';
  try {
    const { files: uploaded } = await api.uploadScreenshots(files);
    for (const f of uploaded) {
      form.screenshots.push({ url: f.url, caption: `${form.name || 'App'} screenshot` });
    }
    if (picked.length > files.length) {
      error.value = `A listing can have at most ${MAX_SHOTS} screenshots, so only the first ${files.length} of ${picked.length} files were added.`;
    }
  } catch (err) {
    error.value = err.message;
  } finally {
    uploading.value = false;
    e.target.value = '';
  }
}

function addScreenshotUrl() {
  const url = screenshotUrlInput.value.trim();
  if (!url) return;
  if (!/^https?:\/\/.+/i.test(url)) {
    error.value = 'URL must start with http:// or https://';
    return;
  }
  if (form.screenshots.length >= MAX_SHOTS) {
    error.value = `A listing can have at most ${MAX_SHOTS} screenshots. Remove one first.`;
    return;
  }
  error.value = '';
  form.screenshots.push({ url, caption: `${form.name || 'App'} screenshot` });
  screenshotUrlInput.value = '';
}

async function handleSubmit() {
  await submitForm();
  // The message is at the top of the form, out of sight from the submit button.
  if (error.value) {
    await nextTick();
    errorBox.value?.scrollIntoView({ block: 'center' });
  }
}

async function submitForm() {
  error.value = '';
  if (urlBlocked.value) {
    error.value = urlBlocked.value;
    return;
  }
  const cleanedFeatures = form.features.map((f) => f.trim()).filter(Boolean);
  if (form.category_slugs.length === 0) {
    error.value = 'Select at least one category.';
    return;
  }
  if (form.category_slugs.length > MAX_CATEGORIES) {
    error.value = `Select at most ${MAX_CATEGORIES} categories.`;
    return;
  }
  if (cleanedFeatures.length < 2) {
    error.value = 'List at least two main features.';
    return;
  }
  if (!isEditing.value && !form.project_stage) {
    error.value = 'Choose the project stage.';
    return;
  }
  if (!isEditing.value && !form.ai_used) {
    error.value = 'Indicate whether AI was used to create this tool.';
    return;
  }
  // Includes a pasted image link that wasn't confirmed with "Add".
  addScreenshotUrl();
  if (error.value) return;
  if (needsScreenshot.value && form.screenshots.length === 0) {
    error.value = 'Add at least one screenshot.';
    return;
  }

  const payload = {
    ...form,
    features: cleanedFeatures,
    screenshots: form.screenshots.map((shot, i) => ({ ...shot, is_cover: i === 0 })),
  };

  submitting.value = true;
  try {
    if (isEditing.value) {
      const { app } = await api.updateApp(props.editApp.id, payload);
      emit('saved', app);
      emit('toast', app.review_status === 'pending' && needsReview.value
        ? `Resubmitted ${app.name} for review.`
        : `Updated ${app.name}.`);
    } else {
      const { app } = await api.submitApp(payload);
      emit('submitted', app);
      emit('toast', app.review_status === 'pending'
        ? `Submitted ${app.name} for review.`
        : `Published ${app.name}.`);
    }
    emit('close');
  } catch (err) {
    error.value = err.message;
  } finally {
    submitting.value = false;
  }
}
</script>

<style scoped>
.shot-preview-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(130px, 1fr));
  gap: 8px;
}

.shot-preview {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
}

.shot-preview-item {
  position: relative;
  aspect-ratio: 16 / 9;
  overflow: hidden;
  border: 1px solid var(--border);
  background: var(--media-bg);
}

.shot-preview-item img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.shot-preview-item.is-cover {
  border-color: var(--accent);
}

.shot-cover {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  margin: 0;
  font-size: 0.78rem;
  font-weight: 400;
  color: var(--ink-secondary);
  cursor: pointer;
}

.shot-remove {
  position: absolute;
  top: 4px;
  right: 4px;
  border: 1px solid #444;
  background: rgba(0, 0, 0, 0.75);
  color: #fff;
  padding: 0 6px;
  font-size: 0.85rem;
}
</style>
