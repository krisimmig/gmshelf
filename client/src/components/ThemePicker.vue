<template>
  <select
    class="control-select"
    aria-label="Color theme"
    :value="currentTheme"
    @change="setTheme($event.target.value)"
  >
    <option v-for="t in THEMES" :key="t.id" :value="t.id">
      Theme: {{ t.name }}
    </option>
  </select>
</template>

<script setup>
import { THEMES, currentTheme, setTheme } from '../stores/theme.js';
</script>
