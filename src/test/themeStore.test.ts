import { beforeEach, describe, expect, it } from 'vitest';
import { THEME_LABELS, useThemeStore } from '../stores/themeStore';

describe('themeStore', () => {
  beforeEach(() => {
    useThemeStore.getState().reset();
  });

  it('defaults to Luna and exposes theme labels', () => {
    expect(useThemeStore.getState().theme).toBe('luna');
    expect(THEME_LABELS.luna).toBe('Windows XP Luna');
    expect(THEME_LABELS.classic).toBe('Windows Classic');
    expect(THEME_LABELS.cyber).toBe('酷炫电子风格');
  });

  it('sets, toggles and persists the selected theme', () => {
    useThemeStore.getState().setTheme('classic');
    expect(useThemeStore.getState().theme).toBe('classic');
    expect(window.localStorage.getItem('xp-personal-site-theme')).toBe('classic');

    useThemeStore.getState().toggleTheme();
    expect(useThemeStore.getState().theme).toBe('cyber');

    useThemeStore.getState().toggleTheme();
    expect(useThemeStore.getState().theme).toBe('luna');
  });
});
