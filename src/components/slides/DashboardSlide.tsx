import React from 'react';
import { ArrowRight, ShieldCheck, TrendingDown, TrendingUp } from 'lucide-react';
import type { MarketIndexQuote, ResearchReport, WatchlistItem } from '../../types';

interface DashboardSlideProps {
  indices: MarketIndexQuote[];
  watchlist: WatchlistItem[];
  watchlistLoading: boolean;
  selectedSymbol: string;
  reportsBySymbol: Record<string, ResearchReport>;
  onSelectSymbolAndOpen: (symbol: string) => void;
  onStartResearch: () => void;
}

export const DashboardSlide: React.FC<DashboardSlideProps> = ({
  indices,
  watchlist,
  watchlistLoading,
  selectedSymbol,
  reportsBySymbol,
  onSelectSymbolAndOpen,
  onStartResearch,
}) => {
  return (
    <div className="space-y-6">
      {/* Hero Split Banner */}
      <section className="rounded-2xl overflow-hidden bg-gradient-to-r from-[#0B1437] via-[#17286A] to-[#2643A8] text-white border border-indigo-900/40">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-7 p-7 lg:p-9 flex flex-col justify-between gap-6">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-3 text-xs text-indigo-200">
                <span className="inline-flex items-center gap-1.5 font-medium">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" /> Verified Sources
                </span>
                <span aria-hidden="true">·</span>
                <span>Live NSE Market Feed</span>
                <span aria-hidden="true">·</span>
                <span>Manipulation Shield Active</span>
              </div>

              <h1 className="text-3xl lg:text-4xl font-bold tracking-tight leading-tight text-balance">
                Smarter Research. Better Investments.
              </h1>
              <p className="text-sm text-indigo-100/90 max-w-xl leading-relaxed">
                Get multi-agent AI research backed by live Indian NSE data, verbatim filing
                citations, prompt-injection defense, and risk-managed paper portfolios.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onStartResearch}
                className="px-5 py-2.5 text-sm font-semibold text-white bg-[#3B5BDB] hover:bg-[#324DC2] border border-indigo-300/30 rounded-lg transition-colors inline-flex items-center gap-2 whitespace-nowrap"
              >
                <span>Start Research on {selectedSymbol.replace('.NS', '')}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <span className="text-xs text-indigo-200">
                Educational paper research · Real-time NSE quotes
              </span>
            </div>
          </div>

          {/* Mumbai Financial Skyline & Live Trend Vector Panel */}
          <div className="lg:col-span-5 bg-[#0A1130]/55 p-6 flex items-end justify-center relative overflow-hidden">
            <svg viewBox="0 0 380 200" className="w-full h-44 lg:h-full" aria-hidden="true">
              <defs>
                <linearGradient id="skylineGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#60A5FA" stopOpacity="0.65" />
                  <stop offset="100%" stopColor="#1E3A8A" stopOpacity="0.15" />
                </linearGradient>
              </defs>
              {/* Subtle grid */}
              <g stroke="rgba(148,163,184,0.14)" strokeWidth="1">
                <line x1="0" y1="50" x2="380" y2="50" />
                <line x1="0" y1="100" x2="380" y2="100" />
                <line x1="0" y1="150" x2="380" y2="150" />
              </g>
              {/* Stylized modern BKC towers */}
              <rect x="28" y="88" width="32" height="102" rx="3" fill="url(#skylineGrad)" />
              <rect x="70" y="60" width="42" height="130" rx="3" fill="url(#skylineGrad)" />
              <rect x="122" y="34" width="48" height="156" rx="4" fill="#3B82F6" fillOpacity="0.35" stroke="#93C5FD" strokeOpacity="0.4" />
              <rect x="180" y="72" width="38" height="118" rx="3" fill="url(#skylineGrad)" />
              <rect x="228" y="48" width="46" height="142" rx="4" fill="#6366F1" fillOpacity="0.35" stroke="#A5B4FC" strokeOpacity="0.4" />
              <rect x="284" y="82" width="34" height="108" rx="3" fill="url(#skylineGrad)" />
              <rect x="328" y="102" width="28" height="88" rx="3" fill="url(#skylineGrad)" />
              {/* Upward market trend trajectory */}
              <path
                d="M 18 164 C 80 148, 130 120, 178 96 C 224 72, 286 58, 356 26"
                fill="none"
                stroke="#34D399"
                strokeWidth="3"
                strokeLinecap="round"
              />
              <circle cx="356" cy="26" r="5" fill="#34D399" />
            </svg>
          </div>
        </div>
      </section>

      {/* Live Indian Market Indices Strip */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {indices.length === 0 ? (
          Array.from({ length: 3 }).map((_, idx) => (
            <div key={idx} className="bg-white border border-slate-200 rounded-xl p-5 h-24 animate-pulse" />
          ))
        ) : (
          indices.map((idx) => {
            const up = idx.changePercent >= 0;
            return (
              <div
                key={idx.symbol}
                className="bg-white border border-slate-200 rounded-xl p-5 flex items-center justify-between gap-4"
              >
                <div>
                  <div className="text-xs font-semibold text-slate-500">{idx.name}</div>
                  <div className="font-mono text-2xl font-bold text-slate-900 tabular-nums mt-1">
                    {idx.price > 0
                      ? idx.price.toLocaleString('en-IN', { minimumFractionDigits: 2 })
                      : '—'}
                  </div>
                  <div
                    className={`font-mono text-xs font-semibold tabular-nums mt-1 inline-flex items-center gap-1 ${
                      up ? 'text-emerald-700' : 'text-red-700'
                    }`}
                  >
                    {up ? (
                      <TrendingUp className="w-3.5 h-3.5" />
                    ) : (
                      <TrendingDown className="w-3.5 h-3.5" />
                    )}
                    {up ? '+' : ''}
                    {idx.changePercent.toFixed(2)}%
                  </div>
                </div>

                {/* Crisp directional sparkline */}
                <svg viewBox="0 0 90 42" className="w-24 h-11 shrink-0" aria-hidden="true">
                  <path
                    d={
                      up
                        ? 'M 4 34 L 22 28 L 40 31 L 58 18 L 74 14 L 86 6'
                        : 'M 4 10 L 22 16 L 40 14 L 58 24 L 74 28 L 86 35'
                    }
                    fill="none"
                    stroke={up ? '#10B981' : '#EF4444'}
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
            );
          })
        )}
      </section>

      {/* Live NSE Equity Watchlist Table */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Live NSE Coverage Universe
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Select any NIFTY 50 stock to open the Research Workspace or run a multi-agent debate
            </p>
          </div>
          <span className="text-xs font-mono text-slate-500">10 Core NSE Equities · INR</span>
        </div>

        {watchlistLoading && watchlist.length === 0 ? (
          <div className="p-6 space-y-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-10 bg-slate-100 rounded animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs text-slate-500">
                  <th className="py-3 px-6 font-medium">Ticker</th>
                  <th className="py-3 px-4 font-medium">Company</th>
                  <th className="py-3 px-4 font-medium">Sector</th>
                  <th className="py-3 px-4 font-medium text-right">Live Price</th>
                  <th className="py-3 px-4 font-medium text-right">1D Change</th>
                  <th className="py-3 px-6 font-medium text-right">Desk Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-sm">
                {watchlist.map((item) => {
                  const isSel = item.symbol === selectedSymbol;
                  const rep = reportsBySymbol[item.symbol];
                  const up = item.changePercent >= 0;

                  return (
                    <tr
                      key={item.symbol}
                      onClick={() => onSelectSymbolAndOpen(item.symbol)}
                      className={`cursor-pointer transition-colors ${
                        isSel ? 'bg-indigo-50/60' : 'hover:bg-slate-50'
                      }`}
                    >
                      <td className="py-3.5 px-6 font-mono text-xs font-bold text-indigo-800">
                        {item.shortSymbol}
                      </td>
                      <td className="py-3.5 px-4 font-medium text-slate-900">
                        {item.companyName}
                      </td>
                      <td className="py-3.5 px-4 text-xs text-slate-600">{item.sector}</td>
                      <td className="py-3.5 px-4 text-right font-mono font-semibold text-slate-900 tabular-nums">
                        ₹{item.price.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </td>
                      <td
                        className={`py-3.5 px-4 text-right font-mono text-xs font-semibold tabular-nums ${
                          up ? 'text-emerald-700' : 'text-red-700'
                        }`}
                      >
                        {up ? '+' : ''}
                        {item.changePercent.toFixed(2)}%
                      </td>
                      <td className="py-3.5 px-6 text-right">
                        {rep ? (
                          <span className="font-mono text-xs font-semibold text-emerald-700">
                            {rep.judgeVerdict.probability}% {rep.judgeVerdict.suggestedAction}
                          </span>
                        ) : (
                          <span className="text-xs font-medium text-indigo-700 hover:underline">
                            Open Workspace →
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};
