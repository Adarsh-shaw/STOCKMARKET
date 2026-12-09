import React, { useEffect } from 'react';
import { ExternalLink, ShieldAlert, ShieldCheck, X } from 'lucide-react';
import type { EvidenceDocument } from '../types';

interface EvidenceDrawerProps {
  doc: EvidenceDocument | null;
  highlightedQuote?: string;
  onClose: () => void;
}

function renderHighlightedPassage(passage: string, quote?: string) {
  if (!quote || quote.trim().length < 6) {
    return <span>{passage}</span>;
  }
  const idx = passage.toLowerCase().indexOf(quote.trim().toLowerCase());
  if (idx === -1) {
    return <span>{passage}</span>;
  }
  const before = passage.slice(0, idx);
  const match = passage.slice(idx, idx + quote.trim().length);
  const after = passage.slice(idx + quote.trim().length);

  return (
    <>
      <span>{before}</span>
      <mark className="bg-amber-100 text-slate-900 px-1 rounded-xs">{match}</mark>
      <span>{after}</span>
    </>
  );
}

export const EvidenceDrawer: React.FC<EvidenceDrawerProps> = ({
  doc,
  highlightedQuote,
  onClose,
}) => {
  useEffect(() => {
    if (!doc) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [doc, onClose]);

  if (!doc) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-900/35"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`Evidence document ${doc.id}`}
    >
      <div
        className="w-full max-w-lg bg-white h-full border-l border-slate-200 p-6 overflow-y-auto flex flex-col gap-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-200">
          <div>
            <div className="flex items-center gap-2 text-xs text-slate-500 font-mono mb-1">
              <span>{doc.id}</span>
              <span aria-hidden="true">·</span>
              <span>{doc.source}</span>
            </div>
            <h3 className="text-lg font-semibold text-slate-900 leading-snug">{doc.title}</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-md text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors"
            aria-label="Close evidence panel"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex items-center gap-2 text-xs font-medium">
          {doc.quarantined ? (
            <span className="inline-flex items-center gap-1.5 text-red-700">
              <ShieldAlert className="w-4 h-4" />
              Quarantined ({doc.verificationStatus.replace('_', ' ')})
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 text-emerald-700">
              <ShieldCheck className="w-4 h-4" />
              Verified Evidence Source
            </span>
          )}
          <span aria-hidden="true" className="text-slate-300">
            ·
          </span>
          <span className="text-slate-500 font-mono">
            {new Date(doc.publishedAt).toLocaleString('en-IN')}
          </span>
        </div>

        <div className="space-y-2">
          <div className="text-xs font-medium text-slate-500">Cited Document Passage</div>
          <p className="text-sm leading-relaxed text-slate-800 bg-slate-50 border border-slate-200 rounded-lg p-4">
            {renderHighlightedPassage(doc.passage, highlightedQuote)}
          </p>
        </div>

        {highlightedQuote && (
          <div className="space-y-1.5">
            <div className="text-xs font-medium text-slate-500">Agent Quoted Excerpt</div>
            <p className="text-xs leading-relaxed text-slate-700 bg-amber-50/70 border border-amber-200 rounded-md p-3 font-mono">
              “{highlightedQuote}”
            </p>
          </div>
        )}

        <div className="space-y-1.5 pt-2 border-t border-slate-200">
          <div className="text-xs font-medium text-slate-500">Manipulation Shield Audit</div>
          <p className="text-sm text-slate-700">{doc.shieldReason}</p>
          {doc.detectedPatterns.length > 0 && (
            <p className="text-xs text-red-700 font-mono">
              Detected patterns: {doc.detectedPatterns.join(' · ')}
            </p>
          )}
        </div>

        {doc.url && (
          <div className="pt-2">
            <a
              href={doc.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-700 hover:underline"
            >
              Inspect original source <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        )}
      </div>
    </div>
  );
};
