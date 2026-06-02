export type BitcoinRangeId = '4h' | '1d' | '1w' | '1y';

export interface BitcoinPricePoint {
  timestamp: number;
  price: number;
}

export interface BitcoinQuote {
  price: number;
  marketCap: number;
  volume24h: number;
  change24h: number;
  lastUpdatedAt: number;
}

interface CoinGeckoSimplePrice {
  bitcoin: {
    usd: number;
    usd_market_cap: number;
    usd_24h_vol: number;
    usd_24h_change: number;
    last_updated_at: number;
  };
}

interface CoinGeckoMarketChart {
  prices: [number, number][];
}

export const BITCOIN_RANGES: Record<BitcoinRangeId, { label: string; durationMs: number }> = {
  '4h': { label: '4小时', durationMs: 4 * 60 * 60 * 1000 },
  '1d': { label: '日线', durationMs: 24 * 60 * 60 * 1000 },
  '1w': { label: '周线', durationMs: 7 * 24 * 60 * 60 * 1000 },
  '1y': { label: '年线', durationMs: 365 * 24 * 60 * 60 * 1000 }
};

const API_BASE = 'https://api.coingecko.com/api/v3';

async function fetchJson<T>(url: string): Promise<T> {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`CoinGecko API 请求失败：${response.status}`);
  }

  return response.json() as Promise<T>;
}

export async function fetchBitcoinQuote(): Promise<BitcoinQuote> {
  const params = new URLSearchParams({
    ids: 'bitcoin',
    vs_currencies: 'usd',
    include_market_cap: 'true',
    include_24hr_vol: 'true',
    include_24hr_change: 'true',
    include_last_updated_at: 'true'
  });
  const data = await fetchJson<CoinGeckoSimplePrice>(`${API_BASE}/simple/price?${params.toString()}`);

  return {
    price: data.bitcoin.usd,
    marketCap: data.bitcoin.usd_market_cap,
    volume24h: data.bitcoin.usd_24h_vol,
    change24h: data.bitcoin.usd_24h_change,
    lastUpdatedAt: data.bitcoin.last_updated_at * 1000
  };
}

export async function fetchBitcoinChart(rangeId: BitcoinRangeId, now = Date.now()): Promise<BitcoinPricePoint[]> {
  const range = BITCOIN_RANGES[rangeId];
  const params = new URLSearchParams({
    vs_currency: 'usd',
    from: String(Math.floor((now - range.durationMs) / 1000)),
    to: String(Math.floor(now / 1000))
  });
  const data = await fetchJson<CoinGeckoMarketChart>(
    `${API_BASE}/coins/bitcoin/market_chart/range?${params.toString()}`
  );

  return data.prices.map(([timestamp, price]) => ({ timestamp, price }));
}

export function formatUsd(value: number, maximumFractionDigits = 2) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits
  }).format(value);
}

export function formatCompactUsd(value: number) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    notation: 'compact',
    maximumFractionDigits: 2
  }).format(value);
}

export function formatPercent(value: number) {
  return `${value >= 0 ? '+' : ''}${value.toFixed(2)}%`;
}

export function buildLinePath(points: BitcoinPricePoint[], width: number, height: number) {
  if (points.length === 0) {
    return '';
  }

  if (points.length === 1) {
    return `M 0 ${height / 2} L ${width} ${height / 2}`;
  }

  const prices = points.map((point) => point.price);
  const min = Math.min(...prices);
  const max = Math.max(...prices);
  const span = max - min || 1;

  return points
    .map((point, index) => {
      const x = (index / (points.length - 1)) * width;
      const y = height - ((point.price - min) / span) * height;
      return `${index === 0 ? 'M' : 'L'} ${x.toFixed(2)} ${y.toFixed(2)}`;
    })
    .join(' ');
}
