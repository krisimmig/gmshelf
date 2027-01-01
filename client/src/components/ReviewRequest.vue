<template>
  <div>
    <strong>{{ title }}</strong>
    <span v-if="!isWaiting(request)" class="muted"> ({{ statusLabel(request.status) }})</span>

    <template v-if="type === 'claim'">
      <div class="review-line">Account: {{ request.username }} ({{ request.email }})</div>
      <div v-if="request.proof_url" class="review-line">Requested official contact: {{ request.proof_url }}</div>
      <div v-if="request.note" class="review-line">Note: {{ request.note }}</div>
    </template>

    <template v-else>
      <div class="review-line">
        From: {{ request.submitter_name || 'Visitor' }}
        <span v-if="request.contact_email">({{ request.contact_email }})</span>
      </div>
      <div v-if="request.message" class="review-line diff-pre">{{ request.message }}</div>

      <div v-if="request.changes.length" class="diff-list">
        <div v-for="c in request.changes" :key="c.field" class="diff-item">
          <div class="diff-field">
            {{ c.label }}
            <span v-if="isWaiting(request) && !c.changed" class="muted">(already matches current listing)</span>
          </div>
          <div class="diff-sides">
            <div
              v-for="side in SIDES"
              :key="side.key"
              class="diff-row"
              :class="`diff-${side.key}`"
            >
              <span class="diff-tag">{{ side.label }}</span>
              <div class="diff-val">
                <span v-if="!c[side.key].length" class="muted">(none)</span>
                <ul v-else-if="c.kind === 'features'" class="diff-features">
                  <li v-for="(item, idx) in c[side.key]" :key="idx">{{ item }}</li>
                </ul>
                <a v-else-if="c.kind === 'url'" :href="c[side.key]" target="_blank" rel="noopener noreferrer">{{ c[side.key] }}</a>
                <span v-else-if="c.kind === 'list'">{{ c[side.key].join(', ') }}</span>
                <span v-else :class="{ 'diff-pre': c.kind === 'longtext' }">{{ c[side.key] }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </template>

    <slot />
  </div>
</template>

<script setup>
import { computed } from 'vue';
import { isWaiting, statusLabel, suggestionLabel } from '../reviewLabels.js';

// One creator claim or suggested edit, with buttons passed in through the slot.
const props = defineProps({
  type: { type: String, required: true }, // 'claim' or 'suggestion'
  request: { type: Object, required: true },
});

const SIDES = [
  { key: 'before', label: 'Before' },
  { key: 'after', label: 'After' },
];

const title = computed(() => (props.type === 'claim' ? 'Creator claim' : suggestionLabel(props.request.kind)));
</script>
