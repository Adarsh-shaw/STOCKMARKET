import type { MarketQuote, PaperPosition, PaperTrade, PortfolioState } from '../types';

export const RISK_LIMITS = {
  STARTING_CAPITAL: 1_000_000, // INR 10,00,000
  MAX_SINGLE_POSITION_PCT: 20,
  MAX_SECTOR_PCT: 35,
  MIN_CASH_RESERVE_PCT: 15,
  MAX_DRAWDOWN_LIMIT_PCT: 10,
};

const STORAGE_KEY = 'pramana_paper_portfolio_v1';

export function getInitialPortfolio(): PortfolioState {
  if (typeof window !== 'undefined') {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as PortfolioState;
        if (parsed && typeof parsed.cash === 'number' && Array.isArray(parsed.positions)) {
          return parsed;
        }
      }
    } catch {
      // Ignore storage parse failure and return default
    }
  }
  return {
    startingCapital: RISK_LIMITS.STARTING_CAPITAL,
    cash: RISK_LIMITS.STARTING_CAPITAL,
    positions: [],
    trades: [],
  };
}

export function savePortfolio(state: PortfolioState): void {
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }
}

export function formatINR(value: number, compact = false): string {
  if (!Number.isFinite(value)) return '₹0.00';
  if (compact && Math.abs(value) >= 100000) {
    return `₹${(value / 100000).toFixed(2)}L`;
  }
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
    minimumFractionDigits: 2,
  }).format(value);
}

export interface PortfolioMetricsSummary {
  totalValue: number;
  investedMarketValue: number;
  cash: number;
  cashPct: number;
  unrealizedPnl: number;
  unrealizedPnlPct: number;
  drawdownFromStartPct: number;
  maxPositionPct: number;
  maxPositionSymbol: string;
  sectorExposures: Array<{ sector: string; value: number; pct: number }>;
  maxSectorPct: number;
  maxSectorName: string;
  breaches: string[];
}

export function computePortfolioSummary(
  portfolio: PortfolioState,
  livePrices: Record<string, number>
): PortfolioMetricsSummary {
  let investedMarketValue = 0;
  let costBasisTotal = 0;

  const positionValues = portfolio.positions.map((pos) => {
    const markPrice = livePrices[pos.symbol] ?? pos.avgCost;
    const marketValue = pos.shares * markPrice;
    investedMarketValue += marketValue;
    costBasisTotal += pos.shares * pos.avgCost;
    return { ...pos, markPrice, marketValue };
  });

  const totalValue = portfolio.cash + investedMarketValue;
  const cashPct = totalValue > 0 ? (portfolio.cash / totalValue) * 100 : 100;
  const unrealizedPnl = investedMarketValue - costBasisTotal;
  const unrealizedPnlPct = costBasisTotal > 0 ? (unrealizedPnl / costBasisTotal) * 100 : 0;
  const drawdownFromStartPct =
    totalValue < portfolio.startingCapital
      ? ((portfolio.startingCapital - totalValue) / portfolio.startingCapital) * 100
      : 0;

  let maxPositionPct = 0;
  let maxPositionSymbol = '—';
  const sectorMap = new Map<string, number>();

  for (const pos of positionValues) {
    const pct = totalValue > 0 ? (pos.marketValue / totalValue) * 100 : 0;
    if (pct > maxPositionPct) {
      maxPositionPct = pct;
      maxPositionSymbol = pos.symbol.replace('.NS', '');
    }
    sectorMap.set(pos.sector, (sectorMap.get(pos.sector) ?? 0) + pos.marketValue);
  }

  const sectorExposures = Array.from(sectorMap.entries())
    .map(([sector, value]) => ({
      sector,
      value,
      pct: totalValue > 0 ? (value / totalValue) * 100 : 0,
    }))
    .sort((a, b) => b.pct - a.pct);

  const maxSectorPct = sectorExposures[0]?.pct ?? 0;
  const maxSectorName = sectorExposures[0]?.sector ?? '—';

  const breaches: string[] = [];
  if (maxPositionPct > RISK_LIMITS.MAX_SINGLE_POSITION_PCT + 0.1) {
    breaches.push(
      `Single position ${maxPositionSymbol} (${maxPositionPct.toFixed(1)}%) exceeds ${RISK_LIMITS.MAX_SINGLE_POSITION_PCT}% cap`
    );
  }
  if (maxSectorPct > RISK_LIMITS.MAX_SECTOR_PCT + 0.1) {
    breaches.push(
      `Sector ${maxSectorName} (${maxSectorPct.toFixed(1)}%) exceeds ${RISK_LIMITS.MAX_SECTOR_PCT}% cap`
    );
  }
  if (cashPct < RISK_LIMITS.MIN_CASH_RESERVE_PCT - 0.1) {
    breaches.push(
      `Cash reserve (${cashPct.toFixed(1)}%) is below ${RISK_LIMITS.MIN_CASH_RESERVE_PCT}% floor`
    );
  }
  if (drawdownFromStartPct >= RISK_LIMITS.MAX_DRAWDOWN_LIMIT_PCT) {
    breaches.push(
      `Drawdown (${drawdownFromStartPct.toFixed(1)}%) reached ${RISK_LIMITS.MAX_DRAWDOWN_LIMIT_PCT}% stop threshold`
    );
  }

  return {
    totalValue,
    investedMarketValue,
    cash: portfolio.cash,
    cashPct,
    unrealizedPnl,
    unrealizedPnlPct,
    drawdownFromStartPct,
    maxPositionPct,
    maxPositionSymbol,
    sectorExposures,
    maxSectorPct,
    maxSectorName,
    breaches,
  };
}

export function executeRiskCheckedPaperTrade(params: {
  portfolio: PortfolioState;
  quote: MarketQuote;
  side: 'BUY' | 'SELL';
  requestedShares: number;
  livePrices: Record<string, number>;
  lastProbability?: number;
  lastDirection?: string;
}): {
  nextPortfolio: PortfolioState;
  executedTrade?: PaperTrade;
  message: string;
  rejected: boolean;
} {
  const { portfolio, quote, side, requestedShares, livePrices, lastProbability, lastDirection } =
    params;

  const sharesWanted = Math.floor(requestedShares);
  if (sharesWanted <= 0) {
    return {
      nextPortfolio: portfolio,
      message: 'Enter at least 1 share to simulate a paper trade.',
      rejected: true,
    };
  }

  const price = quote.price;
  if (side === 'SELL') {
    const existing = portfolio.positions.find((p) => p.symbol === quote.symbol);
    if (!existing || existing.shares <= 0) {
      return {
        nextPortfolio: portfolio,
        message: `No existing paper holding in ${quote.shortSymbol} to sell.`,
        rejected: true,
      };
    }

    const sellShares = Math.min(sharesWanted, existing.shares);
    const proceeds = Number((sellShares * price).toFixed(2));
    const remainingShares = existing.shares - sellShares;
    const nextPositions: PaperPosition[] =
      remainingShares > 0
        ? portfolio.positions.map((p) =>
            p.symbol === quote.symbol ? { ...p, shares: remainingShares } : p
          )
        : portfolio.positions.filter((p) => p.symbol !== quote.symbol);

    const trade: PaperTrade = {
      id: `tr_${Date.now()}`,
      timestamp: new Date().toISOString(),
      symbol: quote.symbol,
      companyName: quote.companyName,
      sector: quote.sector,
      side: 'SELL',
      shares: sellShares,
      price,
      totalValue: proceeds,
      riskChecked: true,
      note:
        sellShares < sharesWanted
          ? `Capped sell to available ${sellShares} shares.`
          : 'Paper sell executed.',
    };

    const nextPortfolio: PortfolioState = {
      ...portfolio,
      cash: Number((portfolio.cash + proceeds).toFixed(2)),
      positions: nextPositions,
      trades: [trade, ...portfolio.trades],
    };
    savePortfolio(nextPortfolio);
    return { nextPortfolio, executedTrade: trade, message: trade.note, rejected: false };
  }

  // BUY with deterministic risk limits
  const summary = computePortfolioSummary(portfolio, { ...livePrices, [quote.symbol]: price });
  if (summary.drawdownFromStartPct >= RISK_LIMITS.MAX_DRAWDOWN_LIMIT_PCT) {
    return {
      nextPortfolio: portfolio,
      message: `Buy blocked: Portfolio drawdown (${summary.drawdownFromStartPct.toFixed(
        1
      )}%) reached the ${RISK_LIMITS.MAX_DRAWDOWN_LIMIT_PCT}% stop limit.`,
      rejected: true,
    };
  }

  const existingPos = portfolio.positions.find((p) => p.symbol === quote.symbol);
  const existingPosVal = existingPos ? existingPos.shares * price : 0;
  const maxPosVal = (RISK_LIMITS.MAX_SINGLE_POSITION_PCT / 100) * summary.totalValue;
  const posHeadroomVal = Math.max(0, maxPosVal - existingPosVal);

  const existingSectorVal = portfolio.positions
    .filter((p) => p.sector === quote.sector)
    .reduce((sum, p) => sum + p.shares * (p.symbol === quote.symbol ? price : livePrices[p.symbol] ?? p.avgCost), 0);
  const maxSectorVal = (RISK_LIMITS.MAX_SECTOR_PCT / 100) * summary.totalValue;
  const sectorHeadroomVal = Math.max(0, maxSectorVal - existingSectorVal);

  const minCashVal = (RISK_LIMITS.MIN_CASH_RESERVE_PCT / 100) * summary.totalValue;
  const cashHeadroomVal = Math.max(0, portfolio.cash - minCashVal);

  const maxAllowedSpend = Math.min(posHeadroomVal, sectorHeadroomVal, cashHeadroomVal);
  const maxAllowedShares = Math.floor(maxAllowedSpend / price);

  if (maxAllowedShares <= 0) {
    const reasons: string[] = [];
    if (posHeadroomVal < price) reasons.push(`20% single-stock cap reached for ${quote.shortSymbol}`);
    if (sectorHeadroomVal < price) reasons.push(`35% sector cap reached for ${quote.sector}`);
    if (cashHeadroomVal < price) reasons.push('15% minimum cash buffer reached');
    return {
      nextPortfolio: portfolio,
      message: `Buy blocked by Risk Engine: ${reasons.join('; ')}.`,
      rejected: true,
    };
  }

  const actualShares = Math.min(sharesWanted, maxAllowedShares);
  const totalCost = Number((actualShares * price).toFixed(2));
  const wasCapped = actualShares < sharesWanted;

  let nextPositions: PaperPosition[];
  if (existingPos) {
    const newTotalShares = existingPos.shares + actualShares;
    const newAvgCost = Number(
      ((existingPos.shares * existingPos.avgCost + totalCost) / newTotalShares).toFixed(2)
    );
    nextPositions = portfolio.positions.map((p) =>
      p.symbol === quote.symbol
        ? {
            ...p,
            shares: newTotalShares,
            avgCost: newAvgCost,
            lastProbability: lastProbability ?? p.lastProbability,
            lastDirection: lastDirection ?? p.lastDirection,
          }
        : p
    );
  } else {
    nextPositions = [
      ...portfolio.positions,
      {
        symbol: quote.symbol,
        companyName: quote.companyName,
        sector: quote.sector,
        shares: actualShares,
        avgCost: price,
        lastProbability,
        lastDirection,
      },
    ];
  }

  const note = wasCapped
    ? `Order risk-capped from ${sharesWanted} to ${actualShares} shares to honor position/sector/cash limits.`
    : `Executed ${actualShares} shares within all portfolio risk guardrails.`;

  const trade: PaperTrade = {
    id: `tr_${Date.now()}`,
    timestamp: new Date().toISOString(),
    symbol: quote.symbol,
    companyName: quote.companyName,
    sector: quote.sector,
    side: 'BUY',
    shares: actualShares,
    price,
    totalValue: totalCost,
    riskChecked: true,
    cappedFromShares: wasCapped ? sharesWanted : undefined,
    note,
  };

  const nextPortfolio: PortfolioState = {
    ...portfolio,
    cash: Number((portfolio.cash - totalCost).toFixed(2)),
    positions: nextPositions,
    trades: [trade, ...portfolio.trades],
  };
  savePortfolio(nextPortfolio);

  return { nextPortfolio, executedTrade: trade, message: note, rejected: false };
}

export interface StressScenarioResult {
  id: string;
  name: string;
  description: string;
  impactINR: number;
  impactPct: number;
  projectedTotalValue: number;
  projectedDrawdownPct: number;
  breachesDrawdownStop: boolean;
}

export function runPortfolioStressTests(
  portfolio: PortfolioState,
  livePrices: Record<string, number>,
  betas: Record<string, number>
): StressScenarioResult[] {
  const summary = computePortfolioSummary(portfolio, livePrices);
  const totalVal = Math.max(1, summary.totalValue);

  // Scenario 1: -10% NIFTY 50 Crash (weighted by position beta, default 1.0)
  let crashImpact = 0;
  for (const pos of portfolio.positions) {
    const val = pos.shares * (livePrices[pos.symbol] ?? pos.avgCost);
    const beta = betas[pos.symbol] ?? 1.0;
    crashImpact += val * (-0.1 * beta);
  }

  // Scenario 2: +50 bps RBI Surprise Rate Hike (Financials/Infra -6.5%, Telecom/Energy -3%, IT/Pharma/Staples -1.5%)
  let rateHikeImpact = 0;
  for (const pos of portfolio.positions) {
    const val = pos.shares * (livePrices[pos.symbol] ?? pos.avgCost);
    const sectorShock =
      pos.sector.includes('Bank') || pos.sector.includes('Industrials')
        ? -0.065
        : pos.sector.includes('IT') || pos.sector.includes('Pharma') || pos.sector.includes('Consumer')
        ? -0.015
        : -0.03;
    rateHikeImpact += val * sectorShock;
  }

  // Scenario 3: Largest Sector -15% Shock
  const topSector = summary.maxSectorName;
  let sectorCrashImpact = 0;
  for (const pos of portfolio.positions) {
    const val = pos.shares * (livePrices[pos.symbol] ?? pos.avgCost);
    if (pos.sector === topSector) {
      sectorCrashImpact += val * -0.15;
    } else {
      sectorCrashImpact += val * -0.025;
    }
  }

  const scenarios = [
    {
      id: 'nifty-10',
      name: 'NIFTY 50 Market Selloff (-10%)',
      description: 'Broad equity drawdown scaled by each holding’s 90-day empirical beta vs NIFTY 50.',
      impactINR: crashImpact,
    },
    {
      id: 'rbi-hike',
      name: 'RBI Surprise +50 bps Rate Hike',
      description: 'Higher sensitivity for Banking/Infrastructure (-6.5%) vs defensive IT/Staples/Pharma (-1.5%).',
      impactINR: rateHikeImpact,
    },
    {
      id: 'sector-shock',
      name: `Top Sector Drawdown (${topSector === '—' ? 'Primary Sector' : topSector} -15%)`,
      description: 'Concentrated shock to your largest sector exposure with -2.5% spillover elsewhere.',
      impactINR: sectorCrashImpact,
    },
  ];

  return scenarios.map((s) => {
    const projectedTotalValue = Math.max(0, summary.totalValue + s.impactINR);
    const impactPct = (s.impactINR / totalVal) * 100;
    const projectedDrawdownPct =
      projectedTotalValue < portfolio.startingCapital
        ? ((portfolio.startingCapital - projectedTotalValue) / portfolio.startingCapital) * 100
        : 0;
    return {
      ...s,
      impactPct,
      projectedTotalValue,
      projectedDrawdownPct,
      breachesDrawdownStop: projectedDrawdownPct >= RISK_LIMITS.MAX_DRAWDOWN_LIMIT_PCT,
    };
  });
}
