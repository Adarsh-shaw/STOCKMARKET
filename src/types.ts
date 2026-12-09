export type SourceType =
  | 'market_data'
  | 'benchmark'
  | 'news'
  | 'exchange_filing'
  | 'market_shock';

export type VerificationStatus =
  | 'VERIFIED'
  | 'UNVERIFIED_RUMOUR'
  | 'COORDINATED_HYPE'
  | 'PROMPT_INJECTION';

export interface PricePoint {
  date: string;
  close: number;
  volume?: number;
}

export interface MarketMetrics {
  return1W: number;
  return1M: number;
  return3M: number;
  niftyReturn1M: number;
  relative1M: number;
  annualizedVol30D: number;
  betaEstimate: number;
}

export interface MarketQuote {
  symbol: string;
  shortSymbol: string;
  companyName: string;
  sector: string;
  currency: string;
  price: number;
  previousClose: number;
  change: number;
  changePercent: number;
  dayHigh: number;
  dayLow: number;
  fiftyTwoWeekHigh: number;
  fiftyTwoWeekLow: number;
  volume: number;
  marketTime: string;
  dataSource: string;
  history: PricePoint[];
  niftyHistory: PricePoint[];
  metrics: MarketMetrics;
}

export interface WatchlistItem {
  symbol: string;
  shortSymbol: string;
  companyName: string;
  sector: string;
  price: number;
  changePercent: number;
}

export interface MarketIndexQuote {
  symbol: string;
  name: string;
  price: number;
  changePercent: number;
}

export interface UserProfileSettings {
  name: string;
  email: string;
  defaultLanguage: string;
  riskProfile: 'Conservative' | 'Balanced' | 'Growth';
  shockAlerts: boolean;
  citationAlerts: boolean;
}

export interface EvidenceDocument {
  id: string;
  title: string;
  source: string;
  sourceType: SourceType;
  publishedAt: string;
  url?: string;
  passage: string;
  verificationStatus: VerificationStatus;
  quarantined: boolean;
  shieldReason: string;
  detectedPatterns: string[];
}

export interface CitedClaim {
  claim: string;
  docIds: string[];
  quotedPassage: string;
  verified: boolean;
}

export interface AgentArgument {
  agentName: string;
  stance: 'BULLISH' | 'BEARISH' | 'NEUTRAL_RISK';
  headline: string;
  summary: string;
  points: CitedClaim[];
}

export interface JudgeVerdict {
  direction: 'OUTPERFORM NIFTY 50' | 'INLINE WITH NIFTY 50' | 'UNDERPERFORM NIFTY 50';
  probability: number;
  horizonWeeks: number;
  expectedRelativeReturnRange: string;
  thesisSummary: string;
  keyDrivers: CitedClaim[];
  invalidationTriggers: string[];
  suggestedAction: 'BUY' | 'HOLD' | 'TRIM' | 'AVOID';
  requestedAllocationPct: number;
  riskCappedAllocationPct: number;
  riskCapReason: string;
}

export interface PlainLanguageBrief {
  language: string;
  summary: string;
  rupeeAnalogy: string;
  whatCouldGoRight: string;
  whatCouldGoWrong: string;
  disclaimer: string;
}

export interface ShockInput {
  type: 'real_macro' | 'fake_rumour' | 'prompt_injection' | 'custom';
  title: string;
  rawText: string;
  sourceLabel?: string;
}

export interface ResearchReport {
  id: string;
  symbol: string;
  companyName: string;
  sector: string;
  generatedAt: string;
  quoteSnapshot: MarketQuote;
  shockApplied?: ShockInput;
  documents: EvidenceDocument[];
  shieldSummary: {
    totalInspected: number;
    verifiedCount: number;
    quarantinedCount: number;
    injectionBlocked: boolean;
    rumourBlocked: boolean;
    notes: string;
  };
  debate: AgentArgument[];
  judgeVerdict: JudgeVerdict;
  citationAudit: {
    totalClaims: number;
    verifiedClaims: number;
    rejectedUnsourcedCount: number;
    accuracyPct: number;
  };
  plainLanguageBrief: PlainLanguageBrief;
}

export interface PaperPosition {
  symbol: string;
  companyName: string;
  sector: string;
  shares: number;
  avgCost: number;
  lastProbability?: number;
  lastDirection?: string;
}

export interface PaperTrade {
  id: string;
  timestamp: string;
  symbol: string;
  companyName: string;
  sector: string;
  side: 'BUY' | 'SELL';
  shares: number;
  price: number;
  totalValue: number;
  riskChecked: boolean;
  cappedFromShares?: number;
  note: string;
}

export interface PortfolioState {
  startingCapital: number;
  cash: number;
  positions: PaperPosition[];
  trades: PaperTrade[];
}
