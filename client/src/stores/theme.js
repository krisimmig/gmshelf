import { ref } from 'vue';

export const THEME_STORAGE_KEY = 'gmshelf_theme';

export const THEMES = [
  { id: 'light', name: 'Light' },
  { id: 'red', name: 'Light (Red)' },
  { id: 'dark', name: 'Dark' },
];

const VALID_IDS = new Set(THEMES.map((t) => t.id));

function getInitialTheme() {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved && VALID_IDS.has(saved)) return saved;
  } catch {
    // ignore
  }
  return 'light';
}

export const currentTheme = ref(getInitialTheme());

export function setTheme(themeId) {
  const next = VALID_IDS.has(themeId) ? themeId : 'light';
  currentTheme.value = next;
  document.documentElement.setAttribute('data-theme', next);
  try {
    localStorage.setItem(THEME_STORAGE_KEY, next);
  } catch {
    // ignore
  }
}

setTheme(currentTheme.value);
