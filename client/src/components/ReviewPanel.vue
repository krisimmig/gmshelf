<template>
  <div class="review-panel">
    <div v-if="review.submission" class="box review-box">
      <strong>New submission</strong>
      <span class="muted"> (not public until approved)</span>
      <div class="review-line">
        Website: <a :href="app.url" target="_blank" rel="noopener noreferrer">{{ app.url }}</a>
      </div>
      <div v-if="review.submission.source_url" class="review-line">
        Imported from:
        <a :href="review.submission.source_url" target="_blank" rel="noopener noreferrer">{{ review.submission.source_url }}</a>
      </div>
      <div v-else class="review-line">
        Submitted by: {{ app.submitter_name || 'deleted account' }}
        <span v-if="review.submission.submitter_email">({{ review.submission.submitter_email }})</span>
      </div>
      <div v-if="review.submission.same_name.length" class="alert-info" style="margin-top: 8px">
        Same name already listed:
        <div v-for="d in review.submission.same_name" :key="d.slug">
          <a :href="`/tool/${encodeURIComponent(d.slug)}`" target="_blank">{{ d.name }}</a>
          <span v-if="d.review_status === 'pending'"> (waiting for review)</span>
          ({{ d.url }})
        </div>
      </div>
      <div class="review-actions">
        <button
          type="button"
          class="btn btn-primary btn-sm"
          :disabled="busy"
          @click="decide(() => api.approveSubmission(app.id), `Published ${app.name}.`)"
        >
          Approve
        </button>
        <div class="review-decline">
          <input
            v-model="declineReason"
            class="input"
            maxlength="300"
            aria-label="Reason for declining"
            placeholder="Reason for declining (shown to the submitter)"
          />
          <button
            type="button"
            class="btn btn-danger btn-sm"
            :disabled="busy"
            @click="decide(() => api.rejectSubmission(app.id, declineReason), `Declined ${app.name}.`)"
          >
            Decline
          </button>
        </div>
      </div>
    </div>

    <ReviewRequest v-for="c in openClaims" :key="`claim-${c.id}`" type="claim" :request="c" class="box review-box">
      <div v-if="claimLinks[c.id]" style="margin-top: 8px">
        <code style="word-break: break-all">{{ claimLinks[c.id] }}</code>
      </div>
      <div class="review-actions">
        <button type="button" class="btn btn-primary btn-sm" :disabled="busy" @click="copyClaimLink(c)">
          Copy 1-click claim link
        </button>
        <button
          type="button"
          class="btn btn-sm"
          :disabled="busy"
          @click="decide(() => api.approveClaim(c.id), `Approved ${c.username} as creator.`)"
        >
          Approve directly
        </button>
        <button
          type="button"
          class="btn btn-danger btn-sm"
          :disabled="busy"
          @click="decide(() => api.rejectClaim(c.id), 'Declined claim.')"
        >
          Decline
        </button>
      </div>
    </ReviewRequest>

    <ReviewRequest
      v-for="s in openSuggestions"
      :key="`suggestion-${s.id}`"
      type="suggestion"
      :request="s"
      class="box review-box"
    >
      <div class="review-actions">
        <button
          v-if="s.has_pending_changes"
          type="button"
          class="btn btn-primary btn-sm"
          :disabled="busy"
          @click="decide(() => api.acceptSuggestion(s.id), `Updated ${app.name}.`)"
        >
          Approve
        </button>
        <button
          v-else
          type="button"
          class="btn btn-sm"
          :disabled="busy"
          @click="decide(() => api.resolveSuggestion(s.id), 'Marked resolved.')"
        >
          Mark resolved
        </button>
        <button
          type="button"
          class="btn btn-danger btn-sm"
          :disabled="busy"
          @click="decide(() => api.rejectSuggestion(s.id), 'Declined suggestion.')"
        >
          Decline
        </button>
      </div>
    </ReviewRequest>

    <details v-if="pastClaims.length || pastSuggestions.length" class="box">
      <summary>Past claims and edits ({{ pastClaims.length + pastSuggestions.length }})</summary>
      <ReviewRequest
        v-for="c in pastClaims"
        :key="`claim-${c.id}`"
        type="claim"
        :request="c"
        class="review-past"
      />
      <ReviewRequest
        v-for="s in pastSuggestions"
        :key="`suggestion-${s.id}`"
        type="suggestion"
        :request="s"
        class="review-past"
      />
    </details>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue';
import { api } from '../api.js';
import { isWaiting } from '../reviewLabels.js';
import ReviewRequest from './ReviewRequest.vue';

// Admin-only: everything waiting for a decision on this tool (see server/review-info.js).
const props = defineProps({
  app: { type: Object, required: true },
  review: { type: Object, required: true },
  // Reloads the tool after a decision; the buttons stay disabled until it's done.
  refresh: { type: Function, required: true },
});

const emit = defineEmits(['toast']);

const busy = ref(false);
const declineReason = ref('');
const claimLinks = ref({});

const openClaims = computed(() => props.review.claims.filter(isWaiting));
const pastClaims = computed(() => props.review.claims.filter((c) => !isWaiting(c)));
const openSuggestions = computed(() => props.review.suggestions.filter(isWaiting));
const pastSuggestions = computed(() => props.review.suggestions.filter((s) => !isWaiting(s)));

async function decide(send, doneMessage) {
  busy.value = true;
  try {
    await send();
    emit('toast', doneMessage);
    await props.refresh();
  } catch (err) {
    emit('toast', err.message);
  } finally {
    busy.value = false;
  }
}

async function copyClaimLink(claim) {
  busy.value = true;
  try {
    const { path } = await api.createClaimInvite(props.app.id);
    const url = `${window.location.origin}${path}`;
    claimLinks.value = { ...claimLinks.value, [claim.id]: url };
    try {
      await navigator.clipboard.writeText(url);
      emit('toast', 'Copied claim link.');
    } catch {
      emit('toast', 'Copy the link shown in the claim.');
    }
  } catch (err) {
    emit('toast', err.message);
  } finally {
    busy.value = false;
  }
}
</script>

<style scoped>
.review-panel {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-bottom: 14px;
}

/* A tool without anything to review has an empty panel. */
.review-panel:empty {
  display: none;
}

.review-box {
  border-color: var(--accent);
}

.review-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  margin-top: 10px;
}

/* Wraps below Approve on phones, so the reason always stays next to Decline. */
.review-decline {
  display: flex;
  flex: 1 1 260px;
  align-items: center;
  gap: 8px;
}

.review-past {
  margin-top: 10px;
  padding-top: 10px;
  border-top: 1px solid var(--border);
}

summary {
  cursor: pointer;
  font-size: 0.84rem;
}
</style>
