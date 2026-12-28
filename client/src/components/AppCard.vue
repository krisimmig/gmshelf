<template>
  <article class="app-card">
    <div class="card-media" @click="$emit('select', app)">
      <img v-if="primaryImage" :src="primaryImage" :alt="`${app.name} screenshot`" loading="lazy" />
      <div v-else class="no-shot-box">{{ hostName }}</div>
    </div>

    <div class="card-body">
      <div class="card-head">
        <div style="min-width: 0">
          <h3 class="card-title" @click="$emit('select', app)">{{ app.name }}</h3>
        </div>

        <button
          type="button"
          class="upvote-btn"
          :class="{ upvoted: app.user_upvoted }"
          :title="app.user_upvoted ? 'Remove upvote' : 'Upvote'"
          @click.stop="$emit('upvote', app)"
        >
          <span>▲</span>
          <span>{{ app.upvote_count }}</span>
        </button>
      </div>

      <p class="card-tagline">{{ app.tagline }}</p>

      <ul v-if="app.features.length" class="card-features">
        <li v-for="(feat, i) in app.features.slice(0, 3)" :key="i">
          {{ feat }}
        </li>
      </ul>
    </div>

    <div class="card-footer">
      <a :href="app.url" target="_blank" rel="noopener noreferrer" @click.stop>Visit ↗</a>
      <button type="button" class="text-link" @click="$emit('select', app)">Details</button>
    </div>
  </article>
</template>

<script setup>
import { computed } from 'vue';

const props = defineProps({
  app: { type: Object, required: true },
});

defineEmits(['select', 'upvote']);

const primaryImage = computed(() => {
  const shots = props.app.screenshots || [];
  return (shots.find((s) => s.is_cover) || shots[0])?.url || '';
});

const hostName = computed(() => {
  try {
    return new URL(props.app.url).hostname.replace(/^www\./i, '');
  } catch {
    return props.app.name;
  }
});
</script>
