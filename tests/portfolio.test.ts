import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { MarketQuote, PortfolioState } from '../src/types.ts';
import {
  RISK_LIMITS,
  computePortfolioSummary,
  executeRiskCheckedPaperTrade,
  formatINR,
  runPortfolioStressTests,
} from '../src/utils/portfolio.ts';

function makeQuote(overrides: Partial<MarketQuote> = {}): MarketQuote {
  return {
    symbol: 'RELIANCE.NS',
    shortSymbol: 'RELIANCE',
    companyName: 'Reliance Industries Limited',
    sector: 'Energy & Conglomerate',
    currency: 'INR',
    price: 1000,
    previousClose: 990,
    change: 10,
    changePercent: 1.01,
    dayHigh: 1010,
    dayLow: 985,
    fiftyTwoWeekHigh: 1200,
    fiftyTwoWeekLow: 850,
    volume: 5_000_000,
    marketTime: '2026-12-09T10:00:00.000Z',
    dataSource: 'NSE Live Feed',
    history: [],
    niftyHistory: [],
    metrics: {
      return1W: 1.2,
      return1M: 3.4,
      return3M: 7.5,
      niftyReturn1M: 2.1,
      relative1M: 1.3,
      annualizedVol30D: 21.5,
      betaEstimate: 1.1,
    },
    ...overrides,
  };
}

function emptyPortfolio(): PortfolioState {
  return {
    startingCapital: RISK_LIMITS.STARTING_CAPITAL,
    cash: RISK_LIMITS.STARTING_CAPITAL,
    positions: [],
    trades: [],
  };
}

describe('Paper Portfolio Risk Engine', () => {
  it('caps single-stock buy order at the 20% maximum position limit', () => {
    const portfolio = emptyPortfolio();
    const quote = makeQuote({ price: 1000 });

    // Request 500 shares = INR 5,00,000 (50% of 10L capital) -> must cap at 200 shares (20%)
    const res = executeRiskCheckedPaperTrade({
      portfolio,
      quote,
      side: 'BUY',
      requestedShares: 500,
      livePrices: { 'RELIANCE.NS': 1000 },
    });

    assert.equal(res.rejected, false);
    assert.equal(res.executedTrade?.shares, 200);
    assert.equal(res.executedTrade?.cappedFromShares, 500);
    assert.equal(res.nextPortfolio.cash, 800_000);
  });

  it('enforces the 35% maximum sector exposure limit across multiple stocks', () => {
    const portfolio: PortfolioState = {
      startingCapital: 1_000_000,
      cash: 650_000,
      positions: [
        {
          symbol: 'HDFCBANK.NS',
          companyName: 'HDFC Bank',
          sector: 'Banking & Financials',
          shares: 200,
          avgCost: 1000,
        },
        {
          symbol: 'ICICIBANK.NS',
          companyName: 'ICICI Bank',
          sector: 'Banking & Financials',
          shares: 150,
          avgCost: 1000,
        },
      ],
      trades: [],
    };

    // Banking exposure is already 3,50,000 (35%). Buying SBIN.NS in same sector must be blocked.
    const sbinQuote = makeQuote({
      symbol: 'SBIN.NS',
      shortSymbol: 'SBIN',
      companyName: 'State Bank of India',
      sector: 'Banking & Financials',
      price: 1000,
    });

    const res = executeRiskCheckedPaperTrade({
      portfolio,
      quote: sbinQuote,
      side: 'BUY',
      requestedShares: 50,
      livePrices: {
        'HDFCBANK.NS': 1000,
        'ICICIBANK.NS': 1000,
        'SBIN.NS': 1000,
      },
    });

    assert.equal(res.rejected, true);
    assert.match(res.message, /35% sector cap/i);
  });

  it('preserves the 15% minimum cash reserve buffer on buys', () => {
    const portfolio: PortfolioState = {
      startingCapital: 1_000_000,
      cash: 150_000, // Exactly 15% cash
      positions: [
        {
          symbol: 'TCS.NS',
          companyName: 'TCS',
          sector: 'IT Services',
          shares: 850,
          avgCost: 1000,
        },
      ],
      trades: [],
    };

    const infyQuote = makeQuote({
      symbol: 'INFY.NS',
      shortSymbol: 'INFY',
      sector: 'Pharma',
      price: 1000,
    });

    const res = executeRiskCheckedPaperTrade({
      portfolio,
      quote: infyQuote,
      side: 'BUY',
      requestedShares: 20,
      livePrices: { 'TCS.NS': 1000, 'INFY.NS': 1000 },
    });

    assert.equal(res.rejected, true);
    assert.match(res.message, /15% minimum cash buffer/i);
  });

  it('blocks new buy orders when drawdown hits the 10% stop threshold', () => {
    const portfolio: PortfolioState = {
      startingCapital: 1_000_000,
      cash: 700_000,
      positions: [
        {
          symbol: 'TCS.NS',
          companyName: 'TCS',
          sector: 'IT Services',
          shares: 200,
          avgCost: 1500,
        },
      ],
      trades: [],
    };

    // TCS crashes from 1500 to 900 -> holdings = 1,80,000, total = 8,80,000 (12% drawdown)
    const res = executeRiskCheckedPaperTrade({
      portfolio,
      quote: makeQuote({ price: 1000 }),
      side: 'BUY',
      requestedShares: 10,
      livePrices: { 'TCS.NS': 900, 'RELIANCE.NS': 1000 },
    });

    assert.equal(res.rejected, true);
    assert.match(res.message, /stop limit/i);
  });

  it('caps sell orders to available share quantity and formats INR cleanly', () => {
    const portfolio: PortfolioState = {
      startingCapital: 1_000_000,
      cash: 900_000,
      positions: [
        {
          symbol: 'RELIANCE.NS',
          companyName: 'Reliance Industries',
          sector: 'Energy & Conglomerate',
          shares: 50,
          avgCost: 1000,
        },
      ],
      trades: [],
    };

    const res = executeRiskCheckedPaperTrade({
      portfolio,
      quote: makeQuote({ price: 1200 }),
      side: 'SELL',
      requestedShares: 120,
      livePrices: { 'RELIANCE.NS': 1200 },
    });

    assert.equal(res.rejected, false);
    assert.equal(res.executedTrade?.shares, 50);
    assert.equal(res.nextPortfolio.positions.length, 0);
    assert.equal(res.nextPortfolio.cash, 960_000);
    assert.match(formatINR(150_000, true), /₹1\.50L/);
  });

  it('computes beta-scaled crash, RBI rate-hike, and sector drawdown stress tests', () => {
    const portfolio: PortfolioState = {
      startingCapital: 1_000_000,
      cash: 800_000,
      positions: [
        {
          symbol: 'HDFCBANK.NS',
          companyName: 'HDFC Bank',
          sector: 'Banking & Financials',
          shares: 200,
          avgCost: 1000,
        },
      ],
      trades: [],
    };

    const summary = computePortfolioSummary(portfolio, { 'HDFCBANK.NS': 1000 });
    assert.equal(summary.totalValue, 1_000_000);
    assert.equal(summary.breaches.length, 0);

    const stress = runPortfolioStressTests(
      portfolio,
      { 'HDFCBANK.NS': 1000 },
      { 'HDFCBANK.NS': 1.25 }
    );
    assert.equal(stress.length, 3);
    assert.equal(stress[0].impactINR, -25_000); // 2,00,000 * -10% * 1.25
    assert.equal(stress[1].impactINR, -13_000); // 2,00,000 * -6.5% banking sensitivity
    assert.equal(stress[2].impactINR, -30_000); // 2,00,000 * -15% top sector shock
  });
});
