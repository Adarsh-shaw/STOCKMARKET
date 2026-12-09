import React, { useEffect, useRef, useState } from 'react';
import { Bot, CheckCircle2, Download, Languages, Play, Square, Volume2 } from 'lucide-react';
import type { PlainLanguageBrief, ResearchReport } from '../../types';

interface ExplainerSlideProps {
  report: ResearchReport | null;
  defaultLanguage: string;
  onRunResearch: () => void;
}

const LANGUAGES = ['English', 'Hindi', 'Bengali', 'Tamil', 'Telugu', 'Marathi'];

export const ExplainerSlide: React.FC<ExplainerSlideProps> = ({
  report,
  defaultLanguage,
  onRunResearch,
}) => {
  const [selectedLang, setSelectedLang] = useState<string>(defaultLanguage || 'English');
  const [brief, setBrief] = useState<PlainLanguageBrief | null>(report?.plainLanguageBrief ?? null);
  const [translating, setTranslating] = useState(false);
  const [translateErr, setTranslateErr] = useState<string | null>(null);

  const [audioLoading, setAudioLoading] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [audioPlaying, setAudioPlaying] = useState(false);
  const [audioErr, setAudioErr] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    setSelectedLang('English');
    setBrief(report?.plainLanguageBrief ?? null);
    setAudioUrl(null);
    setAudioPlaying(false);
    setTranslateErr(null);
    setAudioErr(null);
    if (audioRef.current) {
      audioRef.current.pause();
    }
  }, [report?.id]);

  if (!report || !brief) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-4">
        <h2 className="text-lg font-bold text-slate-900">AI Plain-Language Explanation</h2>
        <p className="text-sm text-slate-600 max-w-lg mx-auto">
          Run research on any NSE equity to generate a beginner-friendly explanation with a ₹10,000
          example, Indian language translations, and voice audio briefing.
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

  const handleLanguageSwitch = async (lang: string) => {
    setSelectedLang(lang);
    setTranslateErr(null);
    setAudioUrl(null);
    setAudioPlaying(false);
    if (audioRef.current) audioRef.current.pause();

    if (lang === 'English') {
      setBrief(report.plainLanguageBrief);
      return;
    }

    setTranslating(true);
    try {
      const res = await fetch('/api/translate-brief', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          brief: report.plainLanguageBrief,
          language: lang,
          companyName: report.companyName,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Translation failed');
      setBrief(data as PlainLanguageBrief);
    } catch (err) {
      setTranslateErr(err instanceof Error ? err.message : 'Translation failed');
    } finally {
      setTranslating(false);
    }
  };

  const handlePlayVoice = async () => {
    setAudioErr(null);
    if (audioUrl && audioRef.current) {
      if (audioPlaying) {
        audioRef.current.pause();
        setAudioPlaying(false);
      } else {
        await audioRef.current.play();
        setAudioPlaying(true);
      }
      return;
    }

    setAudioLoading(true);
    try {
      const text = `${report.companyName}. ${brief.summary} ${brief.rupeeAnalogy} ${brief.whatCouldGoRight} ${brief.whatCouldGoWrong}`;
      const res = await fetch('/api/voice-brief', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, language: selectedLang }),
      });
      const data = (await res.json()) as { audioBase64?: string; mimeType?: string; error?: string };
      if (!res.ok || !data.audioBase64) throw new Error(data.error || 'Voice generation failed');

      const url = `data:${data.mimeType || 'audio/wav'};base64,${data.audioBase64}`;
      setAudioUrl(url);
      const audio = new Audio(url);
      audioRef.current = audio;
      audio.onended = () => setAudioPlaying(false);
      await audio.play();
      setAudioPlaying(true);
    } catch (err) {
      setAudioErr(err instanceof Error ? err.message : 'Audio generation failed');
    } finally {
      setAudioLoading(false);
    }
  };

  const handleDownloadBrief = () => {
    const content = [
      `StockSense AI — Plain Language Research Brief (${selectedLang})`,
      `Company: ${report.companyName} (${report.symbol})`,
      `Forecast: ${report.judgeVerdict.probability}% ${report.judgeVerdict.direction} (4 weeks)`,
      `Citation Audit: ${report.citationAudit.verifiedClaims}/${report.citationAudit.totalClaims} claims verified`,
      '',
      `Summary: ${brief.summary}`,
      `₹10,000 Paper Example: ${brief.rupeeAnalogy}`,
      `Key Strengths (What Could Go Right): ${brief.whatCouldGoRight}`,
      `Key Risks (What Could Go Wrong): ${brief.whatCouldGoWrong}`,
      '',
      `Disclaimer: ${brief.disclaimer}`,
    ].join('\n');

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${report.quoteSnapshot.shortSymbol}-investor-brief-${selectedLang.toLowerCase()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-6">
      {/* Header + Language & Voice Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h1 className="text-xl font-bold text-slate-900">
            Plain {selectedLang} Summary · {report.quoteSnapshot.shortSymbol}
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Written for first-time investors with zero jargon, real rupee analogies, and audio
            briefing
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center gap-1 bg-slate-100 p-1 rounded-lg">
            <Languages className="w-3.5 h-3.5 text-slate-500 ml-1.5" />
            {LANGUAGES.map((lang) => (
              <button
                key={lang}
                type="button"
                disabled={translating}
                onClick={() => handleLanguageSwitch(lang)}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors ${
                  selectedLang === lang
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {lang}
              </button>
            ))}
          </div>

          <button
            type="button"
            disabled={audioLoading || translating}
            onClick={handlePlayVoice}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#0B1437] hover:bg-[#17286A] rounded-lg transition-colors disabled:opacity-50"
          >
            {audioLoading ? (
              <>
                <Volume2 className="w-3.5 h-3.5" /> Generating Audio...
              </>
            ) : audioPlaying ? (
              <>
                <Square className="w-3.5 h-3.5" /> Pause Voice
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5" /> Listen in {selectedLang}
              </>
            )}
          </button>
        </div>
      </div>

      {translateErr && (
        <div className="text-xs text-red-800 bg-red-50 border border-red-200 rounded-lg px-4 py-2.5">
          {translateErr}
        </div>
      )}
      {audioErr && (
        <div className="text-xs text-red-800 bg-red-50 border border-red-200 rounded-lg px-4 py-2.5">
          {audioErr}
        </div>
      )}

      {/* Split Layout matching Slide 9: AI Advisor + Plain Summary Bubble */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <div className="lg:col-span-4 bg-gradient-to-b from-[#EFF4FF] to-white border border-indigo-100 rounded-xl p-6 text-center space-y-3">
          <div className="w-20 h-20 mx-auto rounded-2xl bg-gradient-to-br from-[#0B1437] to-[#3B5BDB] text-white flex items-center justify-center shadow-sm">
            <Bot className="w-10 h-10" />
          </div>
          <div className="text-sm font-bold text-slate-900">AI Research Educator</div>
          <p className="text-xs text-slate-600 leading-relaxed">
            Translating {report.citationAudit.verifiedClaims} verified claims into simple{' '}
            {selectedLang} for everyday Indian investors.
          </p>
          <div className="pt-2">
            <button
              type="button"
              onClick={handleDownloadBrief}
              className="w-full py-2.5 px-4 text-xs font-semibold text-white bg-[#3B5BDB] hover:bg-[#324DC2] rounded-lg inline-flex items-center justify-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" /> Download Report
            </button>
          </div>
        </div>

        <div className="lg:col-span-8 space-y-4">
          {translating ? (
            <div className="p-8 text-sm text-slate-500 border border-slate-200 rounded-xl">
              Adapting explanation into {selectedLang}...
            </div>
          ) : (
            <div className="border border-slate-200 rounded-xl p-6 space-y-5 bg-slate-50/40">
              <div className="space-y-1.5">
                <div className="text-xs font-semibold text-indigo-700">The Big Picture</div>
                <p className="text-sm text-slate-900 leading-relaxed">{brief.summary}</p>
              </div>

              <div className="space-y-1.5 bg-white border border-slate-200 rounded-lg p-4">
                <div className="text-xs font-semibold text-slate-700">
                  The ₹10,000 Paper Example
                </div>
                <p className="text-sm text-slate-700 leading-relaxed">{brief.rupeeAnalogy}</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                    <CheckCircle2 className="w-4 h-4" /> Key Strengths
                  </div>
                  <p className="text-xs text-slate-700 leading-relaxed">{brief.whatCouldGoRight}</p>
                </div>

                <div className="space-y-1.5">
                  <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700">
                    <CheckCircle2 className="w-4 h-4" /> Key Risks
                  </div>
                  <p className="text-xs text-slate-700 leading-relaxed">{brief.whatCouldGoWrong}</p>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-200 text-xs text-slate-500">
                {brief.disclaimer}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
