<template>
  <header class="navbar">
    <div class="container navbar-inner">
      <a href="/" class="brand" @click="onBrandClick">
        <svg class="brand-icon" width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <rect x="3.1" y="6" width="3.7" height="10.5" rx="0.8" fill="var(--ink-primary)" />
          <rect x="7.8" y="3.5" width="3.7" height="13" rx="0.8" fill="var(--accent)" />
          <rect x="12.5" y="5" width="3.7" height="11.5" rx="0.8" fill="var(--ink-primary)" />
          <rect x="17.2" y="7.5" width="3.7" height="9" rx="0.8" fill="var(--ink-primary)" />
          <line x1="2" y1="18.5" x2="22" y2="18.5" stroke="var(--ink-primary)" stroke-width="2" stroke-linecap="round" />
          <path d="M5.5 18.5V21.5M18.5 18.5V21.5" stroke="var(--ink-primary)" stroke-width="1.9" stroke-linecap="round" />
        </svg>
        <span class="brand-title">GMShelf</span>
      </a>

      <div class="nav-actions">
        <ThemePicker />

        <button class="btn btn-primary btn-sm" @click="$emit('open-submit')">
          Submit tool
        </button>

        <template v-if="user">
          <button
            v-if="user.role === 'admin'"
            class="btn btn-sm"
            @click="$emit('open-moderation')"
          >
            Queue<span v-if="pendingModCount > 0"> ({{ pendingModCount }})</span>
          </button>
          <a v-if="user.role === 'admin'" href="/admin/stats" class="btn btn-sm" @click="onStatsClick">
            Statistics
          </a>

          <button class="btn btn-ghost btn-sm" @click="$emit('logout')">
            Sign out
          </button>
        </template>

        <template v-else>
          <button class="btn btn-sm" @click="$emit('open-auth', 'login')">
            Sign in
          </button>
        </template>
      </div>
    </div>
  </header>
</template>

<script setup>
import { computed } from 'vue';
import ThemePicker from './ThemePicker.vue';

const props = defineProps({
  user: { type: Object, default: null },
});

const emit = defineEmits(['open-submit', 'open-auth', 'open-moderation', 'open-stats', 'logout', 'reset-home']);

// Lets modified clicks open the link in a new tab as usual.
function handleLinkClick(e, event) {
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
  e.preventDefault();
  emit(event);
}

function onBrandClick(e) {
  handleLinkClick(e, 'reset-home');
}

function onStatsClick(e) {
  handleLinkClick(e, 'open-stats');
}

const pendingModCount = computed(() => {
  const m = props.user?.moderation;
  return m ? (m.pending_submissions || 0) + (m.pending_claims || 0) + (m.open_suggestions || 0) : 0;
});
</script>
