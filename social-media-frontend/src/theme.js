const THEME_KEY = 'commonroom.theme';

export const getTheme = () => localStorage.getItem(THEME_KEY) === 'light' ? 'light' : 'dark';

export function applyTheme(theme) {
  document.documentElement.dataset.bsTheme = theme;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', getComputedStyle(document.documentElement).getPropertyValue('--canvas').trim());
  localStorage.setItem(THEME_KEY, theme);
}
