import React, { useMemo, useState } from 'react';
import { Download } from 'lucide-react';
import type { MarketQuote, PortfolioState, ResearchReport } from '../../types';
import { formatINR, runPortfolioStressTests } from '../../utils/portfolio';

interface AnalyticsSlideProps {
  quote: MarketQuote | null;
  report: ResearchReport | null;
  portfolio: PortfolioState;
  livePrices: Record<string, number>;
  betas: Record<string, number>;
}

type AnalyticsTab = 'performance' | 'risk' | 'trends';

export const AnalyticsSlide: React.FC<AnalyticsSlideProps> = ({
  quote,
  report,
  portfolio,
  livePrices,
  betas,
}) => {
  const [tab, setTab] = useState<AnalyticsTab>('performance');

  const stressResults = useMemo(
    () => runPortfolioStressTests(portfolio, livePrices, betas),
    [portfolio, livePrices, betas]
  );

  const chartSvg = useMemo(() => {
    if (!quote || quote.history.length < 2) return null;
    const niftyMap = new Map(quote.niftyHistory.map((p) => [p.date, p.close]));
    const firstS = quote.history[0].close;
    const firstN = niftyMap.get(quote.history[0].date) ?? quote.niftyHistory[0]?.close ?? 1;
    let lastN = firstN;

    const pts = quote.history.map((h) => {
      const n = niftyMap.get(h.date) ?? lastN;
      lastN = n;
      return {
        date: h.date,
        stockPct: ((h.close - firstS) / firstS) * 100,
        niftyPct: ((n - firstN) / firstN) * 100,
      };
    });

    const w = 700;
    const h = 210;
    const padL = 46;
    const padR = 14;
    const padT = 16;
    const padB = 26;
    const pw = w - padL - padR;
    const ph = h - padT - padB;

    const allVals = pts.flatMap((p) => [p.stockPct, p.niftyPct]);
    const minV = Math.min(...allVals);
    const maxV = Math.max(...allVals);
    const span = maxV - minV || 1;
    const yMin = minV - span * 0.1;
    const yMax = maxV + span * 0.1;

    const toX = (i: number) => padL + (i / Math.max(1, pts.length - 1)) * pw;
    const toY = (v: number) => padT + ph - ((v - yMin) / (yMax - yMin)) * ph;

    const stockPath = pts
      .map((p, i) => `${i === 0 ? 'M' : 'L'} ${toX(i).toFixed(1)} ${toY(p.stockPct).toFixed(1)}`)
      .join(' ');
    const niftyPath = pts
      .map((p, i) => `${i === 0 ? 'M' : 'L'} ${toX(i).toFixed(1)} ${toY(p.niftyPct).toFixed(1)}`)
      .join(' ');

    return { w, h, padL, padR, padT, ph, pts, yMin, yMax, toX, toY, stockPath, niftyPath };
  }, [quote]);

  const handleExportReport = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      ticker: quote?.symbol,
      liveQuote: quote
        ? {
            price: quote.price,
            return1M: quote.metrics.return1M,
            return3M: quote.metrics.return3M,
            annualizedVol30D: quote.metrics.annualizedVol30D,
            beta: quote.metrics.betaEstimate,
          }
        : null,
      researchVerdict: report?.judgeVerdict ?? null,
      citationAudit: report?.citationAudit ?? null,
      stressTests: stressResults,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${quote?.shortSymbol || 'stocksense'}-analytics-report.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!quote) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-8 text-sm text-slate-500">
        Loading market analytics...
      </div>
    );
  }

  const annualizedApprox = quote.metrics.return3M * 4;
  const riskAdjRatio =
    quote.metrics.annualizedVol30D > 0
      ? (annualizedApprox / quote.metrics.annualizedVol30D).toFixed(2)
      : '0.00';

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div className="flex items-center gap-6 text-sm">
          {[
            { id: 'performance', label: 'Performance' },
            { id: 'risk', label: 'Risk Analysis' },
            { id: 'trends', label: 'Market Trends' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id as AnalyticsTab)}
              className={`pb-1.5 font-semibold border-b-2 transition-colors ${
                tab === t.id
                  ? 'border-[#3B5BDB] text-[#3B5BDB]'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={handleExportReport}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#3B5BDB] hover:bg-[#324DC2] rounded-lg transition-colors"
        >
          <Download className="w-3.5 h-3.5" /> Export Report
        </button>
      </div>

      {tab === 'performance' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                {quote.shortSymbol} vs NIFTY 50 (90-Day Indexed Performance)
              </h2>
              <div className="flex items-center gap-4 text-xs text-slate-600 mt-1">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3 h-0.5 bg-[#3B5BDB] inline-block" /> {quote.shortSymbol}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3 h-0.5 bg-slate-400 inline-block" /> NIFTY 50
                </span>
              </div>
            </div>
            <div className="px-3 py-1.5 rounded-lg bg-emerald-50 border border-emerald-200 text-right">
              <div className="font-mono text-sm font-bold text-emerald-800 tabular-nums">
                {quote.metrics.return3M >= 0 ? '+' : ''}
                {quote.metrics.return3M}% (3M)
              </div>
              <div className="font-mono text-[11px] text-emerald-700 tabular-nums">
                1M vs NIFTY: {quote.metrics.relative1M >= 0 ? '+' : ''}
                {quote.metrics.relative1M}%
              </div>
            </div>
          </div>

          {chartSvg && (
            <svg viewBox={`0 0 ${chartSvg.w} ${chartSvg.h}`} className="w-full h-52">
              {[0, 0.5, 1].map((t, i) => {
                const v = chartSvg.yMin + (chartSvg.yMax - chartSvg.yMin) * (1 - t);
                const y = chartSvg.padT + chartSvg.ph * t;
                return (
                  <g key={i}>
                    <line
                      x1={chartSvg.padL}
                      y1={y}
                      x2={chartSvg.w - chartSvg.padR}
                      y2={y}
                      stroke="#E2E8F0"
                      strokeDasharray="3 3"
                    />
                    <text
                      x={chartSvg.padL - 8}
                      y={y + 4}
                      textAnchor="end"
                      className="fill-slate-400 text-[10px] font-mono"
                    >
                      {v >= 0 ? '+' : ''}
                      {v.toFixed(1)}%
                    </text>
                  </g>
                );
              })}
              <path
                d={chartSvg.niftyPath}
                fill="none"
                stroke="#94A3B8"
                strokeWidth="2"
                strokeDasharray="4 3"
              />
              <path
                d={chartSvg.stockPath}
                fill="none"
                stroke="#3B5BDB"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          )}

          {/* 3-Metric Strip matching Slide 8 */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-slate-200 text-center">
            <div className="bg-slate-50 border border-slate-200 rounded-lg p-4">
              <div className="text-xs text-slate-500">3M Total Return</div>
              <div
                className={`font-mono text-xl font-bold tabular-nums mt-1 ${
                  quote.metrics.return3M >= 0 ? 'text-emerald-700' : 'text-red-700'
                }`}
              >
                {quote.metrics.return3M >= 0 ? '+' : ''}
                {quote.metrics.return3M}%
              </div>
            </div>
            <div className="bg-slate-50 border border-slate-200 rounded-lg p-4">
              <div className="text-xs text-slate-500">Return / Vol Ratio</div>
              <div className="font-mono text-xl font-bold text-slate-900 tabular-nums mt-1">
                {riskAdjRatio}
              </div>
            </div>
            <div className="bg-slate-50 border border-slate-200 rounded-lg p-4">
              <div className="text-xs text-slate-500">30D Volatility</div>
              <div className="font-mono text-xl font-bold text-slate-900 tabular-nums mt-1">
                {quote.metrics.annualizedVol30D}%
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === 'risk' && (
        <div className="space-y-4">
          <div className="text-sm font-semibold text-slate-900">
            Live Portfolio Stress Test Scenarios
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {stressResults.map((sc) => (
              <div key={sc.id} className="border border-slate-200 rounded-xl p-4 space-y-2">
                <div className="text-xs font-bold text-slate-900">{sc.name}</div>
                <p className="text-xs text-slate-600 leading-relaxed">{sc.description}</p>
                <div className="pt-2 border-t border-slate-100 flex justify-between text-xs">
                  <span className="text-slate-500">Projected Impact</span>
                  <span className="font-mono font-semibold text-red-700 tabular-nums">
                    {formatINR(sc.impactINR)} ({sc.impactPct.toFixed(2)}%)
                  </span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-slate-500">Drawdown Check</span>
                  <span
                    className={`font-mono font-semibold ${
                      sc.breachesDrawdownStop ? 'text-red-700' : 'text-emerald-700'
                    }`}
                  >
                    {sc.projectedDrawdownPct.toFixed(2)}%{' '}
                    {sc.breachesDrawdownStop ? 'Breach' : 'Contained'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'trends' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="border border-slate-200 rounded-xl p-5 space-y-2">
            <div className="text-xs font-semibold text-slate-500">Relative Momentum vs NIFTY 50</div>
            <div className="font-mono text-2xl font-bold text-slate-900 tabular-nums">
              {quote.metrics.relative1M >= 0 ? '+' : ''}
              {quote.metrics.relative1M}%
            </div>
            <p className="text-xs text-slate-600">
              {quote.shortSymbol} 1-month return ({quote.metrics.return1M}%) compared to NIFTY 50 (
              {quote.metrics.niftyReturn1M}%).
            </p>
          </div>
          <div className="border border-slate-200 rounded-xl p-5 space-y-2">
            <div className="text-xs font-semibold text-slate-500">90-Day Empirical Beta</div>
            <div className="font-mono text-2xl font-bold text-slate-900 tabular-nums">
              {quote.metrics.betaEstimate}x
            </div>
            <p className="text-xs text-slate-600">
              Sensitivity of {quote.shortSymbol} daily returns relative to NIFTY 50 index movements.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
