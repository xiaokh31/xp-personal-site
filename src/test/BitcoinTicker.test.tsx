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
          url.includes('/ticker/24hr')
            ? {
                lastPrice: '100000',
                priceChangePercent: '2.5',
                quoteVolume: '50000000000',
                highPrice: '102000',
                lowPrice: '98000',
                closeTime: 1780290000000
              }
            : [
                [1000, '99000', '100000', '99000', '99000', '1', 1000, '1', 1, '1', '1', '0'],
                [2000, '100000', '101000', '100000', '100000', '1', 2000, '1', 1, '1', '1', '0'],
                [3000, '101000', '102000', '101000', '101000', '1', 3000, '1', 1, '1', '1', '0']
              ]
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
