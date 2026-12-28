import { reactive } from 'vue';
import { api } from '../api.js';

export const authState = reactive({
  user: null,
  loaded: false,
});

export async function refreshAuth() {
  try {
    const { user } = await api.me();
    authState.user = user;
  } catch {
    authState.user = null;
  } finally {
    authState.loaded = true;
  }
  return authState.user;
}

export async function loginUser(identifier, password) {
  const { user } = await api.login({ identifier, password });
  authState.user = user;
  return user;
}

export async function registerUser(payload) {
  const { user } = await api.register(payload);
  authState.user = user;
  return user;
}

export async function logoutUser() {
  await api.logout();
  authState.user = null;
}
