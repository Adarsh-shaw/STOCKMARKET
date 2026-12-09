import React, { useState } from 'react';
import { ArrowRight, ExternalLink, FileText, Newspaper, TrendingDown, TrendingUp } from 'lucide-react';
import type { MarketQuote, ResearchReport } from '../../types';
import { formatINR } from '../../utils/portfolio';
import { PriceChart } from '../PriceChart';

interface WorkspaceSlideProps {
  quote: MarketQuote | null;
  quoteLoading: boolean;
  report: ResearchReport | null;
  researchLoading: boolean;
  onRunResearch: () => void;
  onOpenDebate: () => void;
  onInspectDoc: (docId: string) => void;
}

type SubTab = 'overview' | 'financials' | 'news' | 'analysis';

export const WorkspaceSlide: React.FC<WorkspaceSlideProps> = ({
  quote,
  quoteLoading,
  report,
  researchLoading,
  onRunResearch,
  onOpenDebate,
  onInspectDoc,
}) => {
  const [subTab, setSubTab] = useState<SubTab>('overview');

  if (quoteLoading || !quote) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-8 space-y-4">
        <div className="h-6 w-56 bg-slate-100 rounded animate-pulse" />
        <div className="h-44 bg-slate-100 rounded animate-pulse" />
      </div>
    );
  }

  const up = quote.changePercent >= 0;
  const filingDocs = report?.documents.filter((d) => d.sourceType === 'exchange_filing') ?? [];
  const newsDocs = report?.documents.filter((d) => d.sourceType === 'news' && !d.quarantined) ?? [];

  return (
    <div className="space-y-6">
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
        {/* Top Row: Workspace Title + Live Indicator */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200">
          <div>
            <h1 className="text-xl font-bold text-slate-900">Research Workspace</h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Deep research · Real NSE insights · {quote.symbol}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-xs font-medium text-emerald-700 font-mono">
              Live NSE Feed
            </span>
            <button
              type="button"
              disabled={researchLoading}
              onClick={onRunResearch}
              className="px-4 py-2 text-xs font-semibold text-white bg-[#3B5BDB] hover:bg-[#324DC2] rounded-lg transition-colors whitespace-nowrap disabled:opacity-50"
            >
              {researchLoading ? 'Running 5 Agents...' : report ? 'Refresh AI Research' : 'Run Multi-Agent Research'}
            </button>
          </div>
        </div>

        {/* Sub-Tabs matching Slide 3 */}
        <div className="flex items-center gap-6 border-b border-slate-200 text-sm">
          {[
            { id: 'overview', label: 'Overview' },
            { id: 'financials', label: 'Financials & Metrics' },
            { id: 'news', label: 'Live News' },
            { id: 'analysis', label: 'Analysis Preview' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setSubTab(t.id as SubTab)}
              className={`pb-2.5 font-medium border-b-2 transition-colors whitespace-nowrap ${
                subTab === t.id
                  ? 'border-[#3B5BDB] text-[#3B5BDB]'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {subTab === 'overview' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Company Identity Card */}
            <div className="lg:col-span-5 border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-4 bg-slate-50/50">
              <div className="space-y-3">
                <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#0B1437] to-[#3B5BDB] text-white font-mono text-sm font-bold flex items-center justify-center">
                  {quote.shortSymbol.slice(0, 3)}
                </div>
                <div>
                  <h2 className="text-lg font-bold text-slate-900">{quote.companyName}</h2>
                  <div className="text-xs text-slate-500 mt-0.5">
                    {quote.symbol} · {quote.sector}
                  </div>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {filingDocs[0]?.passage ||
                    `${quote.companyName} trades on the National Stock Exchange of India (NSE) within the ${quote.sector} sector. Run Multi-Agent Research to ingest filings, live India financial news, and NIFTY 50 relative valuation.`}
                </p>
              </div>

              <div className="pt-2">
                {report ? (
                  <button
                    type="button"
                    onClick={onOpenDebate}
                    className="w-full py-2.5 px-4 text-xs font-semibold text-white bg-[#3B5BDB] hover:bg-[#324DC2] rounded-lg transition-colors inline-flex items-center justify-center gap-1.5"
                  >
                    <span>View Full Multi-Agent Report</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={researchLoading}
                    onClick={onRunResearch}
                    className="w-full py-2.5 px-4 text-xs font-semibold text-white bg-[#3B5BDB] hover:bg-[#324DC2] rounded-lg transition-colors inline-flex items-center justify-center gap-1.5 disabled:opacity-50"
                  >
                    <span>{researchLoading ? 'Analyzing...' : 'Generate Full AI Report'}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            {/* Live Price + Interactive Chart */}
            <div className="lg:col-span-7 space-y-4">
              <div className="flex flex-wrap items-baseline justify-between gap-4 border border-slate-200 rounded-xl p-4">
                <div>
                  <div className="text-xs text-slate-500">Live NSE Last Traded Price</div>
                  <div className="font-mono text-2xl font-bold text-slate-900 tabular-nums mt-0.5">
                    {formatINR(quote.price)}
                  </div>
                </div>
                <div
                  className={`font-mono text-sm font-semibold tabular-nums inline-flex items-center gap-1 ${
                    up ? 'text-emerald-700' : 'text-red-700'
                  }`}
                >
                  {up ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
                  {up ? '+' : ''}
                  {quote.changePercent.toFixed(2)}% today
                </div>
              </div>

              <PriceChart
                symbol={quote.symbol}
                history={quote.history}
                niftyHistory={quote.niftyHistory}
              />
            </div>
          </div>
        )}

        {subTab === 'financials' && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: '1-Week Return', value: `${quote.metrics.return1W >= 0 ? '+' : ''}${quote.metrics.return1W}%` },
              { label: '1-Month Return', value: `${quote.metrics.return1M >= 0 ? '+' : ''}${quote.metrics.return1M}%` },
              { label: '3-Month Return', value: `${quote.metrics.return3M >= 0 ? '+' : ''}${quote.metrics.return3M}%` },
              { label: '1M vs NIFTY 50', value: `${quote.metrics.relative1M >= 0 ? '+' : ''}${quote.metrics.relative1M}%` },
              { label: '30D Realized Vol', value: `${quote.metrics.annualizedVol30D}%` },
              { label: '90D Empirical Beta', value: `${quote.metrics.betaEstimate}` },
              { label: '52-Week High', value: formatINR(quote.fiftyTwoWeekHigh) },
              { label: '52-Week Low', value: formatINR(quote.fiftyTwoWeekLow) },
            ].map((m) => (
              <div key={m.label} className="border border-slate-200 rounded-lg p-4">
                <div className="text-xs text-slate-500 mb-1">{m.label}</div>
                <div className="font-mono text-lg font-semibold text-slate-900 tabular-nums">
                  {m.value}
                </div>
              </div>
            ))}
          </div>
        )}

        {subTab === 'news' && (
          <div className="space-y-3">
            {!report ? (
              <div className="border border-slate-200 rounded-lg p-6 text-center space-y-3">
                <Newspaper className="w-6 h-6 text-slate-400 mx-auto" />
                <p className="text-sm text-slate-600">
                  Run Multi-Agent Research to ingest and audit live Google News India headlines for{' '}
                  {quote.shortSymbol}.
                </p>
                <button
                  type="button"
                  onClick={onRunResearch}
                  className="px-4 py-2 text-xs font-semibold text-white bg-[#3B5BDB] rounded-lg"
                >
                  Fetch &amp; Audit Live News
                </button>
              </div>
            ) : (
              <div className="divide-y divide-slate-200 border border-slate-200 rounded-lg">
                {newsDocs.map((doc) => (
                  <div key={doc.id} className="p-4 flex items-start justify-between gap-4">
                    <div className="space-y-1">
                      <div className="text-xs font-mono text-slate-500">
                        <button
                          type="button"
                          onClick={() => onInspectDoc(doc.id)}
                          className="text-indigo-700 font-semibold hover:underline"
                        >
                          [{doc.id}]
                        </button>{' '}
                        · {doc.source}
                      </div>
                      <div className="text-sm font-medium text-slate-900">{doc.title}</div>
                      <p className="text-xs text-slate-600 line-clamp-2">{doc.passage}</p>
                    </div>
                    {doc.url && (
                      <a
                        href={doc.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs text-indigo-700 hover:underline inline-flex items-center gap-1 shrink-0"
                      >
                        Read <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {subTab === 'analysis' && (
          <div className="border border-slate-200 rounded-lg p-5 space-y-3">
            {report ? (
              <>
                <div className="flex items-center justify-between">
                  <div className="text-sm font-semibold text-slate-900">
                    Chief Judge Forecast: {report.judgeVerdict.probability}%{' '}
                    {report.judgeVerdict.direction}
                  </div>
                  <button
                    type="button"
                    onClick={onOpenDebate}
                    className="text-xs font-semibold text-indigo-700 hover:underline inline-flex items-center gap-1"
                  >
                    <FileText className="w-3.5 h-3.5" /> Open Debate &amp; Citations →
                  </button>
                </div>
                <p className="text-sm text-slate-700 leading-relaxed">
                  {report.judgeVerdict.thesisSummary}
                </p>
              </>
            ) : (
              <div className="text-sm text-slate-600">
                No analysis run yet for {quote.shortSymbol}. Click{' '}
                <strong>Run Multi-Agent Research</strong> above to launch the 5-agent pipeline.
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
};
