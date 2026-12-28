<template>
  <div class="modal-backdrop" @click.self="$emit('close')">
    <div class="modal-panel narrow" role="dialog" aria-modal="true">
      <div class="modal-header">
        <h2>Creator claim invite</h2>
        <button type="button" class="modal-close" aria-label="Close" @click="$emit('close')">×</button>
      </div>

      <div class="modal-body">
        <div v-if="loading" style="padding: 20px 0; text-align: center; color: var(--ink-muted)">
          Checking link...
        </div>

        <div v-else-if="error" class="form-stack">
          <div class="alert-error">{{ error }}</div>
          <button type="button" class="btn" @click="$emit('close')">Close</button>
        </div>

        <div v-else-if="invite?.app" class="form-stack">
          <p style="margin: 0; color: var(--ink-secondary)">
            You’ve been invited to manage <strong>{{ invite.app.name }}</strong> as its verified creator.
          </p>

          <div class="box">
            <strong>{{ invite.app.name }}</strong>
            <div style="font-size: 0.82rem; color: var(--ink-secondary); margin-top: 2px">
              {{ invite.app.tagline }}
            </div>
          </div>

          <div v-if="!user" class="alert-info">
            Create an account or sign in to claim <strong>{{ invite.app.name }}</strong>.
            <div style="display: flex; gap: 8px; margin-top: 8px">
              <button type="button" class="btn btn-primary btn-sm" @click="$emit('open-auth', 'register')">Create account</button>
              <button type="button" class="btn btn-sm" @click="$emit('open-auth', 'login')">Sign in</button>
            </div>
          </div>

          <div v-else style="display: flex; gap: 8px; justify-content: flex-end">
            <button type="button" class="btn" @click="$emit('close')">Cancel</button>
            <button type="button" class="btn btn-primary" :disabled="redeeming" @click="redeem">
              {{ redeeming ? 'Claiming...' : `Claim & edit ${invite.app.name}` }}
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { api } from '../api.js';

const props = defineProps({
  token: { type: String, required: true },
  user: { type: Object, default: null },
});

const emit = defineEmits(['close', 'claimed', 'open-auth', 'toast']);

const loading = ref(true);
const redeeming = ref(false);
const error = ref('');
const invite = ref(null);

onMounted(async () => {
  try {
    invite.value = await api.getClaimInvite(props.token);
  } catch (err) {
    error.value = err.message;
  } finally {
    loading.value = false;
  }
});

async function redeem() {
  redeeming.value = true;
  error.value = '';
  try {
    const res = await api.redeemClaimInvite(props.token);
    emit('toast', res.message);
    emit('claimed', res.app);
    emit('close');
  } catch (err) {
    error.value = err.message;
  } finally {
    redeeming.value = false;
  }
}
</script>
