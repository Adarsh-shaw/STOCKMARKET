import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  BarChart3,
  Bot,
  ChevronLeft,
  ChevronRight,
  FileCheck2,
  FlaskConical,
  LayoutDashboard,
  PieChart,
  RefreshCw,
  Search,
  Settings,
  ShieldAlert,
  Sparkles,
  TrendingUp,
  UserCheck,
  Wallet,
} from 'lucide-react';
import { EvidenceDrawer } from './components/EvidenceDrawer';
import { EvidenceShieldView } from './components/EvidenceShieldView';
import { PortfolioRiskView } from './components/PortfolioRiskView';
import { ShockSimulatorView } from './components/ShockSimulatorView';
import { AnalyticsSlide } from './components/slides/AnalyticsSlide';
import { DashboardSlide } from './components/slides/DashboardSlide';
import { DebateSlide } from './components/slides/DebateSlide';
import { ExplainerSlide } from './components/slides/ExplainerSlide';
import { PortfolioDonutSlide } from './components/slides/PortfolioDonutSlide';
import { SettingsSlide } from './components/slides/SettingsSlide';
import { SourcesSlide } from './components/slides/SourcesSlide';
import { WelcomeSlide } from './components/slides/WelcomeSlide';
import { WorkspaceSlide } from './components/slides/WorkspaceSlide';
import type {
  MarketIndexQuote,
  MarketQuote,
  PortfolioState,
  ResearchReport,
  ShockInput,
  UserProfileSettings,
  WatchlistItem,
} from './types';
import {
  RISK_LIMITS,
  computePortfolioSummary,
  executeRiskCheckedPaperTrade,
  formatINR,
  getInitialPortfolio,
  savePortfolio,
} from './utils/portfolio';

type SlideId =
  | 'welcome'
  | 'dashboard'
  | 'workspace'
  | 'debate'
  | 'sources'
  | 'portfolio'
  | 'shock'
  | 'analytics'
  | 'explainer'
  | 'shield'
  | 'ledger'
  | 'settings';

const SLIDES: Array<{ id: SlideId; num: string; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'welcome', num: '01', label: 'Welcome / Login', icon: UserCheck },
  { id: 'dashboard', num: '02', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'workspace', num: '03', label: 'Research Workspace', icon: FlaskConical },
  { id: 'debate', num: '04', label: 'Multi-Agent Debate', icon: Bot },
  { id: 'sources', num: '05', label: 'Citations & Sources', icon: FileCheck2 },
  { id: 'portfolio', num: '06', label: 'Portfolio Builder', icon: PieChart },
  { id: 'shock', num: '07', label: 'Market Shock Round', icon: AlertTriangle },
  { id: 'analytics', num: '08', label: 'Analytics & Reports', icon: BarChart3 },
  { id: 'explainer', num: '09', label: 'AI Explanation', icon: Sparkles },
  { id: 'shield', num: '10', label: 'Manipulation Shield', icon: ShieldAlert },
  { id: 'ledger', num: '11', label: 'Paper Trade Ledger', icon: Wallet },
  { id: 'settings', num: '12', label: 'Settings & Profile', icon: Settings },
];

const PROFILE_STORAGE_KEY = 'stocksense_profile_v1';

function loadInitialProfile(): UserProfileSettings {
  if (typeof window !== 'undefined') {
    try {
      const raw = window.localStorage.getItem(PROFILE_STORAGE_KEY);
      if (raw) {
        return JSON.parse(raw) as UserProfileSettings;
      }
    } catch {
      // Fallback to default
    }
  }
  return {
    name: 'Adarsh Shaw',
    email: 'adarshshaw336@gmail.com',
    defaultLanguage: 'English',
    riskProfile: 'Balanced',
    shockAlerts: true,
    citationAlerts: true,
  };
}

export default function App() {
  const [activeSlide, setActiveSlide] = useState<SlideId>('dashboard');
  const [selectedSymbol, setSelectedSymbol] = useState<string>('RELIANCE.NS');
  const [searchInput, setSearchInput] = useState<string>('');

  const [indices, setIndices] = useState<MarketIndexQuote[]>([]);
  const [watchlist, setWatchlist] = useState<WatchlistItem[]>([]);
  const [watchlistLoading, setWatchlistLoading] = useState<boolean>(true);

  const [quote, setQuote] = useState<MarketQuote | null>(null);
  const [quoteLoading, setQuoteLoading] = useState<boolean>(true);
  const [quoteError, setQuoteError] = useState<string | null>(null);

  const [reportsBySymbol, setReportsBySymbol] = useState<Record<string, ResearchReport>>({});
  const [shockReportsBySymbol, setShockReportsBySymbol] = useState<Record<string, ResearchReport>>(
    {}
  );
  const [researchLoading, setResearchLoading] = useState<boolean>(false);
  const [shockLoading, setShockLoading] = useState<boolean>(false);
  const [researchError, setResearchError] = useState<string | null>(null);

  const [portfolio, setPortfolio] = useState<PortfolioState>(() => getInitialPortfolio());
  const [profile, setProfile] = useState<UserProfileSettings>(() => loadInitialProfile());
  const [tradeBanner, setTradeBanner] = useState<string | null>(null);

  const [inspectedDoc, setInspectedDoc] = useState<{
    docId: string;
    quotedPassage?: string;
  } | null>(null);

  const updateProfile = (next: UserProfileSettings) => {
    setProfile(next);
    try {
      window.localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage error
    }
  };

  const loadWatchlist = useCallback(async () => {
    setWatchlistLoading(true);
    try {
      const res = await fetch('/api/watchlist');
      const data = await res.json();
      if (res.ok) {
        if (Array.isArray(data.items)) setWatchlist(data.items);
        if (Array.isArray(data.indices)) setIndices(data.indices);
      }
    } catch {
      // Ignore transient refresh errors
    } finally {
      setWatchlistLoading(false);
    }
  }, []);

  const loadQuote = useCallback(async (symbol: string) => {
    setQuoteLoading(true);
    setQuoteError(null);
    try {
      const res = await fetch(`/api/quote/${encodeURIComponent(symbol)}`);
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || `Could not load ${symbol}`);
      }
      setQuote(data as MarketQuote);
    } catch (err) {
      setQuoteError(err instanceof Error ? err.message : 'Failed to load NSE quote');
    } finally {
      setQuoteLoading(false);
    }
  }, []);

  useEffect(() => {
    loadWatchlist();
  }, [loadWatchlist]);

  useEffect(() => {
    loadQuote(selectedSymbol);
  }, [selectedSymbol, loadQuote]);

  const livePricesMap = useMemo(() => {
    const map: Record<string, number> = {};
    for (const item of watchlist) {
      map[item.symbol] = item.price;
    }
    if (quote) {
      map[quote.symbol] = quote.price;
    }
    return map;
  }, [watchlist, quote]);

  const betasMap = useMemo(() => {
    const map: Record<string, number> = {};
    if (quote) {
      map[quote.symbol] = quote.metrics.betaEstimate;
    }
    return map;
  }, [quote]);

  const handleRunResearch = async (navigateToDebate = true) => {
    if (navigateToDebate) {
      setActiveSlide('debate');
    }
    setResearchLoading(true);
    setResearchError(null);
    try {
      const res = await fetch('/api/research', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          symbol: selectedSymbol,
          portfolio,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Research run failed');
      }
      const rep = data as ResearchReport;
      setReportsBySymbol((prev) => ({ ...prev, [rep.symbol]: rep }));
      setQuote(rep.quoteSnapshot);
    } catch (err) {
      setResearchError(err instanceof Error ? err.message : 'Multi-agent analysis failed');
    } finally {
      setResearchLoading(false);
    }
  };

  const handleRunShock = async (shock: ShockInput) => {
    setShockLoading(true);
    setResearchError(null);
    try {
      const res = await fetch('/api/research', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          symbol: selectedSymbol,
          shock,
          portfolio,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Market shock test failed');
      }
      const rep = data as ResearchReport;
      setShockReportsBySymbol((prev) => ({ ...prev, [rep.symbol]: rep }));
      const shockDoc = rep.documents.find((d) => d.id === 'SHOCK-1');
      if (shockDoc && !shockDoc.quarantined) {
        setReportsBySymbol((prev) => ({ ...prev, [rep.symbol]: rep }));
      }
    } catch (err) {
      setResearchError(err instanceof Error ? err.message : 'Shock simulation failed');
    } finally {
      setShockLoading(false);
    }
  };

  const handleQuickPaperTrade = (allocationPct: number) => {
    if (!quote) return;
    const summary = computePortfolioSummary(portfolio, livePricesMap);
    const targetRupees = (allocationPct / 100) * summary.totalValue;
    const shares = Math.max(1, Math.floor(targetRupees / quote.price));
    const rep = reportsBySymbol[selectedSymbol];

    const result = executeRiskCheckedPaperTrade({
      portfolio,
      quote,
      side: 'BUY',
      requestedShares: shares,
      livePrices: livePricesMap,
      lastProbability: rep?.judgeVerdict.probability,
      lastDirection: rep?.judgeVerdict.direction,
    });
    setPortfolio(result.nextPortfolio);
    setTradeBanner(result.message);
    setActiveSlide('portfolio');
  };

  const handlePortfolioTrade = (side: 'BUY' | 'SELL', shares: number) => {
    if (!quote) {
      return { message: 'Select an NSE ticker first.', rejected: true };
    }
    const rep = reportsBySymbol[selectedSymbol];
    const result = executeRiskCheckedPaperTrade({
      portfolio,
      quote,
      side,
      requestedShares: shares,
      livePrices: livePricesMap,
      lastProbability: rep?.judgeVerdict.probability,
      lastDirection: rep?.judgeVerdict.direction,
    });
    setPortfolio(result.nextPortfolio);
    return { message: result.message, rejected: result.rejected };
  };

  const handleResetPortfolio = () => {
    const fresh: PortfolioState = {
      startingCapital: RISK_LIMITS.STARTING_CAPITAL,
      cash: RISK_LIMITS.STARTING_CAPITAL,
      positions: [],
      trades: [],
    };
    savePortfolio(fresh);
    setPortfolio(fresh);
    setTradeBanner('Paper portfolio reset to ₹10,00,000.');
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = searchInput.trim().toUpperCase();
    if (!cleaned) return;
    const normalized =
      cleaned.endsWith('.NS') || cleaned.endsWith('.BO') ? cleaned : `${cleaned}.NS`;
    setSelectedSymbol(normalized);
    setSearchInput('');
    if (activeSlide === 'welcome' || activeSlide === 'settings') {
      setActiveSlide('workspace');
    }
  };

  const activeSlideIdx = SLIDES.findIndex((s) => s.id === activeSlide);
  const goPrevSlide = () => {
    const prevIdx = (activeSlideIdx - 1 + SLIDES.length) % SLIDES.length;
    setActiveSlide(SLIDES[prevIdx].id);
  };
  const goNextSlide = () => {
    const nextIdx = (activeSlideIdx + 1) % SLIDES.length;
    setActiveSlide(SLIDES[nextIdx].id);
  };

  const baselineReport = reportsBySymbol[selectedSymbol] ?? null;
  const shockReport = shockReportsBySymbol[selectedSymbol] ?? null;
  const activeReport =
    activeSlide === 'shock' || activeSlide === 'shield'
      ? shockReport ?? baselineReport
      : baselineReport;

  const docForDrawer = useMemo(() => {
    if (!inspectedDoc) return null;
    const pool = [...(shockReport?.documents ?? []), ...(baselineReport?.documents ?? [])];
    return pool.find((d) => d.id === inspectedDoc.docId) ?? null;
  }, [inspectedDoc, shockReport, baselineReport]);

  const portfolioSummary = useMemo(
    () => computePortfolioSummary(portfolio, livePricesMap),
    [portfolio, livePricesMap]
  );

  return (
    <div className="min-h-screen flex bg-[#F2F5FB] text-[#0F172A]">
      {/* Compact Deep Navy Left Sidebar with Small Linked Slide List */}
      <aside className="hidden lg:flex w-[212px] shrink-0 flex-col justify-between bg-gradient-to-b from-[#091134] via-[#0F1B4D] to-[#162564] text-white border-r border-indigo-950/60">
        <div className="p-3.5 space-y-4">
          {/* Compact Brand Lockup */}
          <button
            type="button"
            onClick={() => setActiveSlide('dashboard')}
            className="flex items-center gap-2 text-left w-full px-1"
          >
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-[#3B5BDB] to-[#6366F1] flex items-center justify-center shrink-0">
              <TrendingUp className="w-4 h-4 text-white" />
            </div>
            <div>
              <div className="text-sm font-bold tracking-tight font-display leading-tight">
                StockSense AI
              </div>
              <div className="text-[10px] text-indigo-200/75">Indian Equity Desk</div>
            </div>
          </button>

          {/* Small Linked Slide List */}
          <nav className="relative space-y-0.5" aria-label="Research workflow slides">
            <div
              className="absolute left-[14px] top-3 bottom-3 w-px bg-indigo-400/25 pointer-events-none"
              aria-hidden="true"
            />
            {SLIDES.map((s) => {
              const Icon = s.icon;
              const isActive = activeSlide === s.id;
              return (
                <button
                  key={s.id}
                  type="button"
                  aria-current={isActive ? 'page' : undefined}
                  onClick={() => setActiveSlide(s.id)}
                  className={`relative w-full px-2 py-1.5 rounded-md text-left flex items-center gap-2 text-[11px] font-medium transition-colors ${
                    isActive
                      ? 'bg-[#3B5BDB] text-white'
                      : 'text-indigo-100/80 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <span
                    className={`w-3.5 h-3.5 rounded-full flex items-center justify-center shrink-0 font-mono text-[9px] ${
                      isActive
                        ? 'bg-white text-[#3B5BDB] font-bold'
                        : 'bg-[#172566] text-indigo-200 border border-indigo-400/35'
                    }`}
                  >
                    {Number(s.num)}
                  </span>
                  <Icon className="w-3.5 h-3.5 shrink-0 opacity-85" />
                  <span className="truncate">{s.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Compact Bottom Sidebar Summary */}
        <div className="p-3 m-3 rounded-lg bg-white/8 border border-white/10 space-y-1">
          <div className="flex items-center justify-between text-[10px] text-indigo-200">
            <span>Equity</span>
            <span className="font-mono font-semibold text-white">
              {selectedSymbol.replace('.NS', '')}
            </span>
          </div>
          <div className="flex items-center justify-between text-[10px] text-indigo-200">
            <span>Paper</span>
            <span className="font-mono font-semibold text-emerald-300 tabular-nums">
              {formatINR(portfolioSummary.totalValue, true)}
            </span>
          </div>
          <div className="text-[10px] text-indigo-200/70 pt-1 border-t border-white/10 truncate">
            {profile.name}
          </div>
        </div>
      </aside>

      {/* Main Content Shell */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar with Search, Slide Stepper & Run Research CTA */}
        <header className="sticky top-0 z-30 bg-white border-b border-slate-200">
          <div className="max-w-[1280px] mx-auto px-4 lg:px-6 h-16 flex items-center justify-between gap-4">
            {/* Search & Quick Equity Switcher */}
            <div className="flex items-center gap-2.5 flex-1 max-w-md">
              <form onSubmit={handleSearchSubmit} className="relative flex-1" role="search">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
                <input
                  type="text"
                  aria-label="Search NSE companies"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="Search NSE companies (e.g. TCS, INFY)..."
                  className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:bg-white"
                />
              </form>

              <select
                aria-label="Select NSE stock"
                value={selectedSymbol}
                onChange={(e) => setSelectedSymbol(e.target.value)}
                className="hidden sm:block px-2.5 py-2 text-xs font-mono font-semibold bg-slate-50 border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-600"
              >
                {watchlist.length > 0 ? (
                  watchlist.map((w) => (
                    <option key={w.symbol} value={w.symbol}>
                      {w.shortSymbol}
                    </option>
                  ))
                ) : (
                  <option value={selectedSymbol}>{selectedSymbol.replace('.NS', '')}</option>
                )}
              </select>
            </div>

            {/* Slide Stepper Controls + Refresh + Run Research */}
            <div className="flex items-center gap-2.5 shrink-0">
              <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg">
                <button
                  type="button"
                  onClick={goPrevSlide}
                  className="p-1.5 rounded text-slate-600 hover:bg-white hover:text-slate-900 transition-colors"
                  aria-label="Previous slide"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
                <span className="px-2 font-mono text-[11px] font-semibold text-slate-700 whitespace-nowrap">
                  {SLIDES[activeSlideIdx]?.num} / {SLIDES.length}
                </span>
                <button
                  type="button"
                  onClick={goNextSlide}
                  className="p-1.5 rounded text-slate-600 hover:bg-white hover:text-slate-900 transition-colors"
                  aria-label="Next slide"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  loadWatchlist();
                  loadQuote(selectedSymbol);
                }}
                className="p-2 text-slate-500 hover:text-slate-900 border border-slate-200 rounded-lg bg-white"
                title="Refresh live NSE quotes"
                aria-label="Refresh live NSE quotes"
              >
                <RefreshCw className="w-3.5 h-3.5" />
              </button>

              <button
                type="button"
                disabled={researchLoading || quoteLoading}
                onClick={() => handleRunResearch(true)}
                className="px-4 py-2 text-xs font-semibold text-white bg-[#3B5BDB] hover:bg-[#324DC2] rounded-lg transition-colors whitespace-nowrap disabled:opacity-50"
              >
                {researchLoading ? 'Analyzing...' : 'Run AI Research'}
              </button>
            </div>
          </div>

          {/* Compact Mobile / Tablet Linked Slide Strip */}
          <nav
            aria-label="Mobile workflow slides"
            className="lg:hidden border-t border-slate-200 px-3 py-1.5 flex items-center gap-1 overflow-x-auto bg-slate-50"
          >
            {SLIDES.map((s) => (
              <button
                key={s.id}
                type="button"
                aria-current={activeSlide === s.id ? 'page' : undefined}
                onClick={() => setActiveSlide(s.id)}
                className={`px-2 py-0.5 text-[11px] font-medium rounded whitespace-nowrap shrink-0 ${
                  activeSlide === s.id
                    ? 'bg-[#3B5BDB] text-white'
                    : 'bg-white text-slate-700 border border-slate-200'
                }`}
              >
                {Number(s.num)}. {s.label}
              </button>
            ))}
          </nav>
        </header>

        {/* Active Slide Viewport */}
        <main className="flex-1 max-w-[1280px] w-full mx-auto px-4 lg:px-6 py-6 space-y-5">
          {quoteError && (
            <div
              role="alert"
              aria-live="polite"
              className="bg-red-50 border border-red-200 text-red-800 rounded-xl px-4 py-3 text-sm"
            >
              {quoteError}
            </div>
          )}
          {researchError && (
            <div
              role="alert"
              aria-live="polite"
              className="bg-red-50 border border-red-200 text-red-800 rounded-xl px-4 py-3 text-sm"
            >
              {researchError}
            </div>
          )}
          {tradeBanner && (
            <div
              role="status"
              aria-live="polite"
              className="bg-indigo-50 border border-indigo-200 text-indigo-900 rounded-xl px-4 py-3 text-xs flex items-center justify-between gap-2"
            >
              <span>{tradeBanner}</span>
              <button
                type="button"
                onClick={() => setTradeBanner(null)}
                className="font-semibold underline"
              >
                Dismiss
              </button>
            </div>
          )}

          {activeSlide === 'welcome' && (
            <WelcomeSlide
              profile={profile}
              onSignIn={(name, email) => {
                updateProfile({ ...profile, name, email });
                setActiveSlide('dashboard');
              }}
              onEnterGuest={() => setActiveSlide('dashboard')}
            />
          )}

          {activeSlide === 'dashboard' && (
            <DashboardSlide
              indices={indices}
              watchlist={watchlist}
              watchlistLoading={watchlistLoading}
              selectedSymbol={selectedSymbol}
              reportsBySymbol={reportsBySymbol}
              onSelectSymbolAndOpen={(sym) => {
                setSelectedSymbol(sym);
                setActiveSlide('workspace');
              }}
              onStartResearch={() => handleRunResearch(true)}
            />
          )}

          {activeSlide === 'workspace' && (
            <WorkspaceSlide
              quote={quote}
              quoteLoading={quoteLoading}
              report={baselineReport}
              researchLoading={researchLoading}
              onRunResearch={() => handleRunResearch(true)}
              onOpenDebate={() => setActiveSlide('debate')}
              onInspectDoc={(docId) => setInspectedDoc({ docId })}
            />
          )}

          {activeSlide === 'debate' && (
            <DebateSlide
              report={baselineReport}
              loading={researchLoading}
              onRunResearch={() => handleRunResearch(true)}
              onInspectDoc={(docId, quotedPassage) =>
                setInspectedDoc({ docId, quotedPassage })
              }
              onQuickPaperTrade={handleQuickPaperTrade}
              onOpenSources={() => setActiveSlide('sources')}
            />
          )}

          {activeSlide === 'sources' && (
            <SourcesSlide
              report={activeReport}
              onInspectDoc={(docId) => setInspectedDoc({ docId })}
              onRunResearch={() => handleRunResearch(true)}
            />
          )}

          {activeSlide === 'portfolio' && (
            <PortfolioDonutSlide
              portfolio={portfolio}
              activeQuote={quote}
              livePrices={livePricesMap}
              onExecuteTrade={handlePortfolioTrade}
              onOpenLedger={() => setActiveSlide('ledger')}
            />
          )}

          {activeSlide === 'shock' && (
            <ShockSimulatorView
              activeQuote={quote}
              baselineReport={baselineReport}
              shockReport={shockReport}
              loading={shockLoading}
              onRunShock={handleRunShock}
              onInspectDoc={(docId) => setInspectedDoc({ docId })}
              onOpenAnalytics={() => setActiveSlide('analytics')}
            />
          )}

          {activeSlide === 'analytics' && (
            <AnalyticsSlide
              quote={quote}
              report={activeReport}
              portfolio={portfolio}
              livePrices={livePricesMap}
              betas={betasMap}
            />
          )}

          {activeSlide === 'explainer' && (
            <ExplainerSlide
              report={activeReport}
              defaultLanguage={profile.defaultLanguage}
              onRunResearch={() => handleRunResearch(false)}
            />
          )}

          {activeSlide === 'shield' && (
            <EvidenceShieldView
              report={shockReport ?? baselineReport}
              onInspectDoc={(docId) => setInspectedDoc({ docId })}
              onRunResearch={() => handleRunResearch(true)}
            />
          )}

          {activeSlide === 'ledger' && (
            <PortfolioRiskView
              portfolio={portfolio}
              activeQuote={quote}
              livePrices={livePricesMap}
              betas={betasMap}
              onExecuteTrade={handlePortfolioTrade}
              onResetPortfolio={handleResetPortfolio}
              onSelectSymbol={(sym) => {
                setSelectedSymbol(sym);
                setActiveSlide('workspace');
              }}
            />
          )}

          {activeSlide === 'settings' && (
            <SettingsSlide
              profile={profile}
              onUpdateProfile={updateProfile}
              onResetPortfolio={handleResetPortfolio}
              onOpenWelcome={() => setActiveSlide('welcome')}
            />
          )}
        </main>

        {/* Bottom Educational Guardrail Footer */}
        <footer className="bg-white border-t border-slate-200 mt-auto">
          <div className="max-w-[1280px] mx-auto px-4 lg:px-6 py-3.5 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500">
            <span>
              StockSense AI · Educational paper-trading research only. Not SEBI-registered advice.
              No guaranteed returns.
            </span>
            <span className="font-mono">
              Slide {SLIDES[activeSlideIdx]?.num}: {SLIDES[activeSlideIdx]?.label}
            </span>
          </div>
        </footer>
      </div>

      <EvidenceDrawer
        doc={docForDrawer}
        highlightedQuote={inspectedDoc?.quotedPassage}
        onClose={() => setInspectedDoc(null)}
      />
    </div>
  );
}
