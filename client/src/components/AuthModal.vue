<template>
  <div class="modal-backdrop" @click.self="$emit('close')">
    <div class="modal-panel narrow" role="dialog" aria-modal="true">
      <div class="modal-header">
        <h2>{{ mode === 'login' ? 'Sign in' : 'Create account' }}</h2>
        <button type="button" class="modal-close" aria-label="Close" @click="$emit('close')">×</button>
      </div>

      <div class="modal-body">
        <div class="tab-row">
          <button
            type="button"
            class="filter-tag"
            :class="{ active: mode === 'login' }"
            @click="switchMode('login')"
          >
            Sign in
          </button>
          <button
            type="button"
            class="filter-tag"
            :class="{ active: mode === 'register' }"
            @click="switchMode('register')"
          >
            Create account
          </button>
        </div>

        <form class="form-stack" @submit.prevent="submit">
          <div v-if="error" class="alert-error">{{ error }}</div>

          <template v-if="mode === 'login'">
            <div class="field">
              <label for="auth-id">Username or email</label>
              <input
                id="auth-id"
                v-model="identifier"
                class="input"
                required
                autocomplete="username"
                placeholder="username or you@example.com"
              />
            </div>

            <div class="field">
              <label for="auth-pass">Password</label>
              <input
                id="auth-pass"
                v-model="password"
                type="password"
                class="input"
                required
                autocomplete="current-password"
              />
            </div>

            <button type="submit" class="btn btn-primary" :disabled="busy">
              {{ busy ? 'Signing in...' : 'Sign in' }}
            </button>
          </template>

          <template v-else>
            <div class="field">
              <label for="reg-username">Username *</label>
              <input
                id="reg-username"
                v-model="username"
                class="input"
                required
                autocomplete="username"
                placeholder="e.g. dungeon_crafter"
              />
              <div class="field-hint">3–24 characters (letters, numbers, hyphens, underscores).</div>
            </div>

            <div class="field">
              <label for="reg-email">Email *</label>
              <input
                id="reg-email"
                v-model="email"
                type="email"
                class="input"
                required
                autocomplete="email"
                placeholder="you@example.com"
              />
            </div>

            <div class="field">
              <label for="reg-pass">Password *</label>
              <input
                id="reg-pass"
                v-model="password"
                type="password"
                class="input"
                minlength="6"
                required
                autocomplete="new-password"
              />
            </div>

            <div class="field">
              <label for="reg-pass-confirm">Repeat password *</label>
              <input
                id="reg-pass-confirm"
                v-model="confirmPassword"
                type="password"
                class="input"
                minlength="6"
                required
                autocomplete="new-password"
              />
              <div v-if="passwordsMismatch" class="field-hint" style="color: var(--danger)">
                Passwords do not match.
              </div>
            </div>

            <button type="submit" class="btn btn-primary" :disabled="busy || passwordsMismatch">
              {{ busy ? 'Creating account...' : 'Create account' }}
            </button>
          </template>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue';
import { loginUser, registerUser } from '../stores/auth.js';

const props = defineProps({
  initialMode: { type: String, default: 'login' },
});

const emit = defineEmits(['close', 'authenticated', 'toast']);

const mode = ref(props.initialMode);
const identifier = ref('');
const username = ref('');
const email = ref('');
const password = ref('');
const confirmPassword = ref('');
const busy = ref(false);
const error = ref('');

const passwordsMismatch = computed(
  () => mode.value === 'register' && confirmPassword.value.length > 0 && password.value !== confirmPassword.value
);

function switchMode(next) {
  mode.value = next;
  confirmPassword.value = '';
  error.value = '';
}

async function submit() {
  error.value = '';
  if (mode.value === 'register' && password.value !== confirmPassword.value) {
    error.value = 'Passwords do not match.';
    return;
  }

  busy.value = true;
  try {
    let user;
    if (mode.value === 'login') {
      user = await loginUser(identifier.value, password.value);
      emit('toast', `Signed in as ${user.username}`);
    } else {
      user = await registerUser({
        username: username.value,
        email: email.value,
        password: password.value,
        confirmPassword: confirmPassword.value,
      });
      emit('toast', `Account created (${user.username})`);
    }
    emit('authenticated', user);
    emit('close');
  } catch (err) {
    error.value = err.message;
  } finally {
    busy.value = false;
  }
}
</script>
