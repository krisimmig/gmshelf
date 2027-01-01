<template>
  <main class="container text-page">
    <div>
      <h1>Changelog</h1>
      <p class="text-page-sub">What's new on GMShelf.</p>

      <section v-for="entry in CHANGELOG" :key="entry.version">
        <h2>
          {{ entry.version }}
          <time class="text-page-date" :datetime="entry.date">{{ formatDate(entry.date) }}</time>
        </h2>
        <ul>
          <li v-for="change in entry.changes" :key="change">{{ change }}</li>
        </ul>
      </section>
    </div>
  </main>
</template>

<script setup>
import { CHANGELOG } from '../changelog.js';

function formatDate(date) {
  return new Date(date).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });
}
</script>
