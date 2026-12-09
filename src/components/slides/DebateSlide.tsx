import React from 'react';
import { Bot, CheckCircle2, ShieldAlert, TrendingDown, TrendingUp } from 'lucide-react';
import type { CitedClaim, ResearchReport } from '../../types';

interface DebateSlideProps {
  report: ResearchReport | null;
  loading: boolean;
  onRunResearch: () => void;
  onInspectDoc: (docId: string, quotedPassage?: string) => void;
  onQuickPaperTrade: (allocationPct: number) => void;
  onOpenSources: () => void;
}

export const DebateSlide: React.FC<DebateSlideProps> = ({
  report,
  loading,
  onRunResearch,
  onInspectDoc,
  onQuickPaperTrade,
  onOpenSources,
}) => {
  if (loading) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-8 space-y-5">
        <div className="text-base font-semibold text-slate-900">
          Multi-Agent Research Debate in Progress
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {['Bullish Analyst', 'Bearish Skeptic', 'Risk Strategist'].map((name) => (
            <div key={name} className="border border-slate-200 rounded-xl p-5 bg-slate-50 space-y-2">
              <div className="text-xs font-semibold text-slate-700">{name}</div>
              <div className="h-3 w-3/4 bg-slate-200 rounded animate-pulse" />
              <div className="h-3 w-2/3 bg-slate-200 rounded animate-pulse" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (!report) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-4">
        <h2 className="text-lg font-bold text-slate-900">Multi-Agent Research Debate</h2>
        <p className="text-sm text-slate-600 max-w-lg mx-auto">
          Launch a research run to watch the Bullish Growth Analyst, Bearish Forensic Skeptic,
          and Risk &amp; Macro Strategist debate with verified citations before the Chief Judge
          commits to a probability forecast.
        </p>
        <button
          type="button"
          onClick={onRunResearch}
          className="px-5 py-2.5 text-sm font-semibold text-white bg-[#3B5BDB] hover:bg-[#324DC2] rounded-lg"
        >
          Run Multi-Agent Research
        </button>
      </div>
    );
  }

  const v = report.judgeVerdict;

  const renderCitations = (claim: CitedClaim) => (
    <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
      {claim.docIds.map((docId) => (
        <button
          key={docId}
          type="button"
          onClick={() => onInspectDoc(docId, claim.quotedPassage)}
          className="px-1.5 py-0.5 text-[11px] font-mono font-semibold text-indigo-800 bg-white hover:bg-indigo-50 border border-indigo-200 rounded transition-colors"
        >
          [{docId}]
        </button>
      ))}
      {claim.verified && (
        <span className="inline-flex items-center gap-1 text-[11px] text-emerald-700 font-medium">
          <CheckCircle2 className="w-3 h-3" /> Verified
        </span>
      )}
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Header Row */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200">
          <div>
            <h1 className="text-xl font-bold text-slate-900">
              Multi-Agent Research · {report.quoteSnapshot.shortSymbol}
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              3 specialized agents debate using only verified evidence · Judge commits to calibrated
              4-week probability
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onOpenSources}
              className="text-xs font-medium text-indigo-700 hover:underline"
            >
              Inspect {report.citationAudit.verifiedClaims}/{report.citationAudit.totalClaims}{' '}
              Citations →
            </button>
          </div>
        </div>

        {/* 3 Color-Tinted Agent Cards matching Slide 4 */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {report.debate.map((agent) => {
            const isBull = agent.stance === 'BULLISH';
            const isBear = agent.stance === 'BEARISH';
            const cardBg = isBull
              ? 'bg-emerald-50/60 border-emerald-200'
              : isBear
              ? 'bg-amber-50/70 border-amber-200'
              : 'bg-sky-50/70 border-sky-200';
            const titleColor = isBull
              ? 'text-emerald-900'
              : isBear
              ? 'text-amber-900'
              : 'text-sky-900';
            const avatarBg = isBull
              ? 'bg-emerald-600'
              : isBear
              ? 'bg-amber-600'
              : 'bg-sky-700';

            return (
              <div
                key={agent.agentName}
                className={`border rounded-xl p-5 flex flex-col gap-3.5 ${cardBg}`}
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`w-9 h-9 rounded-full text-white flex items-center justify-center shrink-0 ${avatarBg}`}
                  >
                    {isBull ? (
                      <TrendingUp className="w-4 h-4" />
                    ) : isBear ? (
                      <TrendingDown className="w-4 h-4" />
                    ) : (
                      <ShieldAlert className="w-4 h-4" />
                    )}
                  </div>
                  <div>
                    <div className={`text-sm font-bold ${titleColor}`}>{agent.agentName}</div>
                    <div className="text-[11px] font-mono text-slate-600">
                      {agent.stance.replace('_', ' ')}
                    </div>
                  </div>
                </div>

                <div className="text-xs font-semibold text-slate-900">{agent.headline}</div>
                <p className="text-xs text-slate-700 leading-relaxed">{agent.summary}</p>

                <ul className="space-y-3 pt-2 border-t border-slate-200/70">
                  {agent.points.map((pt, idx) => (
                    <li key={idx} className="text-xs text-slate-800 leading-relaxed">
                      <div>{pt.claim}</div>
                      {renderCitations(pt)}
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>

        {/* Debate Summary & Chief Judge Consensus Card matching Slide 4 bottom */}
        <div className="border border-indigo-200 bg-indigo-50/40 rounded-xl p-6 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#0B1437] to-[#3B5BDB] text-white flex items-center justify-center shrink-0">
                <Bot className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <div className="text-xs font-semibold text-indigo-800">
                  Chief Research Judge · Consensus Forecast
                </div>
                <h2 className="text-lg font-bold text-slate-900">
                  {v.probability}% probability {report.quoteSnapshot.shortSymbol} will{' '}
                  {v.direction.toLowerCase()} in {v.horizonWeeks} weeks
                </h2>
                <p className="text-sm text-slate-700 leading-relaxed max-w-3xl">
                  {v.thesisSummary}
                </p>
              </div>
            </div>

            <div className="flex flex-col items-end gap-2 shrink-0">
              <div className="px-4 py-1.5 rounded-lg bg-[#3B5BDB] text-white font-mono text-sm font-bold tabular-nums">
                Confidence: {v.probability}%
              </div>
              {v.suggestedAction === 'BUY' && v.riskCappedAllocationPct > 0 && (
                <button
                  type="button"
                  onClick={() => onQuickPaperTrade(v.riskCappedAllocationPct)}
                  className="text-xs font-semibold text-indigo-700 hover:underline"
                >
                  Allocate {v.riskCappedAllocationPct}% in Paper Portfolio →
                </button>
              )}
            </div>
          </div>

          {/* Confidence Meter & Metadata */}
          <div className="space-y-1.5">
            <div className="h-2 bg-white border border-indigo-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-[#3B5BDB] rounded-full"
                style={{ width: `${v.probability}%` }}
              />
            </div>
            <div className="flex flex-wrap items-center justify-between text-xs text-slate-600 font-mono">
              <span>Expected Relative Band: {v.expectedRelativeReturnRange}</span>
              <span>
                Action: {v.suggestedAction} · Risk-Capped Size: {v.riskCappedAllocationPct}%
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
