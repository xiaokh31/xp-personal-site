import { useEffect, useMemo, useState } from 'react';
import {
  BITCOIN_RANGES,
  type BitcoinPricePoint,
  type BitcoinQuote,
  type BitcoinRangeId,
  buildLinePath,
  fetchBitcoinChart,
  fetchBitcoinQuote,
  formatCompactUsd,
  formatPercent,
  formatUsd
} from '../lib/bitcoinMarket';

const RANGE_IDS = Object.keys(BITCOIN_RANGES) as BitcoinRangeId[];
const QUOTE_REFRESH_MS = 5_000;
const CHART_REFRESH_MS = 15_000;

export function BitcoinTicker() {
  const [quote, setQuote] = useState<BitcoinQuote>();
  const [rangeId, setRangeId] = useState<BitcoinRangeId>('4h');
  const [points, setPoints] = useState<BitcoinPricePoint[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [lastChartUpdatedAt, setLastChartUpdatedAt] = useState<number>();
  const path = useMemo(() => buildLinePath(points, 640, 210), [points]);
  const isPositive = (quote?.change24h ?? 0) >= 0;

  useEffect(() => {
    let disposed = false;
    let activeController: AbortController | undefined;

    const loadQuote = async () => {
      activeController?.abort();
      activeController = new AbortController();
      try {
        const nextQuote = await fetchBitcoinQuote(activeController.signal);
        if (!disposed) {
          setQuote(nextQuote);
        }
      } catch (caught) {
        if (caught instanceof DOMException && caught.name === 'AbortError') {
          return;
        }
        if (!disposed) {
          setError(caught instanceof Error ? caught.message : '行情接口请求失败');
        }
      }
    };

    void loadQuote();
    const timer = window.setInterval(loadQuote, QUOTE_REFRESH_MS);
    return () => {
      disposed = true;
      activeController?.abort();
      window.clearInterval(timer);
    };
  }, []);

  useEffect(() => {
    let disposed = false;
    let controller: AbortController | undefined;

    const loadChart = async (showLoading: boolean) => {
      controller?.abort();
      controller = new AbortController();
      if (showLoading) {
        setIsLoading(true);
      }
      setError('');

      try {
        const nextPoints = await fetchBitcoinChart(rangeId, Date.now(), controller.signal);
        if (!disposed) {
          setPoints(nextPoints);
          setLastChartUpdatedAt(Date.now());
        }
      } catch (caught) {
        if (caught instanceof DOMException && caught.name === 'AbortError') {
          return;
        }
        if (!disposed) {
          setError(caught instanceof Error ? caught.message : '行情曲线请求失败');
        }
      } finally {
        if (!disposed) {
          setIsLoading(false);
        }
      }
    };

    void loadChart(true);
    const timer = window.setInterval(() => void loadChart(false), CHART_REFRESH_MS);

    return () => {
      disposed = true;
      controller?.abort();
      window.clearInterval(timer);
    };
  }, [rangeId]);

  return (
    <section className="bitcoinTicker" aria-label="比特币实时行情">
      <header className="bitcoinHeader">
        <div>
          <span className="bitcoinSymbol">₿</span>
          <div>
            <h2>BTC / USD</h2>
            <p>Binance primary feed · Coinbase fallback</p>
          </div>
        </div>
        <span className="bitcoinBadge">LIVE</span>
      </header>

      <div className="bitcoinQuotePanel">
        <div>
          <span>当前价格</span>
          <strong>{quote ? formatUsd(quote.price) : '加载中...'}</strong>
        </div>
        <div>
          <span>24h 涨跌</span>
          <strong className={isPositive ? 'marketUp' : 'marketDown'}>
            {quote ? formatPercent(quote.change24h) : '--'}
          </strong>
        </div>
        <div>
          <span>24h 成交量</span>
          <strong>{quote ? formatCompactUsd(quote.volume24h) : '--'}</strong>
        </div>
        <div>
          <span>24h 高/低</span>
          <strong>{quote ? `${formatUsd(quote.high24h, 0)} / ${formatUsd(quote.low24h, 0)}` : '--'}</strong>
        </div>
      </div>

      <div className="bitcoinRangeTabs" role="tablist" aria-label="行情周期">
        {RANGE_IDS.map((id) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={rangeId === id}
            onClick={() => setRangeId(id)}
          >
            {BITCOIN_RANGES[id].label}
          </button>
        ))}
      </div>

      <div className="bitcoinChart" aria-label={`${BITCOIN_RANGES[rangeId].label}价格曲线`}>
        {points.length > 0 ? (
          <svg viewBox="0 0 640 210" role="img" aria-label="BTC 价格折线图">
            <defs>
              <linearGradient id="btcGlow" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#ffcf5a" stopOpacity="0.45" />
                <stop offset="100%" stopColor="#ffcf5a" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path className="bitcoinChartFill" d={`${path} L 640 210 L 0 210 Z`} />
            <path className="bitcoinChartLine" d={path} />
          </svg>
        ) : (
          <div className="bitcoinChartEmpty">{isLoading ? '正在加载行情曲线...' : '暂无行情曲线'}</div>
        )}
      </div>

      <footer className="bitcoinFooter">
        <span>
          价格更新：
          {quote ? new Date(quote.lastUpdatedAt).toLocaleString('zh-CN', { hour12: false }) : '--'}
        </span>
        <span>
          曲线更新：
          {lastChartUpdatedAt ? new Date(lastChartUpdatedAt).toLocaleTimeString('zh-CN', { hour12: false }) : '--'}
        </span>
        <span>来源：{quote?.source ?? 'Binance/Coinbase'}，仅展示市场数据，不构成投资建议。</span>
      </footer>
      {error ? <p className="bitcoinError">{error}</p> : null}
    </section>
  );
}
