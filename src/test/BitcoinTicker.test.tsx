import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { BitcoinTicker } from '../components/BitcoinTicker';

describe('BitcoinTicker', () => {
  beforeEach(() => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async (url: string) => ({
        ok: true,
        json: async () =>
          url.includes('/simple/price')
            ? {
                bitcoin: {
                  usd: 100000,
                  usd_market_cap: 2000000000000,
                  usd_24h_vol: 50000000000,
                  usd_24h_change: 2.5,
                  last_updated_at: 1780290000
                }
              }
            : {
                prices: [
                  [1000, 99000],
                  [2000, 100000],
                  [3000, 101000]
                ]
              }
      }))
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('renders live bitcoin quote and chart tabs', async () => {
    render(<BitcoinTicker />);

    expect(await screen.findByText('$100,000.00')).toBeInTheDocument();
    expect(screen.getByText('+2.50%')).toBeInTheDocument();
    await waitFor(() => expect(screen.getByRole('img', { name: 'BTC 价格折线图' })).toBeInTheDocument());

    fireEvent.click(screen.getByRole('tab', { name: '年线' }));
    expect(screen.getByRole('tab', { name: '年线' })).toHaveAttribute('aria-selected', 'true');
  });
});
