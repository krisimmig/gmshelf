<template>
  <main class="container tool-page">
    <div class="tool-page-nav">
      <a :href="backHref" class="text-link" @click="handleBack">← All tools</a>
    </div>

    <div v-if="loading" class="empty-state">
      <p style="margin: 0">Loading...</p>
    </div>

    <div v-else-if="notFound" class="empty-state">
      <h1 style="margin: 0 0 8px; font-size: 1.25rem">Tool not found</h1>
      <p style="margin: 0 0 14px; color: var(--ink-secondary)">
        This listing doesn't exist or may have been removed.
      </p>
      <a :href="backHref" class="btn" @click="handleBack">← Back to all tools</a>
    </div>

    <article v-else-if="detail?.app" class="tool-page-article">
      <header class="tool-page-header">
        <div class="tool-page-title-row">
          <h1>{{ detail.app.name }}</h1>
          <span v-if="detail.app.claim_status === 'verified'" class="verified-text">
            ✓ Verified
          </span>
        </div>
        <p class="tool-page-tagline">{{ detail.app.tagline }}</p>
      </header>

      <div v-if="detail.app.review_status === 'pending'" class="alert-info" style="margin-bottom: 14px">
        Waiting for review. Until a moderator publishes it, only the submitter and moderators can see this page.
      </div>
      <div v-else-if="detail.app.review_status === 'rejected'" class="alert-error" style="margin-bottom: 14px">
        <div>Not published: a moderator rejected this listing.</div>
        <div v-if="detail.app.review_note">Reason: {{ detail.app.review_note }}</div>
        <div v-if="canEdit && user?.role !== 'admin'">Edit it to resubmit, or delete it.</div>
      </div>

      <div class="detail-grid">
        <!-- Left column -->
        <div>
          <template v-if="activeShot">
            <div class="gallery-main" @click="lightboxOpen = true" title="Click to enlarge">
              <img :src="activeShot.url" :alt="activeShot.caption || detail.app.name" />
            </div>

            <div v-if="galleryShots.length > 1" class="gallery-bar">
              <button
                type="button"
                class="btn gallery-arrow"
                aria-label="Previous screenshot"
                title="Previous screenshot"
                @click="prevShot"
              >
                ‹
              </button>

              <div class="gallery-thumbs">
                <button
                  v-for="(shot, idx) in galleryShots"
                  :key="shot.id || idx"
                  type="button"
                  class="gallery-thumb"
                  :class="{ active: idx === activeShotIdx }"
                  @click="activeShotIdx = idx"
                >
                  <img :src="shot.url" :alt="shot.caption || `Screenshot ${idx + 1}`" />
                </button>
              </div>

              <button
                type="button"
                class="btn gallery-arrow"
                aria-label="Next screenshot"
                title="Next screenshot"
                @click="nextShot"
              >
                ›
              </button>
            </div>
          </template>

          <div class="section-heading" :style="!activeShot ? 'margin-top: 0' : ''">About</div>
          <p style="margin: 0; color: var(--ink-secondary)">{{ detail.app.description }}</p>
          <div
            v-if="detail.app.description_source === 'website'"
            class="muted"
            style="font-size: 0.78rem; margin-top: 5px"
          >
            Description from the app's website metadata.
          </div>

          <div class="section-heading">Features</div>
          <ul class="feature-list-full">
            <li v-for="(feat, i) in detail.app.features" :key="i">{{ feat }}</li>
          </ul>
        </div>

        <!-- Right column -->
        <div style="display: flex; flex-direction: column; gap: 14px">
          <div style="display: flex; gap: 8px">
            <a
              :href="detail.app.url"
              target="_blank"
              rel="noopener noreferrer"
              class="btn btn-primary"
              style="flex: 1"
            >
              Visit site ↗
            </a>

            <button
              v-if="isPublished"
              type="button"
              class="upvote-btn"
              :class="{ upvoted: detail.app.user_upvoted }"
              style="flex-direction: row; gap: 5px; padding: 6px 12px"
              :title="detail.app.user_upvoted ? 'Remove upvote' : 'Upvote'"
              @click="handleUpvote"
            >
              <span>▲</span>
              <span>{{ detail.app.upvote_count }}</span>
            </button>
          </div>

          <!-- Simple metadata -->
          <div class="box meta-table">
            <div class="meta-row">
              <span class="meta-key">Categories</span>
              <span>{{ detail.app.categories.map((c) => c.name).join(', ') }}</span>
            </div>
            <div class="meta-row">
              <span class="meta-key">Systems</span>
              <span>{{ detail.app.systems.join(', ') }}</span>
            </div>
            <div class="meta-row">
              <span class="meta-key">Pricing</span>
              <span>
                {{ detail.app.pricing_model }}
                <span v-if="detail.app.price_note" class="muted"> ({{ detail.app.price_note }})</span>
              </span>
            </div>
            <div v-if="detail.app.open_source" class="meta-row">
              <span class="meta-key">Source</span>
              <span>Open source</span>
            </div>
            <div class="meta-row">
              <span class="meta-key">Platforms</span>
              <span>{{ detail.app.platforms.join(', ') }}</span>
            </div>
            <div class="meta-row">
              <span class="meta-key">Stage</span>
              <span v-if="stage">{{ stage.label }} <span class="muted">({{ stage.hint }})</span></span>
              <span v-else class="muted">{{ UNDETERMINED_LABEL }}</span>
            </div>
            <div class="meta-row">
              <span class="meta-key">Built with AI</span>
              <span v-if="aiUsage">{{ aiUsage.detailLabel }}</span>
              <span v-else class="muted">{{ UNDETERMINED_LABEL }}</span>
            </div>
          </div>

          <!-- Comment box (logged-in users) -->
          <div v-if="isPublished" class="box">
            <div v-if="user">
              <div style="font-weight: 600; font-size: 0.84rem; margin-bottom: 6px">
                {{ detail.app.user_comment ? 'Your comment' : 'Leave a comment' }}
              </div>
              <textarea
                v-model="myComment"
                class="textarea"
                style="min-height: 64px"
                maxlength="600"
                placeholder="Share notes from using this tool..."
              ></textarea>
              <div v-if="commentError" class="alert-error" style="margin-top: 6px">{{ commentError }}</div>
              <div style="display: flex; justify-content: space-between; margin-top: 8px">
                <button
                  type="button"
                  class="btn btn-primary btn-sm"
                  :disabled="savingComment || myComment.trim().length < 2"
                  @click="saveComment"
                >
                  {{ savingComment ? 'Saving...' : detail.app.user_comment ? 'Update' : 'Post comment' }}
                </button>
                <button
                  v-if="detail.app.user_comment"
                  type="button"
                  class="btn btn-ghost btn-sm"
                  :disabled="savingComment"
                  @click="removeComment"
                >
                  Delete
                </button>
              </div>
            </div>

            <div v-else style="font-size: 0.84rem; color: var(--ink-secondary)">
              <button type="button" class="text-link" @click="$emit('open-auth', 'login')">Sign in</button>
              to leave a comment.
            </div>
          </div>

          <!-- Comments list (only shown when present) -->
          <div v-if="detail.comments.length > 0">
            <div class="section-heading" style="margin-top: 0">Comments</div>
            <div style="display: flex; flex-direction: column; gap: 8px">
              <div v-for="comment in detail.comments" :key="comment.id" class="review-card">
                <div class="review-head">
                  <strong>{{ comment.username }}</strong>
                </div>
                <p class="review-text">{{ comment.body }}</p>

                <div v-if="comment.creator_reply" class="creator-reply">
                  <span class="verified-text">Creator:</span> {{ comment.creator_reply }}
                </div>

                <div v-if="canReplyToComments" style="margin-top: 6px">
                  <button
                    v-if="replyingId !== comment.id"
                    type="button"
                    class="text-link"
                    @click="startReply(comment)"
                  >
                    {{ comment.creator_reply ? 'Edit reply' : 'Reply' }}
                  </button>
                  <div v-else class="form-stack" style="gap: 6px; margin-top: 6px">
                    <textarea v-model="replyDraft" class="textarea" style="min-height: 48px" maxlength="600"></textarea>
                    <div style="display: flex; gap: 6px">
                      <button type="button" class="btn btn-primary btn-sm" :disabled="replyBusy" @click="saveReply(comment.id)">
                        Save
                      </button>
                      <button type="button" class="btn btn-sm" @click="replyingId = null">Cancel</button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Subtle bottom management bar -->
      <div class="detail-footer-links">
        <button v-if="canEdit" type="button" class="text-link" @click="$emit('edit-app', detail.app)">Edit listing</button>
        <button v-if="canDelete" type="button" class="text-link" style="color: var(--danger)" @click="handleDelete">Delete</button>
        <template v-if="isPublished && detail.app.claim_status !== 'verified'">
          <button
            v-if="user?.role === 'admin'"
            type="button"
            class="text-link"
            :disabled="inviteBusy"
            @click="copyAdminInviteLink"
          >
            Copy claim link
          </button>
          <button
            v-if="!detail.pending_claim"
            type="button"
            class="text-link"
            @click="openClaimPanel"
          >
            Claim this listing
          </button>
          <span v-else class="muted">Claim requested</span>
        </template>
        <button v-if="isPublished" type="button" class="text-link" @click="toggleSuggestPanel">
          Suggest edit / removal
        </button>
      </div>

      <!-- Admin generated link box -->
      <div v-if="generatedInviteUrl" class="box" style="margin-top: 12px">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px">
          <strong>1-click claim link (single-use, 14 days)</strong>
          <button type="button" class="btn btn-ghost btn-sm" @click="generatedInviteUrl = ''">×</button>
        </div>
        <div style="display: flex; gap: 8px; align-items: center; flex-wrap: wrap">
          <code style="word-break: break-all">{{ generatedInviteUrl }}</code>
          <button type="button" class="btn btn-sm" @click="copyText(generatedInviteUrl)">Copy</button>
        </div>
      </div>

      <!-- Request claim panel -->
      <div v-if="claimPanelOpen" class="box" style="margin-top: 12px">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px">
          <strong>Claim {{ detail.app.name }}</strong>
          <button type="button" class="btn btn-ghost btn-sm" @click="claimPanelOpen = false">×</button>
        </div>

        <div v-if="!user" class="alert-info">
          <button type="button" class="text-link" @click="$emit('open-auth', 'register')">Create an account or sign in</button>
          first to request creator access.
        </div>

        <form v-else class="form-stack" @submit.prevent="submitClaim">
          <p style="margin: 0; font-size: 0.83rem; color: var(--ink-secondary)">
            Enter the official contact listed on your website or store page (developer email, Reddit handle, Discord, or GitHub). A moderator will check it and send a 1-click claim link there.
          </p>
          <div v-if="claimError" class="alert-error">{{ claimError }}</div>
          <div class="field">
            <label>Official contact *</label>
            <input v-model="claimContact" class="input" required placeholder="e.g. hello@mytool.com or u/myhandle" />
          </div>
          <div class="field">
            <label>Note (optional)</label>
            <textarea v-model="claimNote" class="textarea" style="min-height: 50px"></textarea>
          </div>
          <div style="display: flex; justify-content: flex-end; gap: 8px">
            <button type="button" class="btn btn-sm" @click="claimPanelOpen = false">Cancel</button>
            <button type="submit" class="btn btn-primary btn-sm" :disabled="claimBusy">
              {{ claimBusy ? 'Sending...' : 'Request claim link' }}
            </button>
          </div>
        </form>
      </div>

      <!-- Suggest edit / removal panel -->
      <div v-if="suggestPanelOpen" class="box" style="margin-top: 12px">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px">
          <strong>Suggest edit or request removal</strong>
          <button type="button" class="btn btn-ghost btn-sm" @click="suggestPanelOpen = false">×</button>
        </div>
        <form class="form-stack" @submit.prevent="sendSuggestion">
          <div v-if="suggestError" class="alert-error">{{ suggestError }}</div>
          <div class="form-grid-2">
            <div class="field">
              <label>Type</label>
              <select v-model="suggestKind" class="select">
                <option value="update">Update info</option>
                <option value="broken_link">Broken link</option>
                <option value="removal">Request removal</option>
              </select>
            </div>
            <div class="field">
              <label>Email (optional)</label>
              <input v-model="suggestEmail" type="email" class="input" />
            </div>
          </div>
          <div class="field">
            <label>Details *</label>
            <textarea v-model="suggestMessage" class="textarea" style="min-height: 56px" required></textarea>
          </div>
          <div style="display: flex; justify-content: flex-end; gap: 8px">
            <button type="button" class="btn btn-sm" @click="suggestPanelOpen = false">Cancel</button>
            <button type="submit" class="btn btn-primary btn-sm" :disabled="suggestBusy">Send</button>
          </div>
        </form>
      </div>

      <!-- Owner-only "Listed on GMShelf" badge snippet, always shown to the verified owner -->
      <div v-if="isVerifiedOwner" class="box" style="margin-top: 12px">
        <strong style="display: block; margin-bottom: 8px">Badge for your site</strong>
        <OwnerBadge :app="detail.app" @toast="$emit('toast', $event)" />
      </div>
    </article>

    <div v-if="lightboxOpen && activeShot" class="lightbox" @click="lightboxOpen = false">
      <img :src="activeShot.url" :alt="activeShot.caption || detail?.app?.name" @click.stop />
      <div v-if="galleryShots.length > 1" class="lightbox-controls" @click.stop>
        <button type="button" class="btn btn-sm" aria-label="Previous screenshot" @click="prevShot">‹ Prev</button>
        <span class="lightbox-counter">{{ activeShotIdx + 1 }} / {{ galleryShots.length }}</span>
        <button type="button" class="btn btn-sm" aria-label="Next screenshot" @click="nextShot">Next ›</button>
      </div>
    </div>
  </main>
</template>

<script setup>
import { ref, computed, watch, onMounted, onUnmounted } from 'vue';
import { api } from '../api.js';
import OwnerBadge from './OwnerBadge.vue';
import { stageInfo, UNDETERMINED_LABEL } from '../projectStages.js';
import { aiUsageInfo } from '../toolOptions.js';

const props = defineProps({
  slug: { type: String, required: true },
  user: { type: Object, default: null },
  reloadKey: { type: Number, default: 0 },
  backHref: { type: String, default: '/' },
});

const emit = defineEmits(['back', 'updated', 'deleted', 'edit-app', 'open-auth', 'toast']);

const detail = ref(null);
const loading = ref(true);
const notFound = ref(false);
const activeShotIdx = ref(0);
const lightboxOpen = ref(false);

const myComment = ref('');
const savingComment = ref(false);
const commentError = ref('');

const claimPanelOpen = ref(false);
const claimContact = ref('');
const claimNote = ref('');
const claimBusy = ref(false);
const claimError = ref('');
const inviteBusy = ref(false);
const generatedInviteUrl = ref('');

const suggestPanelOpen = ref(false);
const suggestKind = ref('update');
const suggestEmail = ref('');
const suggestMessage = ref('');
const suggestBusy = ref(false);
const suggestError = ref('');

const replyingId = ref(null);
const replyDraft = ref('');
const replyBusy = ref(false);

function handleBack(e) {
  if (e && (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0)) return;
  if (e) e.preventDefault();
  emit('back');
}

async function loadDetail() {
  loading.value = true;
  notFound.value = false;
  claimPanelOpen.value = false;
  suggestPanelOpen.value = false;
  generatedInviteUrl.value = '';
  try {
    const data = await api.getAppDetail(props.slug);
    detail.value = data;
    activeShotIdx.value = 0;
    myComment.value = data.app.user_comment?.body || '';
    if (props.user?.email && !suggestEmail.value) suggestEmail.value = props.user.email;
    document.title = `${data.app.name} — GMShelf`;
  } catch (err) {
    detail.value = null;
    if (err?.status === 404) {
      notFound.value = true;
      document.title = 'Tool not found — GMShelf';
    } else {
      emit('toast', err.message || 'Could not load details.');
      emit('back');
    }
  } finally {
    loading.value = false;
  }
}

watch(() => [props.slug, props.user?.id, props.reloadKey], loadDetail, { immediate: true });

// Cover image always comes first; the rest keep their upload order.
const galleryShots = computed(() => {
  const shots = detail.value?.app?.screenshots || [];
  const cover = shots.find((s) => s.is_cover);
  return cover ? [cover, ...shots.filter((s) => s !== cover)] : shots;
});

const activeShot = computed(() => {
  const shots = galleryShots.value;
  return shots[activeShotIdx.value] || shots[0] || null;
});

function prevShot() {
  const len = galleryShots.value.length;
  if (len <= 1) return;
  activeShotIdx.value = (activeShotIdx.value - 1 + len) % len;
}

function nextShot() {
  const len = galleryShots.value.length;
  if (len <= 1) return;
  activeShotIdx.value = (activeShotIdx.value + 1) % len;
}

function handleKeydown(e) {
  const tag = e.target?.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || e.target?.isContentEditable) {
    return;
  }
  if (e.key === 'Escape' && lightboxOpen.value) {
    lightboxOpen.value = false;
  } else if (e.key === 'ArrowLeft' && galleryShots.value.length > 1) {
    prevShot();
  } else if (e.key === 'ArrowRight' && galleryShots.value.length > 1) {
    nextShot();
  }
}

onMounted(() => window.addEventListener('keydown', handleKeydown));
onUnmounted(() => window.removeEventListener('keydown', handleKeydown));

const isPublished = computed(() => detail.value?.app?.review_status === 'published');

// Same rule as the server: once published, only the verified owner or an admin can edit.
const canEdit = computed(() => {
  if (!props.user || !detail.value?.app) return false;
  const app = detail.value.app;
  return (
    props.user.role === 'admin' ||
    app.owner_user_id === props.user.id ||
    (!app.owner_user_id && app.submitted_by === props.user.id && app.review_status !== 'published')
  );
});

const canDelete = computed(() => {
  if (!props.user || !detail.value?.app) return false;
  const app = detail.value.app;
  return (
    props.user.role === 'admin' ||
    app.owner_user_id === props.user.id ||
    (!app.owner_user_id && app.submitted_by === props.user.id)
  );
});

const stage = computed(() => stageInfo(detail.value?.app?.project_stage));
const aiUsage = computed(() => aiUsageInfo(detail.value?.app?.ai_used));

const isVerifiedOwner = computed(
  () =>
    Boolean(props.user) &&
    detail.value?.app?.claim_status === 'verified' &&
    detail.value.app.owner_user_id === props.user.id
);

const canReplyToComments = computed(() => {
  if (!props.user || !detail.value?.app) return false;
  return props.user.role === 'admin' || detail.value.app.owner_user_id === props.user.id;
});

function openClaimPanel() {
  suggestPanelOpen.value = false;
  claimPanelOpen.value = !claimPanelOpen.value;
  claimError.value = '';
  if (claimPanelOpen.value && props.user?.email && !claimContact.value) {
    claimContact.value = props.user.email;
  }
}

function toggleSuggestPanel() {
  claimPanelOpen.value = false;
  suggestPanelOpen.value = !suggestPanelOpen.value;
  suggestError.value = '';
}

async function copyText(str) {
  try {
    await navigator.clipboard.writeText(str);
    emit('toast', 'Copied claim link.');
  } catch {
    emit('toast', 'Copy the link shown below.');
  }
}

async function copyAdminInviteLink() {
  inviteBusy.value = true;
  try {
    const res = await api.createClaimInvite(detail.value.app.id);
    const fullUrl = `${window.location.origin}${res.path}`;
    generatedInviteUrl.value = fullUrl;
    await copyText(fullUrl);
  } catch (err) {
    emit('toast', err.message);
  } finally {
    inviteBusy.value = false;
  }
}

async function submitClaim() {
  claimBusy.value = true;
  claimError.value = '';
  try {
    const res = await api.claimApp(detail.value.app.id, {
      contact: claimContact.value,
      note: claimNote.value,
    });
    emit('toast', res.message);
    claimPanelOpen.value = false;
    claimContact.value = '';
    claimNote.value = '';
    await loadDetail();
    emit('updated', { id: detail.value.app.id });
  } catch (err) {
    claimError.value = err.message;
  } finally {
    claimBusy.value = false;
  }
}

async function sendSuggestion() {
  suggestBusy.value = true;
  suggestError.value = '';
  try {
    const res = await api.submitSuggestion(detail.value.app.id, {
      kind: suggestKind.value,
      contact_email: suggestEmail.value,
      message: suggestMessage.value,
    });
    emit('toast', res.message);
    suggestPanelOpen.value = false;
    suggestMessage.value = '';
  } catch (err) {
    suggestError.value = err.message;
  } finally {
    suggestBusy.value = false;
  }
}

function startReply(comment) {
  replyingId.value = comment.id;
  replyDraft.value = comment.creator_reply || '';
}

async function saveReply(commentId) {
  replyBusy.value = true;
  try {
    await api.replyToComment(detail.value.app.id, commentId, replyDraft.value);
    replyingId.value = null;
    await loadDetail();
    emit('toast', 'Reply saved.');
  } catch (err) {
    emit('toast', err.message);
  } finally {
    replyBusy.value = false;
  }
}

async function handleUpvote() {
  try {
    const summary = await api.toggleUpvote(detail.value.app.id);
    Object.assign(detail.value.app, summary);
    emit('updated', { id: detail.value.app.id, ...summary });
    emit('toast', summary.user_upvoted ? `Upvoted ${detail.value.app.name}` : 'Upvote removed');
  } catch (err) {
    emit('toast', err.message);
  }
}

async function saveComment() {
  const text = myComment.value.trim();
  if (text.length < 2) return;
  savingComment.value = true;
  commentError.value = '';
  try {
    const summary = await api.saveComment(detail.value.app.id, text);
    emit('updated', { id: detail.value.app.id, ...summary });
    await loadDetail();
    emit('toast', 'Comment saved.');
  } catch (err) {
    commentError.value = err.message;
  } finally {
    savingComment.value = false;
  }
}

async function removeComment() {
  savingComment.value = true;
  try {
    const summary = await api.deleteComment(detail.value.app.id);
    emit('updated', { id: detail.value.app.id, ...summary });
    await loadDetail();
    emit('toast', 'Comment deleted.');
  } catch (err) {
    emit('toast', err.message);
  } finally {
    savingComment.value = false;
  }
}

async function handleDelete() {
  if (!window.confirm(`Remove "${detail.value.app.name}" from GMShelf?`)) return;
  try {
    await api.deleteApp(detail.value.app.id);
    emit('deleted', detail.value.app.id);
    emit('toast', `Removed ${detail.value.app.name}`);
    emit('back');
  } catch (err) {
    emit('toast', err.message);
  }
}
</script>

<style scoped>
.meta-table {
  display: flex;
  flex-direction: column;
  gap: 6px;
  font-size: 0.83rem;
}

.meta-row {
  display: grid;
  grid-template-columns: 88px 1fr;
  gap: 8px;
}

.meta-key {
  color: var(--ink-muted);
  font-weight: 600;
}

.creator-reply {
  margin-top: 7px;
  padding: 6px 8px;
  background: var(--positive-bg);
  border-left: 2px solid var(--positive);
  font-size: 0.82rem;
  color: var(--ink-secondary);
}

.detail-footer-links {
  margin-top: 22px;
  padding-top: 12px;
  border-top: 1px solid var(--border);
  display: flex;
  gap: 16px;
  flex-wrap: wrap;
  font-size: 0.82rem;
}
</style>
