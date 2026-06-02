export type BitcoinRangeId = '4h' | '1d' | '1w' | '1y';

export interface BitcoinPricePoint {
  timestamp: number;
  price: number;
}

export interface BitcoinQuote {
  price: number;
  volume24h: number;
  change24h: number;
  high24h: number;
  low24h: number;
  lastUpdatedAt: number;
  source: string;
}

interface BinanceTicker24h {
  lastPrice: string;
  priceChangePercent: string;
  quoteVolume: string;
  highPrice: string;
  lowPrice: string;
  closeTime: number;
}

type BinanceKline = [
  number,
  string,
  string,
  string,
  string,
  string,
  number,
  string,
  number,
  string,
  string,
  string
];

interface CoinbaseTicker {
  price: string;
  time: string;
}

interface CoinbaseStats {
  open: string;
  high: string;
  low: string;
  volume: string;
}

export const BITCOIN_RANGES: Record<BitcoinRangeId, { label: string; durationMs: number }> = {
  '4h': { label: '4小时', durationMs: 4 * 60 * 60 * 1000 },
  '1d': { label: '日线', durationMs: 24 * 60 * 60 * 1000 },
  '1w': { label: '周线', durationMs: 7 * 24 * 60 * 60 * 1000 },
  '1y': { label: '年线', durationMs: 365 * 24 * 60 * 60 * 1000 }
};

const BINANCE_API_BASE = 'https://api.binance.com/api/v3';
const COINBASE_API_BASE = 'https://api.exchange.coinbase.com/products/BTC-USD';

const BINANCE_RANGE_PARAMS: Record<BitcoinRangeId, { interval: string; limit: number }> = {
  '4h': { interval: '5m', limit: 48 },
  '1d': { interval: '15m', limit: 96 },
  '1w': { interval: '1h', limit: 168 },
  '1y': { interval: '1d', limit: 365 }
};

const COINBASE_RANGE_PARAMS: Record<BitcoinRangeId, { granularity: number; durationMs: number }> = {
  '4h': { granularity: 300, durationMs: 4 * 60 * 60 * 1000 },
  '1d': { granularity: 900, durationMs: 24 * 60 * 60 * 1000 },
  '1w': { granularity: 3600, durationMs: 7 * 24 * 60 * 60 * 1000 },
  '1y': { granularity: 86400, durationMs: 300 * 24 * 60 * 60 * 1000 }
};

async function fetchJson<T>(url: string, signal?: AbortSignal): Promise<T> {
  const response = await fetch(url, { signal });
  if (!response.ok) {
    throw new Error(`行情 API 请求失败：${response.status}`);
  }

  return response.json() as Promise<T>;
}

async function fetchBinanceQuote(signal?: AbortSignal): Promise<BitcoinQuote> {
  const data = await fetchJson<BinanceTicker24h>(`${BINANCE_API_BASE}/ticker/24hr?symbol=BTCUSDT`, signal);

  return {
    price: Number(data.lastPrice),
    volume24h: Number(data.quoteVolume),
    change24h: Number(data.priceChangePercent),
    high24h: Number(data.highPrice),
    low24h: Number(data.lowPrice),
    lastUpdatedAt: data.closeTime,
    source: 'Binance'
  };
}

async function fetchCoinbaseQuote(signal?: AbortSignal): Promise<BitcoinQuote> {
  const [ticker, stats] = await Promise.all([
    fetchJson<CoinbaseTicker>(`${COINBASE_API_BASE}/ticker`, signal),
    fetchJson<CoinbaseStats>(`${COINBASE_API_BASE}/stats`, signal)
  ]);
  const price = Number(ticker.price);
  const open = Number(stats.open) || price;

  return {
    price,
    volume24h: Number(stats.volume) * price,
    change24h: ((price - open) / open) * 100,
    high24h: Number(stats.high),
    low24h: Number(stats.low),
    lastUpdatedAt: Date.parse(ticker.time),
    source: 'Coinbase'
  };
}

export async function fetchBitcoinQuote(signal?: AbortSignal): Promise<BitcoinQuote> {
  try {
    return await fetchBinanceQuote(signal);
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw error;
    }
    return fetchCoinbaseQuote(signal);
  }
}

async function fetchBinanceChart(rangeId: BitcoinRangeId, signal?: AbortSignal): Promise<BitcoinPricePoint[]> {
  const params = BINANCE_RANGE_PARAMS[rangeId];
  const query = new URLSearchParams({
    symbol: 'BTCUSDT',
    interval: params.interval,
    limit: String(params.limit)
  });
  const data = await fetchJson<BinanceKline[]>(`${BINANCE_API_BASE}/klines?${query.toString()}`, signal);

  return data.map((item) => ({ timestamp: item[0], price: Number(item[4]) }));
}

async function fetchCoinbaseChart(
  rangeId: BitcoinRangeId,
  now = Date.now(),
  signal?: AbortSignal
): Promise<BitcoinPricePoint[]> {
  const range = COINBASE_RANGE_PARAMS[rangeId];
  const query = new URLSearchParams({
    start: new Date(now - range.durationMs).toISOString(),
    end: new Date(now).toISOString(),
    granularity: String(range.granularity)
  });
  const data = await fetchJson<[number, number, number, number, number, number][]>(
    `${COINBASE_API_BASE}/candles?${query.toString()}`,
    signal
  );

  return data
    .map(([timestamp, , , , close]) => ({ timestamp: timestamp * 1000, price: close }))
    .sort((a, b) => a.timestamp - b.timestamp);
}

export async function fetchBitcoinChart(
  rangeId: BitcoinRangeId,
  now = Date.now(),
  signal?: AbortSignal
): Promise<BitcoinPricePoint[]> {
  try {
    return await fetchBinanceChart(rangeId, signal);
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw error;
    }
    return fetchCoinbaseChart(rangeId, now, signal);
  }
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
