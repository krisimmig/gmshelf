<template>
  <div class="stats-table-wrap">
    <table class="stats-table votes-table">
      <thead>
        <tr>
          <th scope="col">Time</th>
          <th v-if="showTool" scope="col">Tool</th>
          <th scope="col">Voter</th>
          <th scope="col">Connection</th>
          <th scope="col" :aria-label="action"></th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="v in votes" :key="v.id">
          <td>{{ format(v.created_at) }}</td>
          <td v-if="showTool">
            <a :href="`/tool/${encodeURIComponent(v.app_slug)}`" @click="onToolClick($event, v.app_slug)">{{ v.app_name }}</a>
          </td>
          <td>
            <template v-if="v.username">
              {{ v.username }} <span class="muted">(joined {{ format(v.account_created_at) }})</span>
            </template>
            <span v-else class="muted">No account</span>
          </td>
          <td><code v-if="v.connection">{{ v.connection }}</code><template v-else>–</template></td>
          <td class="num">
            <button type="button" class="btn btn-sm" :disabled="busy" @click="$emit('act', v)">{{ action }}</button>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<script setup>
defineProps({
  votes: { type: Array, required: true },
  action: { type: String, required: true },
  showTool: { type: Boolean, default: false },
  busy: { type: Boolean, default: false },
});
const emit = defineEmits(['act', 'open-app']);

// SQLite timestamps are UTC without a timezone marker.
function format(timestamp) {
  return new Date(`${timestamp.replace(' ', 'T')}Z`).toLocaleString('en-GB', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function onToolClick(e, slug) {
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
  e.preventDefault();
  emit('open-app', slug);
}
</script>
