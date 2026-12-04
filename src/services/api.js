const API_BASE = import.meta.env.VITE_API_URL || '/api';

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  const isJson = (res.headers.get('content-type') || '').includes('application/json');
  const data = isJson ? await res.json() : null;

  if (!res.ok) {
    throw new Error(data?.error || `API request failed (${res.status}) on ${path}`);
  }
  return data;
}

export const api = {
  health: () => request('/health'),

  // Content endpoints
  getProblems: (params = {}) => {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') qs.set(k, String(v));
    });
    return request(`/problems?${qs.toString()}`);
  },
  getProblem: (slugOrId) => request(`/problems/${encodeURIComponent(slugOrId)}`),
  updateProblem: (slugOrId, payload) =>
    request(`/problems/${encodeURIComponent(slugOrId)}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  getCategories: () => request('/categories'),
  getMovies: () => request('/movies'),
  updateMovie: (movieId, payload) =>
    request(`/movies/${encodeURIComponent(movieId)}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  getDataStructures: () => request('/data-structures'),
  updateDataStructure: (slug, payload) =>
    request(`/data-structures/${encodeURIComponent(slug)}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  getSortingAlgorithms: () => request('/sorting'),
  updateSortingAlgorithm: (slug, payload) =>
    request(`/sorting/${encodeURIComponent(slug)}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  getPatterns: () => request('/patterns'),
  updatePattern: (slug, payload) =>
    request(`/patterns/${encodeURIComponent(slug)}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  // CMS import/export
  exportCms: () => request('/cms/export'),
  importCms: (payload) =>
    request('/cms/import', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  // Progress & Learning Persistence
  getProgress: () => request('/progress'),
  recordStage: (problemId, stageNumber) =>
    request('/progress/stage', {
      method: 'POST',
      body: JSON.stringify({ problemId, stageNumber }),
    }),
  recordRecall: (payload) =>
    request('/progress/recall', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  recordPractice: (payload) =>
    request('/progress/practice', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  saveDraft: (problemId, userPythonDraft) =>
    request('/progress/draft', {
      method: 'POST',
      body: JSON.stringify({ problemId, userPythonDraft }),
    }),

  // Revisions
  getRevisions: () => request('/revisions'),
  rateRevision: (problemId, rating) =>
    request('/revisions/rate', {
      method: 'POST',
      body: JSON.stringify({ problemId, rating }),
    }),

  // Bookmarks
  getBookmarks: () => request('/bookmarks'),
  addBookmark: (payload) =>
    request('/bookmarks', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  removeBookmark: (problemId) =>
    request(`/bookmarks/${encodeURIComponent(problemId)}`, { method: 'DELETE' }),

  // Personal Notes
  getNotes: () => request('/notes'),
  saveNote: (problemId, payload) =>
    request(`/notes/${encodeURIComponent(problemId)}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  deleteNote: (problemId) =>
    request(`/notes/${encodeURIComponent(problemId)}`, { method: 'DELETE' }),

  // Attempts, Settings, Analytics
  getAttempts: () => request('/attempts'),
  getSettings: () => request('/settings'),
  updateSettings: (payload) =>
    request('/settings', {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  saveMasteryChallenge: (payload) =>
    request('/settings/mastery-challenge', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  getAnalytics: () => request('/analytics'),
};
