import React, { useState } from 'react';
import { CheckCircle2, ExternalLink, FileText, ShieldAlert } from 'lucide-react';
import type { ResearchReport } from '../../types';

interface SourcesSlideProps {
  report: ResearchReport | null;
  onInspectDoc: (docId: string) => void;
  onRunResearch: () => void;
}

export const SourcesSlide: React.FC<SourcesSlideProps> = ({
  report,
  onInspectDoc,
  onRunResearch,
}) => {
  const [tab, setTab] = useState<'sources' | 'references'>('sources');

  if (!report) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-4">
        <h2 className="text-lg font-bold text-slate-900">Citations &amp; Sources</h2>
        <p className="text-sm text-slate-600 max-w-lg mx-auto">
          Run research on any NSE ticker to inspect the verified document corpus, live news
          references, and passage-level claim provenance.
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

  const verifiedDocs = report.documents.filter((d) => !d.quarantined);
  const allClaims = [
    ...report.debate.flatMap((a) =>
      a.points.map((p) => ({ agent: a.agentName, ...p }))
    ),
    ...report.judgeVerdict.keyDrivers.map((p) => ({ agent: 'Chief Research Judge', ...p })),
  ];

  return (
    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
      <div className="px-6 py-5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">
            Citations &amp; Sources · {report.quoteSnapshot.shortSymbol}
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Every claim links directly to an audited document ID and verbatim passage
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
          <button
            type="button"
            onClick={() => setTab('sources')}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors ${
              tab === 'sources'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Sources ({verifiedDocs.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('references')}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors ${
              tab === 'references'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Claim References ({allClaims.length})
          </button>
        </div>
      </div>

      {tab === 'sources' ? (
        <div className="divide-y divide-slate-200">
          {report.documents.map((doc) => (
            <div
              key={doc.id}
              className={`px-6 py-4 flex flex-wrap items-start justify-between gap-4 ${
                doc.quarantined ? 'bg-red-50/50' : 'hover:bg-slate-50/70'
              }`}
            >
              <div className="flex items-start gap-3.5 max-w-3xl">
                <div
                  className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${
                    doc.quarantined
                      ? 'bg-red-100 text-red-700'
                      : 'bg-indigo-50 text-[#3B5BDB]'
                  }`}
                >
                  {doc.quarantined ? (
                    <ShieldAlert className="w-4 h-4" />
                  ) : (
                    <FileText className="w-4 h-4" />
                  )}
                </div>
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-xs font-mono text-slate-500">
                    <span className="font-bold text-slate-800">[{doc.id}]</span>
                    <span aria-hidden="true">·</span>
                    <span>{doc.source}</span>
                  </div>
                  <div className="text-sm font-semibold text-slate-900">{doc.title}</div>
                  <p className="text-xs text-slate-600 leading-relaxed line-clamp-2">
                    {doc.passage}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <button
                  type="button"
                  onClick={() => onInspectDoc(doc.id)}
                  className="px-3 py-1.5 text-xs font-medium text-indigo-700 bg-indigo-50 hover:bg-indigo-100 rounded-md transition-colors"
                >
                  Inspect Passage
                </button>
                {doc.url && (
                  <a
                    href={doc.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-slate-600 hover:text-indigo-700 inline-flex items-center gap-1"
                  >
                    Link <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="divide-y divide-slate-200">
          {allClaims.map((item, idx) => (
            <div key={idx} className="px-6 py-4 flex flex-wrap items-start justify-between gap-4">
              <div className="space-y-1 max-w-3xl">
                <div className="text-xs font-semibold text-indigo-800">{item.agent}</div>
                <div className="text-sm text-slate-900">{item.claim}</div>
                {item.quotedPassage && (
                  <p className="text-xs text-slate-500 italic">“{item.quotedPassage}”</p>
                )}
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {item.docIds.map((id) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => onInspectDoc(id)}
                    className="px-2 py-1 text-xs font-mono font-semibold text-indigo-800 bg-indigo-50 hover:bg-indigo-100 rounded"
                  >
                    [{id}]
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Verified Footer Strip matching Slide 5 */}
      <div className="px-6 py-3.5 bg-emerald-50 border-t border-emerald-200 flex items-center justify-between text-xs font-semibold text-emerald-800">
        <span className="inline-flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" />
          All active claims are sourced &amp; verified ({report.citationAudit.verifiedClaims}/
          {report.citationAudit.totalClaims} · {report.citationAudit.accuracyPct}%)
        </span>
        <span className="font-mono">Unsourced hallucinations rejected: {report.citationAudit.rejectedUnsourcedCount}</span>
      </div>
    </div>
  );
};
