<template>
  <article class="app-card">
    <a :href="toolHref" class="card-media" @click="onOpen">
      <img
        v-if="showShot"
        :src="primaryImage"
        :alt="`${app.name} screenshot`"
        loading="lazy"
        @error="shotFailed = true"
      />
      <div v-else class="no-shot-box">
        <div
          v-if="faviconUrl && !faviconFailed"
          class="no-shot-favicon-frame"
          :class="{ 'is-ready': faviconLoaded }"
        >
          <img
            ref="faviconImg"
            :src="faviconUrl"
            :alt="`${app.name} icon`"
            class="no-shot-favicon"
            width="44"
            height="44"
            loading="lazy"
            decoding="async"
            @load="faviconLoaded = true"
            @error="faviconFailed = true"
          />
        </div>
        <span class="no-shot-host">{{ hostName }}</span>
      </div>
    </a>

    <div class="card-body">
      <div class="card-head">
        <div style="min-width: 0">
          <h3 class="card-title">
            <a :href="toolHref" @click="onOpen">{{ app.name }}</a>
            <span
              v-if="app.claim_status === 'verified'"
              class="card-verified"
              title="Verified creator"
              aria-label="Verified creator"
            >✓</span>
          </h3>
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
      <a :href="toolHref" class="text-link" @click="onOpen">Details</a>
    </div>
  </article>
</template>

<script setup>
import { computed, onMounted, ref, watch } from 'vue';

const props = defineProps({
  app: { type: Object, required: true },
});

const emit = defineEmits(['select', 'upvote']);

const faviconImg = ref(null);
const shotFailed = ref(false);
const faviconFailed = ref(false);
const faviconLoaded = ref(false);

const toolHref = computed(() => `/tool/${encodeURIComponent(props.app.slug)}`);

function onOpen(e) {
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
  e.preventDefault();
  emit('select', props.app);
}

const primaryImage = computed(() => {
  const shots = props.app.screenshots || [];
  return (shots.find((s) => s.is_cover) || shots[0])?.url || '';
});

const showShot = computed(() => Boolean(primaryImage.value) && !shotFailed.value);

const hostName = computed(() => {
  try {
    return new URL(props.app.url).hostname.replace(/^www\./i, '');
  } catch {
    return props.app.name;
  }
});

const faviconUrl = computed(() => {
  if (!props.app?.id || !props.app?.url) return '';
  return `/api/apps/${encodeURIComponent(props.app.id)}/favicon?h=${encodeURIComponent(hostName.value)}`;
});

watch(primaryImage, () => {
  shotFailed.value = false;
});

watch(
  () => [props.app.id, props.app.url],
  () => {
    faviconFailed.value = false;
    faviconLoaded.value = false;
  }
);

onMounted(() => {
  if (faviconImg.value?.complete && faviconImg.value.naturalWidth > 0) {
    faviconLoaded.value = true;
  }
});
</script>
