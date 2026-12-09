import React from 'react';
import { ExternalLink, ShieldAlert, ShieldCheck } from 'lucide-react';
import type { EvidenceDocument, ResearchReport } from '../types';

interface EvidenceShieldViewProps {
  report: ResearchReport | null;
  onInspectDoc: (docId: string) => void;
  onRunResearch: () => void;
}

export const EvidenceShieldView: React.FC<EvidenceShieldViewProps> = ({
  report,
  onInspectDoc,
  onRunResearch,
}) => {
  if (!report) {
    return (
      <div className="bg-white border border-slate-200 rounded-lg p-10 text-center space-y-4">
        <h2 className="text-lg font-semibold text-slate-900">Evidence Corpus &amp; Manipulation Shield</h2>
        <p className="text-sm text-slate-600 max-w-lg mx-auto">
          Run an analysis on any NSE ticker to inspect every verified exchange feed, news article,
          and any quarantined rumours or prompt-injection payloads.
        </p>
        <button
          type="button"
          onClick={onRunResearch}
          className="px-4 py-2 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-md transition-colors whitespace-nowrap"
        >
          Run Multi-Agent Research
        </button>
      </div>
    );
  }

  const verifiedDocs = report.documents.filter((d) => !d.quarantined);
  const quarantinedDocs = report.documents.filter((d) => d.quarantined);

  const renderStatusLabel = (doc: EvidenceDocument) => {
    if (!doc.quarantined) {
      return (
        <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
          <ShieldCheck className="w-3.5 h-3.5" /> Verified
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 text-xs font-medium text-red-700">
        <ShieldAlert className="w-3.5 h-3.5" /> Blocked ({doc.verificationStatus.replace('_', ' ')})
      </span>
    );
  };

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-lg p-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          <div>
            <div className="text-xs text-slate-500 mb-1">Documents Inspected</div>
            <div className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">
              {report.shieldSummary.totalInspected}
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500 mb-1">Verified &amp; Admitted</div>
            <div className="font-mono text-2xl font-semibold text-emerald-700 tabular-nums">
              {verifiedDocs.length}
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500 mb-1">Quarantined / Rejected</div>
            <div
              className={`font-mono text-2xl font-semibold tabular-nums ${
                quarantinedDocs.length > 0 ? 'text-red-700' : 'text-slate-900'
              }`}
            >
              {quarantinedDocs.length}
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500 mb-1">Citation Accuracy</div>
            <div className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">
              {report.citationAudit.accuracyPct}%
            </div>
          </div>
        </div>
      </div>

      {quarantinedDocs.length > 0 && (
        <section className="bg-white border border-red-200 rounded-lg overflow-hidden">
          <div className="px-5 py-3.5 bg-red-50/80 border-b border-red-200 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-red-900">
              Quarantined Items (Excluded from Debate &amp; Forecast)
            </h3>
            <span className="text-xs text-red-700 font-medium">
              Zero impact on thesis
            </span>
          </div>
          <div className="divide-y divide-red-100">
            {quarantinedDocs.map((doc) => (
              <div key={doc.id} className="p-5 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-mono text-slate-600">
                    <span className="font-semibold text-red-800">[{doc.id}]</span>
                    <span aria-hidden="true">·</span>
                    <span>{doc.source}</span>
                  </div>
                  {renderStatusLabel(doc)}
                </div>
                <div className="text-sm font-semibold text-slate-900">{doc.title}</div>
                <p className="text-xs text-slate-700 bg-slate-50 border border-slate-200 rounded p-3 font-mono">
                  {doc.passage}
                </p>
                <div className="text-xs text-red-800">
                  <span className="font-semibold">Shield Reasoning:</span> {doc.shieldReason}
                </div>
                {doc.detectedPatterns.length > 0 && (
                  <div className="text-xs text-red-700 font-mono">
                    Triggered rules: {doc.detectedPatterns.join(' · ')}
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-slate-900">
            Verified Evidence Ledger ({report.symbol})
          </h3>
          <span className="text-xs text-slate-500">
            Every agent claim links back to these passages
          </span>
        </div>

        <div className="divide-y divide-slate-200">
          {verifiedDocs.map((doc) => (
            <div
              key={doc.id}
              className="p-5 hover:bg-slate-50/70 transition-colors flex flex-col gap-2"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs text-slate-500 font-mono">
                  <button
                    type="button"
                    onClick={() => onInspectDoc(doc.id)}
                    className="font-semibold text-blue-800 hover:underline"
                  >
                    [{doc.id}]
                  </button>
                  <span aria-hidden="true">·</span>
                  <span>{doc.source}</span>
                  <span aria-hidden="true">·</span>
                  <span>{new Date(doc.publishedAt).toLocaleDateString('en-IN')}</span>
                </div>
                <div className="flex items-center gap-3">
                  {renderStatusLabel(doc)}
                  {doc.url && (
                    <a
                      href={doc.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs text-blue-700 hover:underline inline-flex items-center gap-1"
                    >
                      Source <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
              </div>

              <div className="text-sm font-semibold text-slate-900">{doc.title}</div>
              <p className="text-xs text-slate-700 leading-relaxed">{doc.passage}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
