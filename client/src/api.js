async function request(url, options = {}) {
  const config = {
    credentials: 'include',
    headers: {},
    ...options,
  };

  if (config.body && !(config.body instanceof FormData)) {
    config.headers['Content-Type'] = 'application/json';
    config.body = JSON.stringify(config.body);
  }

  const res = await fetch(url, config);
  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    const err = new Error(data.error || `Request failed (${res.status})`);
    err.status = res.status;
    throw err;
  }
  return data;
}

export const api = {
  // Auth
  me: () => request('/api/auth/me'),
  register: (payload) => request('/api/auth/register', { method: 'POST', body: payload }),
  login: (payload) => request('/api/auth/login', { method: 'POST', body: payload }),
  logout: () => request('/api/auth/logout', { method: 'POST' }),

  // Categories
  getCategories: () => request('/api/categories'),

  // Apps
  getApps: (params = {}) => {
    const qs = new URLSearchParams();
    for (const [k, v] of Object.entries(params)) {
      if (v !== undefined && v !== null && v !== '' && v !== 'all') {
        qs.set(k, String(v));
      }
    }
    const query = qs.toString();
    return request(`/api/apps${query ? `?${query}` : ''}`);
  },
  getAppDetail: (slug) => request(`/api/apps/${encodeURIComponent(slug)}`),
  checkUrl: (url) => request(`/api/apps/url-check?url=${encodeURIComponent(url)}`),
  submitApp: (payload) => request('/api/apps', { method: 'POST', body: payload }),
  updateApp: (id, payload) => request(`/api/apps/${id}`, { method: 'PUT', body: payload }),
  deleteApp: (id) => request(`/api/apps/${id}`, { method: 'DELETE' }),
  claimApp: (id, payload) => request(`/api/apps/${id}/claim`, { method: 'POST', body: payload }),
  getClaimInvite: (token) => request(`/api/apps/claim-invite/${encodeURIComponent(token)}`),
  redeemClaimInvite: (token) =>
    request(`/api/apps/claim-invite/${encodeURIComponent(token)}/redeem`, { method: 'POST' }),
  submitSuggestion: (id, payload) =>
    request(`/api/apps/${id}/suggestions`, { method: 'POST', body: payload }),
  uploadScreenshots: (files) => {
    const form = new FormData();
    for (const file of files) {
      form.append('screenshots', file);
    }
    return request('/api/apps/upload', { method: 'POST', body: form });
  },

  // Impressum, privacy policy and terms
  getPrivacy: () => request('/api/privacy'),

  // Upvotes & Comments
  toggleUpvote: (appId) => request(`/api/votes/${appId}/upvote`, { method: 'POST' }),
  saveComment: (appId, body) =>
    request(`/api/votes/${appId}/comment`, { method: 'POST', body: { body } }),
  deleteComment: (appId) => request(`/api/votes/${appId}/comment`, { method: 'DELETE' }),
  replyToComment: (appId, commentId, reply) =>
    request(`/api/votes/${appId}/comments/${commentId}/reply`, { method: 'POST', body: { reply } }),

  // Moderation (Admin)
  getModeration: () => request('/api/moderation'),
  getStats: () => request('/api/moderation/stats'),
  getVotes: () => request('/api/moderation/votes'),
  removeVotes: (ids) => request('/api/moderation/votes/remove', { method: 'POST', body: { ids } }),
  restoreVotes: (ids) => request('/api/moderation/votes/restore', { method: 'POST', body: { ids } }),
  approveSubmission: (id) => request(`/api/moderation/submissions/${id}/approve`, { method: 'POST' }),
  rejectSubmission: (id, reason) =>
    request(`/api/moderation/submissions/${id}/reject`, { method: 'POST', body: { reason } }),
  createClaimInvite: (appId) => request(`/api/moderation/apps/${appId}/invite`, { method: 'POST' }),
  approveClaim: (id) => request(`/api/moderation/claims/${id}/approve`, { method: 'POST' }),
  rejectClaim: (id) => request(`/api/moderation/claims/${id}/reject`, { method: 'POST' }),
  acceptSuggestion: (id) => request(`/api/moderation/suggestions/${id}/accept`, { method: 'POST' }),
  rejectSuggestion: (id) => request(`/api/moderation/suggestions/${id}/reject`, { method: 'POST' }),
  resolveSuggestion: (id) => request(`/api/moderation/suggestions/${id}/resolve`, { method: 'POST' }),
};
