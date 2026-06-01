import { render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { App } from '../App';
import { detectMobile } from '../hooks/useIsMobile';

const defaultMatchMedia = window.matchMedia;

describe('App mobile fallback', () => {
  afterEach(() => {
    window.matchMedia = defaultMatchMedia;
  });

  it('detects mobile user agents', () => {
    expect(detectMobile('Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)', window.matchMedia)).toBe(
      true
    );
  });

  it('renders the XP desktop on desktop devices', () => {
    render(<App />);
    expect(screen.getByTestId('desktop')).toBeInTheDocument();
  });

  it('renders BSOD fallback on narrow or touch devices', () => {
    window.matchMedia = vi.fn((query: string) => ({
      matches: true,
      media: query,
      onchange: null,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn()
    }));

    render(<App />);
    expect(screen.getByText(/TOUCH_DEVICE_DETECTED/)).toBeInTheDocument();
  });
});
