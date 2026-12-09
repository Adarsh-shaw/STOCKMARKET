import React, { useMemo, useState } from 'react';
import { CheckCircle2, ShieldAlert } from 'lucide-react';
import type { MarketQuote, PortfolioState } from '../../types';
import {
  RISK_LIMITS,
  computePortfolioSummary,
  formatINR,
} from '../../utils/portfolio';

interface PortfolioDonutSlideProps {
  portfolio: PortfolioState;
  activeQuote: MarketQuote | null;
  livePrices: Record<string, number>;
  onExecuteTrade: (side: 'BUY' | 'SELL', shares: number) => {
    message: string;
    rejected: boolean;
  };
  onOpenLedger: () => void;
}

const SLICE_COLORS = ['#3B5BDB', '#F59E0B', '#0EA5E9', '#10B981', '#8B5CF6', '#EC4899'];

export const PortfolioDonutSlide: React.FC<PortfolioDonutSlideProps> = ({
  portfolio,
  activeQuote,
  livePrices,
  onExecuteTrade,
  onOpenLedger,
}) => {
  const [side, setSide] = useState<'BUY' | 'SELL'>('BUY');
  const [sharesInput, setSharesInput] = useState<string>('40');
  const [feedback, setFeedback] = useState<{ message: string; rejected: boolean } | null>(null);
  const [optimizeNote, setOptimizeNote] = useState<string | null>(null);

  const summary = useMemo(
    () => computePortfolioSummary(portfolio, livePrices),
    [portfolio, livePrices]
  );

  const segments = useMemo(() => {
    const items: Array<{ label: string; value: number; pct: number; color: string }> = [];
    const total = Math.max(1, summary.totalValue);

    portfolio.positions.forEach((pos, idx) => {
      const val = pos.shares * (livePrices[pos.symbol] ?? pos.avgCost);
      items.push({
        label: pos.symbol.replace('.NS', ''),
        value: val,
        pct: (val / total) * 100,
        color: SLICE_COLORS[idx % SLICE_COLORS.length],
      });
    });

    items.push({
      label: 'Cash Reserve',
      value: portfolio.cash,
      pct: (portfolio.cash / total) * 100,
      color: '#CBD5E1',
    });

    const radius = 64;
    const circumference = 2 * Math.PI * radius;
    let offsetAcc = 0;

    return items.map((item) => {
      const dashLen = (item.pct / 100) * circumference;
      const strokeDasharray = `${dashLen.toFixed(2)} ${(circumference - dashLen).toFixed(2)}`;
      const strokeDashoffset = -offsetAcc;
      offsetAcc += dashLen;
      return { ...item, radius, strokeDasharray, strokeDashoffset };
    });
  }, [portfolio, livePrices, summary.totalValue]);

  const handleOrder = (e: React.FormEvent) => {
    e.preventDefault();
    const res = onExecuteTrade(side, Number(sharesInput));
    setFeedback(res);
  };

  const handleOptimizeCheck = () => {
    if (portfolio.positions.length === 0) {
      setOptimizeNote(
        'Portfolio is 100% cash. Add diversified NSE positions across at least 3 sectors (max 20% per stock, max 35% per sector, keeping 15% cash reserve).'
      );
      return;
    }
    if (summary.breaches.length > 0) {
      setOptimizeNote(`Risk adjustment advised: ${summary.breaches.join('; ')}.`);
      return;
    }
    setOptimizeNote(
      `Portfolio passes all risk checks: Max single stock is ${summary.maxPositionPct.toFixed(
        1
      )}% (limit 20%), top sector is ${summary.maxSectorPct.toFixed(
        1
      )}% (limit 35%), cash buffer is ${summary.cashPct.toFixed(1)}% (floor 15%).`
    );
  };

  const riskScoreLabel =
    summary.breaches.length > 0
      ? 'High'
      : summary.maxPositionPct > 16 || summary.cashPct < 20
      ? 'Moderate'
      : 'Low';

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Donut Allocation Card matching Slide 6 */}
        <section className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-slate-200">
            <div>
              <h1 className="text-xl font-bold text-slate-900">Your Paper Portfolio</h1>
              <p className="text-xs text-slate-500 mt-0.5">
                Live NSE mark-to-market allocation · Paper capital only
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenLedger}
              className="text-xs font-semibold text-indigo-700 hover:underline"
            >
              View Trade Ledger →
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 items-center gap-6">
            <div className="sm:col-span-6 flex justify-center">
              <div className="relative w-48 h-48 flex items-center justify-center">
                <svg viewBox="0 0 180 180" className="w-48 h-48 -rotate-90">
                  {segments.map((seg) => (
                    <circle
                      key={seg.label}
                      cx="90"
                      cy="90"
                      r={seg.radius}
                      fill="transparent"
                      stroke={seg.color}
                      strokeWidth="22"
                      strokeDasharray={seg.strokeDasharray}
                      strokeDashoffset={seg.strokeDashoffset}
                    />
                  ))}
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
                  <div className="font-mono text-base font-bold text-slate-900 tabular-nums">
                    {formatINR(summary.totalValue, true)}
                  </div>
                  <div className="text-[11px] text-slate-500">Total Equity</div>
                </div>
              </div>
            </div>

            <div className="sm:col-span-6 space-y-3">
              {segments.map((seg) => (
                <div key={seg.label} className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2.5">
                    <span
                      className="w-3 h-3 rounded-full shrink-0"
                      style={{ backgroundColor: seg.color }}
                    />
                    <span className="font-medium text-slate-800">{seg.label}</span>
                  </div>
                  <span className="font-mono font-semibold text-slate-900 tabular-nums">
                    {seg.pct.toFixed(1)}%
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* 3-Metric Guardrail Strip matching Slide 6 */}
          <div className="grid grid-cols-3 gap-4 pt-4 border-t border-slate-200 text-center">
            <div className="bg-slate-50 border border-slate-200 rounded-lg p-3">
              <div className="text-[11px] text-slate-500">Max Drawdown</div>
              <div className="font-mono text-base font-bold text-slate-900 tabular-nums mt-0.5">
                -{summary.drawdownFromStartPct.toFixed(1)}%
              </div>
            </div>
            <div className="bg-slate-50 border border-slate-200 rounded-lg p-3">
              <div className="text-[11px] text-slate-500">Top Sector</div>
              <div className="font-mono text-base font-bold text-slate-900 tabular-nums mt-0.5">
                {summary.maxSectorPct.toFixed(1)}% / {RISK_LIMITS.MAX_SECTOR_PCT}%
              </div>
            </div>
            <div className="bg-slate-50 border border-slate-200 rounded-lg p-3">
              <div className="text-[11px] text-slate-500">Risk Score</div>
              <div
                className={`font-mono text-base font-bold mt-0.5 ${
                  riskScoreLabel === 'High'
                    ? 'text-red-700'
                    : riskScoreLabel === 'Moderate'
                    ? 'text-amber-700'
                    : 'text-emerald-700'
                }`}
              >
                {riskScoreLabel}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={handleOptimizeCheck}
            className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-[#3B5BDB] hover:bg-[#324DC2] rounded-lg transition-colors"
          >
            Optimize &amp; Audit Portfolio Risk →
          </button>

          {optimizeNote && (
            <div className="text-xs text-slate-700 bg-indigo-50/70 border border-indigo-200 rounded-lg px-4 py-3 flex items-start gap-2">
              {summary.breaches.length > 0 ? (
                <ShieldAlert className="w-4 h-4 text-red-700 shrink-0 mt-0.5" />
              ) : (
                <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
              )}
              <span>{optimizeNote}</span>
            </div>
          )}
        </section>

        {/* Right: Quick Risk-Checked Trade Simulator */}
        <section className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <div className="pb-4 border-b border-slate-200">
            <h2 className="text-base font-bold text-slate-900">
              Add Paper Position {activeQuote ? `· ${activeQuote.shortSymbol}` : ''}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Hard caps: 20% single stock · 35% sector · 15% cash reserve
            </p>
          </div>

          {activeQuote ? (
            <form onSubmit={handleOrder} className="space-y-4">
              <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-lg">
                {(['BUY', 'SELL'] as const).map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setSide(s)}
                    className={`py-2 text-xs font-semibold rounded-md transition-colors ${
                      side === s
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Shares ({activeQuote.companyName})
                </label>
                <input
                  type="number"
                  min={1}
                  max={10000}
                  value={sharesInput}
                  onChange={(e) => setSharesInput(e.target.value)}
                  className="w-full px-3 py-2 text-sm font-mono border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600"
                />
              </div>

              <div className="bg-slate-50 border border-slate-200 rounded-lg p-3.5 space-y-1.5 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-500">Live NSE Price</span>
                  <span className="font-mono font-semibold text-slate-900">
                    {formatINR(activeQuote.price)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Estimated Order Value</span>
                  <span className="font-mono font-semibold text-slate-900">
                    {formatINR((Number(sharesInput) || 0) * activeQuote.price)}
                  </span>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 px-4 text-xs font-semibold text-white bg-[#0B1437] hover:bg-[#16245C] rounded-lg transition-colors"
              >
                Execute Risk-Checked {side}
              </button>

              {feedback && (
                <div
                  className={`text-xs rounded-lg p-3 border ${
                    feedback.rejected
                      ? 'bg-red-50 border-red-200 text-red-800'
                      : 'bg-emerald-50 border-emerald-200 text-emerald-800'
                  }`}
                >
                  {feedback.message}
                </div>
              )}
            </form>
          ) : (
            <div className="text-xs text-slate-500">Loading active ticker quote...</div>
          )}
        </section>
      </div>
    </div>
  );
};
