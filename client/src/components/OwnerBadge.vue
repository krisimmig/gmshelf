<template>
  <div class="owner-badge">
    <p class="owner-badge-note">
      You see this because you're the verified owner of {{ app.name }}. Paste this HTML into your site to show a
      "Listed on GMShelf" badge that links to your listing.
    </p>

    <div class="owner-badge-row">
      <a :href="listingUrl" target="_blank" rel="noopener" class="owner-badge-preview">
        <img :src="badgeUrl" alt="Listed on GMShelf" width="124" height="44" />
      </a>
      <label class="owner-badge-style">
        Style
        <select v-model="badgeStyle" class="select">
          <option value="light">Light</option>
          <option value="dark">Dark</option>
        </select>
      </label>
    </div>

    <div class="owner-badge-code">
      <textarea ref="codeEl" class="textarea" readonly rows="3" :value="snippet" @focus="$event.target.select()"></textarea>
      <button type="button" class="btn btn-sm" @click="copySnippet">Copy HTML</button>
    </div>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue';

const props = defineProps({
  app: { type: Object, required: true },
});

const emit = defineEmits(['toast']);

const badgeStyle = ref('light');
const codeEl = ref(null);

const origin = window.location.origin;
const listingUrl = computed(() => `${origin}/?tool=${encodeURIComponent(props.app.slug)}`);
const badgeUrl = computed(() => `${origin}/badge/listed-${badgeStyle.value}.svg`);
const snippet = computed(
  () =>
    `<a href="${listingUrl.value}" target="_blank" rel="noopener">` +
    `<img src="${badgeUrl.value}" alt="Listed on GMShelf" width="124" height="44"></a>`
);

async function copySnippet() {
  try {
    // navigator.clipboard only exists on HTTPS/localhost; fall back to selecting the text.
    if (navigator.clipboard) {
      await navigator.clipboard.writeText(snippet.value);
    } else {
      codeEl.value.select();
      if (!document.execCommand('copy')) throw new Error('copy failed');
    }
    emit('toast', 'Copied badge HTML.');
  } catch {
    codeEl.value?.select();
    emit('toast', 'Select the HTML and copy it manually.');
  }
}
</script>

<style scoped>
.owner-badge-note {
  margin: 0 0 10px;
  font-size: 0.83rem;
  color: var(--ink-secondary);
}

.owner-badge-row {
  display: flex;
  align-items: center;
  gap: 14px;
  flex-wrap: wrap;
  margin-bottom: 10px;
}

.owner-badge-preview {
  display: inline-block;
  line-height: 0;
}

.owner-badge-preview img {
  display: block;
}

.owner-badge-style {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  margin: 0;
  font-size: 0.82rem;
  font-weight: 400;
  color: var(--ink-secondary);
}

.owner-badge-style .select {
  width: auto;
}

.owner-badge-code {
  display: flex;
  gap: 8px;
  align-items: flex-start;
}

.owner-badge-code .textarea {
  flex: 1;
  min-height: 0;
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 0.78rem;
  resize: none;
}
</style>
