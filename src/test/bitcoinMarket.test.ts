import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  buildLinePath,
  fetchBitcoinChart,
  fetchBitcoinQuote,
  formatCompactUsd,
  formatPercent,
  formatUsd
} from '../lib/bitcoinMarket';

describe('bitcoinMarket', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('formats market values', () => {
    expect(formatUsd(12345.678)).toBe('$12,345.68');
    expect(formatCompactUsd(1234567890)).toBe('$1.23B');
    expect(formatPercent(1.234)).toBe('+1.23%');
    expect(formatPercent(-0.42)).toBe('-0.42%');
  });

  it('builds a normalized SVG path from prices', () => {
    const path = buildLinePath(
      [
        { timestamp: 1, price: 100 },
        { timestamp: 2, price: 150 },
        { timestamp: 3, price: 125 }
      ],
      100,
      50
    );

    expect(path).toBe('M 0.00 50.00 L 50.00 0.00 L 100.00 25.00');
  });

  it('fetches and maps the current bitcoin quote', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => ({
        ok: true,
        json: async () => ({
          bitcoin: {
            usd: 100000,
            usd_market_cap: 2000000000000,
            usd_24h_vol: 50000000000,
            usd_24h_change: 2.5,
            last_updated_at: 1780290000
          }
        })
      }))
    );

    await expect(fetchBitcoinQuote()).resolves.toEqual({
      price: 100000,
      marketCap: 2000000000000,
      volume24h: 50000000000,
      change24h: 2.5,
      lastUpdatedAt: 1780290000000
    });
    expect(fetch).toHaveBeenCalledWith(expect.stringContaining('/simple/price?'));
  });

  it('fetches and maps chart points for a selected range', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => ({
        ok: true,
        json: async () => ({
          prices: [
            [1000, 10],
            [2000, 12]
          ]
        })
      }))
    );

    await expect(fetchBitcoinChart('4h', 10_000_000)).resolves.toEqual([
      { timestamp: 1000, price: 10 },
      { timestamp: 2000, price: 12 }
    ]);
    expect(fetch).toHaveBeenCalledWith(expect.stringContaining('/coins/bitcoin/market_chart/range?'));
  });
});
