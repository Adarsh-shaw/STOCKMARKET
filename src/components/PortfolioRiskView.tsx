import React, { useState } from 'react';
import { AlertTriangle, RotateCcw, ShieldCheck } from 'lucide-react';
import type { MarketQuote, PortfolioState } from '../types';
import {
  RISK_LIMITS,
  computePortfolioSummary,
  formatINR,
  runPortfolioStressTests,
} from '../utils/portfolio';

interface PortfolioRiskViewProps {
  portfolio: PortfolioState;
  activeQuote: MarketQuote | null;
  livePrices: Record<string, number>;
  betas: Record<string, number>;
  onExecuteTrade: (side: 'BUY' | 'SELL', shares: number) => {
    message: string;
    rejected: boolean;
  };
  onResetPortfolio: () => void;
  onSelectSymbol: (symbol: string) => void;
}

export const PortfolioRiskView: React.FC<PortfolioRiskViewProps> = ({
  portfolio,
  activeQuote,
  livePrices,
  betas,
  onExecuteTrade,
  onResetPortfolio,
  onSelectSymbol,
}) => {
  const [side, setSide] = useState<'BUY' | 'SELL'>('BUY');
  const [sharesInput, setSharesInput] = useState<string>('50');
  const [tradeFeedback, setTradeFeedback] = useState<{
    message: string;
    rejected: boolean;
  } | null>(null);

  const summary = computePortfolioSummary(portfolio, livePrices);
  const stressResults = runPortfolioStressTests(portfolio, livePrices, betas);

  const handleOrderSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const shares = Number(sharesInput);
    const res = onExecuteTrade(side, shares);
    setTradeFeedback(res);
  };

  const guardrails = [
    {
      label: 'Max Single Position',
      limit: `${RISK_LIMITS.MAX_SINGLE_POSITION_PCT}%`,
      current: `${summary.maxPositionPct.toFixed(1)}% (${summary.maxPositionSymbol})`,
      ratio: Math.min(100, (summary.maxPositionPct / RISK_LIMITS.MAX_SINGLE_POSITION_PCT) * 100),
      ok: summary.maxPositionPct <= RISK_LIMITS.MAX_SINGLE_POSITION_PCT + 0.1,
    },
    {
      label: 'Max Sector Exposure',
      limit: `${RISK_LIMITS.MAX_SECTOR_PCT}%`,
      current: `${summary.maxSectorPct.toFixed(1)}% (${summary.maxSectorName})`,
      ratio: Math.min(100, (summary.maxSectorPct / RISK_LIMITS.MAX_SECTOR_PCT) * 100),
      ok: summary.maxSectorPct <= RISK_LIMITS.MAX_SECTOR_PCT + 0.1,
    },
    {
      label: 'Min Cash Buffer',
      limit: `≥ ${RISK_LIMITS.MIN_CASH_RESERVE_PCT}%`,
      current: `${summary.cashPct.toFixed(1)}%`,
      ratio: Math.min(100, summary.cashPct),
      ok: summary.cashPct >= RISK_LIMITS.MIN_CASH_RESERVE_PCT - 0.1,
    },
    {
      label: 'Drawdown Stop Limit',
      limit: `< ${RISK_LIMITS.MAX_DRAWDOWN_LIMIT_PCT}%`,
      current: `${summary.drawdownFromStartPct.toFixed(2)}%`,
      ratio: Math.min(100, (summary.drawdownFromStartPct / RISK_LIMITS.MAX_DRAWDOWN_LIMIT_PCT) * 100),
      ok: summary.drawdownFromStartPct < RISK_LIMITS.MAX_DRAWDOWN_LIMIT_PCT,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Portfolio Summary Strip */}
      <section className="bg-white border border-slate-200 rounded-lg p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-slate-200">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Risk-Managed Paper Portfolio (Simulated INR)
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Starting paper capital ₹10,00,000 · Hard limits enforced before every order
            </p>
          </div>
          <button
            type="button"
            onClick={onResetPortfolio}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reset Paper Account
          </button>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 pt-5">
          <div>
            <div className="text-xs text-slate-500 mb-1">Total Paper Equity</div>
            <div className="font-mono text-xl font-semibold text-slate-900 tabular-nums">
              {formatINR(summary.totalValue)}
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500 mb-1">Available Cash</div>
            <div className="font-mono text-xl font-semibold text-slate-900 tabular-nums">
              {formatINR(summary.cash)}{' '}
              <span className="text-xs font-normal text-slate-500">
                ({summary.cashPct.toFixed(1)}%)
              </span>
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500 mb-1">Invested Value</div>
            <div className="font-mono text-xl font-semibold text-slate-900 tabular-nums">
              {formatINR(summary.investedMarketValue)}
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500 mb-1">Unrealized MTM P&amp;L</div>
            <div
              className={`font-mono text-xl font-semibold tabular-nums ${
                summary.unrealizedPnl >= 0 ? 'text-emerald-700' : 'text-red-700'
              }`}
            >
              {summary.unrealizedPnl >= 0 ? '+' : ''}
              {formatINR(summary.unrealizedPnl)}
            </div>
          </div>
        </div>
      </section>

      {/* Risk Guardrails + Paper Order Ticket */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-200">
            <h3 className="text-sm font-semibold text-slate-900">Portfolio Guardrail Limits</h3>
            {summary.breaches.length === 0 ? (
              <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
                <ShieldCheck className="w-3.5 h-3.5" /> All Limits Nominal
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-xs font-medium text-red-700">
                <AlertTriangle className="w-3.5 h-3.5" /> Limit Breach
              </span>
            )}
          </div>

          <div className="space-y-4">
            {guardrails.map((g) => (
              <div key={g.label} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-700">
                    {g.label} <span className="text-slate-400">({g.limit})</span>
                  </span>
                  <span
                    className={`font-mono font-medium tabular-nums ${
                      g.ok ? 'text-slate-800' : 'text-red-700'
                    }`}
                  >
                    {g.current}
                  </span>
                </div>
                <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full ${g.ok ? 'bg-blue-700' : 'bg-red-600'}`}
                    style={{ width: `${Math.max(4, g.ratio)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
          <div className="pb-3 border-b border-slate-200">
            <h3 className="text-sm font-semibold text-slate-900">
              Simulate Paper Trade {activeQuote ? `· ${activeQuote.shortSymbol}` : ''}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Orders exceeding 20% single-stock, 35% sector, or 15% cash limits are automatically
              capped or blocked.
            </p>
          </div>

          {activeQuote ? (
            <form onSubmit={handleOrderSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Side</label>
                  <div className="grid grid-cols-2 gap-1 p-0.5 bg-slate-100 rounded-md">
                    {(['BUY', 'SELL'] as const).map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setSide(opt)}
                        className={`py-1.5 text-xs font-medium rounded transition-colors ${
                          side === opt
                            ? 'bg-white text-slate-900 shadow-xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="paper-shares-input"
                    className="block text-xs font-medium text-slate-600 mb-1"
                  >
                    Quantity (Shares)
                  </label>
                  <input
                    id="paper-shares-input"
                    type="number"
                    min={1}
                    max={10000}
                    value={sharesInput}
                    onChange={(e) => setSharesInput(e.target.value)}
                    className="w-full px-3 py-1.5 text-sm font-mono border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between text-xs text-slate-600 bg-slate-50 border border-slate-200 rounded-md px-3 py-2">
                <span>
                  Live NSE Price:{' '}
                  <strong className="font-mono text-slate-900">
                    {formatINR(activeQuote.price)}
                  </strong>
                </span>
                <span>
                  Est. Order:{' '}
                  <strong className="font-mono text-slate-900">
                    {formatINR((Number(sharesInput) || 0) * activeQuote.price)}
                  </strong>
                </span>
              </div>

              <button
                type="submit"
                className="w-full py-2 px-4 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-md transition-colors"
              >
                Submit Risk-Checked Paper {side}
              </button>

              {tradeFeedback && (
                <div
                  className={`text-xs rounded-md px-3 py-2 border ${
                    tradeFeedback.rejected
                      ? 'bg-red-50 border-red-200 text-red-800'
                      : 'bg-emerald-50 border-emerald-200 text-emerald-800'
                  }`}
                >
                  {tradeFeedback.message}
                </div>
              )}
            </form>
          ) : (
            <div className="text-xs text-slate-500">Select an NSE stock to simulate paper trades.</div>
          )}
        </section>
      </div>

      {/* Stress Test Panel */}
      <section className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
        <div className="pb-3 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-semibold text-slate-900">Portfolio Stress Tests</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Deterministic beta &amp; sector sensitivity shocks against your current paper positions
            </p>
          </div>
          <span className="text-xs font-mono text-slate-500">
            Stop Limit: {RISK_LIMITS.MAX_DRAWDOWN_LIMIT_PCT}%
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {stressResults.map((sc) => (
            <div key={sc.id} className="border border-slate-200 rounded-md p-4 space-y-2">
              <div className="text-xs font-semibold text-slate-900">{sc.name}</div>
              <p className="text-[11px] text-slate-600 leading-relaxed">{sc.description}</p>
              <div className="pt-2 border-t border-slate-100 flex items-baseline justify-between">
                <span className="text-xs text-slate-500">Projected Impact</span>
                <span className="font-mono text-sm font-semibold text-red-700 tabular-nums">
                  {formatINR(sc.impactINR)} ({sc.impactPct.toFixed(2)}%)
                </span>
              </div>
              <div className="flex items-baseline justify-between text-xs">
                <span className="text-slate-500">Projected Drawdown</span>
                <span
                  className={`font-mono font-medium tabular-nums ${
                    sc.breachesDrawdownStop ? 'text-red-700' : 'text-slate-800'
                  }`}
                >
                  {sc.projectedDrawdownPct.toFixed(2)}%{' '}
                  {sc.breachesDrawdownStop ? '(Breaches Stop)' : '(Contained)'}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Holdings & Trade Log */}
      <section className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-200">
          <h3 className="text-sm font-semibold text-slate-900">Paper Holdings</h3>
        </div>
        {portfolio.positions.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">
            No active paper positions yet. Execute a risk-checked trade above or directly from the
            Judge Verdict on the Research Desk.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-xs text-slate-500 bg-slate-50">
                  <th className="py-2.5 px-4 font-medium">Ticker</th>
                  <th className="py-2.5 px-4 font-medium">Sector</th>
                  <th className="py-2.5 px-4 font-medium text-right">Shares</th>
                  <th className="py-2.5 px-4 font-medium text-right">Avg Cost</th>
                  <th className="py-2.5 px-4 font-medium text-right">Live Price</th>
                  <th className="py-2.5 px-4 font-medium text-right">Weight</th>
                  <th className="py-2.5 px-4 font-medium text-right">Unrealized P&amp;L</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-xs">
                {portfolio.positions.map((pos) => {
                  const mark = livePrices[pos.symbol] ?? pos.avgCost;
                  const val = pos.shares * mark;
                  const pnl = (mark - pos.avgCost) * pos.shares;
                  const weight = summary.totalValue > 0 ? (val / summary.totalValue) * 100 : 0;

                  return (
                    <tr
                      key={pos.symbol}
                      onClick={() => onSelectSymbol(pos.symbol)}
                      className="hover:bg-slate-50 cursor-pointer transition-colors"
                    >
                      <td className="py-3 px-4 font-mono font-semibold text-blue-800">
                        {pos.symbol.replace('.NS', '')}
                      </td>
                      <td className="py-3 px-4 text-slate-600">{pos.sector}</td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums">{pos.shares}</td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums">
                        {formatINR(pos.avgCost)}
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums">
                        {formatINR(mark)}
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums">
                        {weight.toFixed(1)}%
                      </td>
                      <td
                        className={`py-3 px-4 text-right font-mono font-medium tabular-nums ${
                          pnl >= 0 ? 'text-emerald-700' : 'text-red-700'
                        }`}
                      >
                        {pnl >= 0 ? '+' : ''}
                        {formatINR(pnl)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {portfolio.trades.length > 0 && (
        <section className="bg-white border border-slate-200 rounded-lg overflow-hidden">
          <div className="px-5 py-3.5 border-b border-slate-200">
            <h3 className="text-sm font-semibold text-slate-900">Paper Trade Audit Log</h3>
          </div>
          <div className="divide-y divide-slate-200">
            {portfolio.trades.slice(0, 10).map((t) => (
              <div
                key={t.id}
                className="px-5 py-3 flex flex-wrap items-center justify-between gap-2 text-xs"
              >
                <div className="flex items-center gap-2">
                  <span
                    className={`font-mono font-semibold ${
                      t.side === 'BUY' ? 'text-emerald-700' : 'text-red-700'
                    }`}
                  >
                    {t.side}
                  </span>
                  <span className="font-mono font-semibold text-slate-900">
                    {t.shares} {t.symbol.replace('.NS', '')}
                  </span>
                  <span className="text-slate-500">@ {formatINR(t.price)}</span>
                  <span className="text-slate-400">·</span>
                  <span className="text-slate-600">{t.note}</span>
                </div>
                <div className="font-mono text-slate-500">
                  {new Date(t.timestamp).toLocaleTimeString('en-IN')}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
