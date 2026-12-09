import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { PricePoint } from '../src/types.ts';
import {
  computeRiskMetrics,
  decodeXmlEntities,
  normalizeSymbol,
} from '../server/marketData.ts';

describe('Live Market Data Helpers & Quantitative Metrics', () => {
  it('normalizes NSE/BSE symbols correctly', () => {
    assert.equal(normalizeSymbol('reliance'), 'RELIANCE.NS');
    assert.equal(normalizeSymbol('TCS.NS'), 'TCS.NS');
    assert.equal(normalizeSymbol('INFY.BO'), 'INFY.BO');
    assert.equal(normalizeSymbol('^NSEI'), '^NSEI');
    assert.equal(normalizeSymbol('   '), 'RELIANCE.NS');
  });

  it('sanitizes RSS XML entities and HTML tags cleanly', () => {
    const raw = '<![CDATA[HDFC Bank &amp; RBI &lt;Update&gt;: &#39;Q3&#39; <b>Margins</b>]]>';
    assert.equal(decodeXmlEntities(raw), "HDFC Bank & RBI : 'Q3' Margins");
  });

  it('computes trailing returns, relative return vs NIFTY 50, volatility, and beta', () => {
    const stockHistory: PricePoint[] = [];
    const niftyHistory: PricePoint[] = [];

    for (let i = 0; i < 35; i++) {
      const date = new Date(Date.UTC(2026, 10, 1 + i)).toISOString().slice(0, 10);
      // Nifty grows smoothly +0.2% per day; Stock grows +0.4% per day (beta ~ 2.0)
      const niftyPrice = Number((25000 * Math.pow(1.002, i)).toFixed(2));
      const stockPrice = Number((1000 * Math.pow(1.004, i)).toFixed(2));
      niftyHistory.push({ date, close: niftyPrice });
      stockHistory.push({ date, close: stockPrice });
    }

    const metrics = computeRiskMetrics(stockHistory, niftyHistory);
    assert.ok(metrics.return1W > 0);
    assert.ok(metrics.return1M > metrics.niftyReturn1M);
    assert.ok(metrics.relative1M > 0);
    assert.ok(metrics.annualizedVol30D >= 0);
    assert.ok(metrics.betaEstimate >= 0.2 && metrics.betaEstimate <= 2.5);
  });
});
