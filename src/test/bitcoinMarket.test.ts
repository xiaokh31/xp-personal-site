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
          lastPrice: '100000',
          priceChangePercent: '2.5',
          quoteVolume: '50000000000',
          highPrice: '102000',
          lowPrice: '98000',
          closeTime: 1780290000000
        })
      }))
    );

    await expect(fetchBitcoinQuote()).resolves.toEqual({
      price: 100000,
      volume24h: 50000000000,
      change24h: 2.5,
      high24h: 102000,
      low24h: 98000,
      lastUpdatedAt: 1780290000000,
      source: 'Binance'
    });
    expect(fetch).toHaveBeenCalledWith(expect.stringContaining('/ticker/24hr?symbol=BTCUSDT'), expect.any(Object));
  });

  it('fetches and maps chart points for a selected range', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => ({
        ok: true,
        json: async () => [
          [1000, '9', '11', '9', '10', '1', 1100, '10', 1, '1', '1', '0'],
          [2000, '11', '13', '11', '12', '1', 2100, '12', 1, '1', '1', '0']
        ]
      }))
    );

    await expect(fetchBitcoinChart('4h', 10_000_000)).resolves.toEqual([
      { timestamp: 1000, price: 10 },
      { timestamp: 2000, price: 12 }
    ]);
    expect(fetch).toHaveBeenCalledWith(expect.stringContaining('/klines?'), expect.any(Object));
  });

  it('falls back to Coinbase if the primary source fails', async () => {
    vi.stubGlobal(
      'fetch',
      vi
        .fn()
        .mockResolvedValueOnce({ ok: false, status: 403, json: async () => ({}) })
        .mockResolvedValueOnce({
          ok: true,
          json: async () => ({ price: '100000', time: '2026-06-02T03:43:00.000Z' })
        })
        .mockResolvedValueOnce({
          ok: true,
          json: async () => ({
            open: '99000',
            high: '101000',
            low: '98000',
            volume: '500'
          })
        })
    );

    await expect(fetchBitcoinQuote()).resolves.toMatchObject({
      price: 100000,
      high24h: 101000,
      low24h: 98000,
      source: 'Coinbase'
    });
  });

  it('maps Coinbase fallback candle points in chronological order', async () => {
    vi.stubGlobal(
      'fetch',
      vi
        .fn()
        .mockResolvedValueOnce({ ok: false, status: 403, json: async () => ({}) })
        .mockResolvedValueOnce({
          ok: true,
          json: async () => [
            [2000, 11, 13, 11, 12, 1],
            [1000, 9, 11, 9, 10, 1]
          ]
        })
    );

    await expect(fetchBitcoinChart('4h', 10_000_000)).resolves.toEqual([
      { timestamp: 1000000, price: 10 },
      { timestamp: 2000000, price: 12 }
    ]);
  });
});
