<template>
  <main class="container text-page">
    <p v-if="error" class="muted">{{ error }}</p>
    <p v-else-if="!html" class="muted">Loading...</p>
    <!-- Fixed text from server/privacy.js, no user input -->
    <div v-else v-html="html"></div>
  </main>
</template>

<script setup>
import { ref, nextTick, onMounted } from 'vue';
import { api } from '../api.js';

const html = ref('');
const error = ref('');

onMounted(async () => {
  try {
    html.value = (await api.getPrivacy()).html;
    await nextTick();
    // The text loads after the page, so links like /privacy#terms need a manual scroll.
    const id = window.location.hash.slice(1);
    if (id) document.getElementById(id)?.scrollIntoView();
  } catch (err) {
    error.value = err.message || 'Failed to load this page.';
  }
});
</script>
