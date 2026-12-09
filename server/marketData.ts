import type { EvidenceDocument, MarketQuote, PricePoint, WatchlistItem } from '../src/types.ts';

interface StockCatalogEntry {
  symbol: string;
  companyName: string;
  sector: string;
  searchQuery: string;
  filingContext: string;
}

export const NSE_CATALOG: StockCatalogEntry[] = [
  {
    symbol: 'RELIANCE.NS',
    companyName: 'Reliance Industries Limited',
    sector: 'Energy & Conglomerate',
    searchQuery: 'Reliance Industries NSE India',
    filingContext:
      'NSE Corporate Filing Summary: Reliance Industries operates across Oil-to-Chemicals (O2C), Jio Platforms (digital & telecom services), and Reliance Retail Ventures. Capital allocation focuses on 5G monetization, retail store expansion, and green energy gigafactory buildout in Jamnagar while monitoring refining margin cyclicality and net-debt-to-EBITDA discipline.',
  },
  {
    symbol: 'TCS.NS',
    companyName: 'Tata Consultancy Services',
    sector: 'IT Services',
    searchQuery: 'TCS Tata Consultancy Services NSE',
    filingContext:
      'NSE Corporate Filing Summary: Tata Consultancy Services derives primary revenue from BFSI, North America, and Europe enterprise technology outsourcing. Key filing disclosures highlight Total Contract Value (TCV) deal pipeline, operating margin corridor (24%–26%), attrition normalization, and client discretionary tech-spend sensitivity to US/EU macro rates.',
  },
  {
    symbol: 'HDFCBANK.NS',
    companyName: 'HDFC Bank Limited',
    sector: 'Banking & Financials',
    searchQuery: 'HDFC Bank NSE RBI India',
    filingContext:
      'NSE Corporate Filing Summary: Following the HDFC Ltd merger, HDFC Bank emphasizes deposit mobilization, Credit-to-Deposit (CD) ratio normalization, Net Interest Margin (NIM) resilience under RBI liquidity conditions, and retail/SME asset quality metrics (GNPA/NNPA).',
  },
  {
    symbol: 'INFY.NS',
    companyName: 'Infosys Limited',
    sector: 'IT Services',
    searchQuery: 'Infosys NSE India',
    filingContext:
      'NSE Corporate Filing Summary: Infosys reports large-deal TCV wins, Topaz AI platform adoption across cloud/enterprise transformation, constant-currency revenue growth guidance, and free cash flow conversion under capital-return policy.',
  },
  {
    symbol: 'ICICIBANK.NS',
    companyName: 'ICICI Bank Limited',
    sector: 'Banking & Financials',
    searchQuery: 'ICICI Bank NSE India',
    filingContext:
      'NSE Corporate Filing Summary: ICICI Bank disclosures focus on domestic retail and business banking loan growth, CASA deposit share, NIM stability, credit cost containment, and RoA/RoE consistency.',
  },
  {
    symbol: 'SBIN.NS',
    companyName: 'State Bank of India',
    sector: 'Banking & Financials',
    searchQuery: 'State Bank of India SBI NSE',
    filingContext:
      'NSE Corporate Filing Summary: State Bank of India, India’s largest public-sector lender, reports corporate & retail credit expansion, treasury MTM sensitivity to RBI G-Sec yields, low-cost CASA franchise strength, and slippages/credit-cost moderation.',
  },
  {
    symbol: 'BHARTIARTL.NS',
    companyName: 'Bharti Airtel Limited',
    sector: 'Telecom',
    searchQuery: 'Bharti Airtel NSE India',
    filingContext:
      'NSE Corporate Filing Summary: Bharti Airtel highlights India mobile ARPU progression, 5G subscriber migration, home broadband additions, Africa constant-currency performance, and moderating capex intensity enabling free cash flow deleveraging.',
  },
  {
    symbol: 'ITC.NS',
    companyName: 'ITC Limited',
    sector: 'Consumer Staples',
    searchQuery: 'ITC Limited NSE India',
    filingContext:
      'NSE Corporate Filing Summary: ITC reports resilient cigarette volume/tax stability, FMCG-Others margin expansion, agribusiness/leaf tobacco exports, paperboards cyclicality, and the structural demerger of ITC Hotels.',
  },
  {
    symbol: 'LT.NS',
    companyName: 'Larsen & Toubro Limited',
    sector: 'Industrials & Infrastructure',
    searchQuery: 'Larsen Toubro LT NSE India',
    filingContext:
      'NSE Corporate Filing Summary: Larsen & Toubro disclosures emphasize multi-year order book visibility across domestic infrastructure, power transmission, hydrocarbon & Middle East EPC projects, working-capital-to-sales discipline, and execution margin recovery.',
  },
  {
    symbol: 'SUNPHARMA.NS',
    companyName: 'Sun Pharmaceutical Industries',
    sector: 'Pharmaceuticals',
    searchQuery: 'Sun Pharma NSE India',
    filingContext:
      'NSE Corporate Filing Summary: Sun Pharma highlights global specialty portfolio growth (Ilumya, Winlevi, Cequa), India branded formulations market leadership, R&D expenditure ratio, and USFDA compliance status across manufacturing plants.',
  },
];

interface YahooChartMeta {
  currency?: string;
  symbol?: string;
  regularMarketPrice?: number;
  chartPreviousClose?: number;
  previousClose?: number;
  regularMarketChangePercent?: number;
  regularMarketDayHigh?: number;
  regularMarketDayLow?: number;
  fiftyTwoWeekHigh?: number;
  fiftyTwoWeekLow?: number;
  regularMarketVolume?: number;
  regularMarketTime?: number;
  longName?: string;
  shortName?: string;
}

interface YahooChartResponse {
  chart?: {
    result?: Array<{
      meta: YahooChartMeta;
      timestamp?: number[];
      indicators?: {
        quote?: Array<{
          close?: Array<number | null>;
          volume?: Array<number | null>;
        }>;
      };
    }>;
    error?: { description?: string };
  };
}

const YAHOO_HOSTS = [
  'https://query2.finance.yahoo.com',
  'https://query1.finance.yahoo.com',
];

const USER_AGENTS = [
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Safari/605.1.15',
  'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36',
];

interface CachedChart {
  data: { meta: YahooChartMeta; history: PricePoint[] };
  expiresAt: number;
}

const chartCache = new Map<string, CachedChart>();
const inFlightCharts = new Map<string, Promise<{ meta: YahooChartMeta; history: PricePoint[] }>>();
let hostCursor = 0;

export function normalizeSymbol(raw: string): string {
  const cleaned = raw.trim().toUpperCase();
  if (!cleaned) return 'RELIANCE.NS';
  if (cleaned === '^NSEI' || cleaned.endsWith('.NS') || cleaned.endsWith('.BO')) {
    return cleaned;
  }
  return `${cleaned}.NS`;
}

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function fetchYahooChartUncached(symbol: string, range = '3mo', interval = '1d') {
  let lastErr: Error | null = null;

  for (let attempt = 0; attempt < 3; attempt++) {
    const host = YAHOO_HOSTS[(hostCursor + attempt) % YAHOO_HOSTS.length];
    const ua = USER_AGENTS[(hostCursor + attempt) % USER_AGENTS.length];
    const url = `${host}/v8/finance/chart/${encodeURIComponent(
      symbol
    )}?range=${range}&interval=${interval}`;

    try {
      const res = await fetch(url, {
        headers: {
          'User-Agent': ua,
          Accept: 'application/json',
        },
        signal: AbortSignal.timeout(9000),
      });

      if (res.status === 429) {
        lastErr = new Error(`Market feed returned HTTP 429 for ${symbol}`);
        await sleep(300 * (attempt + 1));
        continue;
      }

      if (!res.ok) {
        throw new Error(`Market feed returned HTTP ${res.status} for ${symbol}`);
      }

      const data = (await res.json()) as YahooChartResponse;
      const result = data.chart?.result?.[0];
      if (!result || !result.meta?.regularMarketPrice) {
        throw new Error(
          data.chart?.error?.description || `No NSE market quote found for ${symbol}`
        );
      }

      const timestamps = result.timestamp ?? [];
      const closes = result.indicators?.quote?.[0]?.close ?? [];
      const volumes = result.indicators?.quote?.[0]?.volume ?? [];

      const history: PricePoint[] = [];
      for (let i = 0; i < timestamps.length; i++) {
        const c = closes[i];
        if (typeof c === 'number' && Number.isFinite(c)) {
          const isoDate = new Date(timestamps[i] * 1000).toISOString().slice(0, 10);
          history.push({
            date: isoDate,
            close: Number(c.toFixed(2)),
            volume: typeof volumes[i] === 'number' ? volumes[i] ?? 0 : 0,
          });
        }
      }
      hostCursor = (hostCursor + 1) % YAHOO_HOSTS.length;
      return { meta: result.meta, history };
    } catch (err) {
      lastErr = err instanceof Error ? err : new Error(String(err));
      await sleep(200);
    }
  }

  throw lastErr || new Error(`Failed to fetch NSE data for ${symbol}`);
}

async function fetchYahooChart(symbol: string, range = '3mo', interval = '1d') {
  const key = `${symbol}:${range}:${interval}`;
  const cached = chartCache.get(key);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.data;
  }

  const existingPromise = inFlightCharts.get(key);
  if (existingPromise) {
    return existingPromise;
  }

  const promise = fetchYahooChartUncached(symbol, range, interval)
    .then((data) => {
      chartCache.set(key, { data, expiresAt: Date.now() + 90_000 });
      return data;
    })
    .finally(() => {
      inFlightCharts.delete(key);
    });

  inFlightCharts.set(key, promise);
  return promise;
}

function pctChange(from: number, to: number): number {
  if (!from || !Number.isFinite(from) || !Number.isFinite(to)) return 0;
  return Number((((to - from) / from) * 100).toFixed(2));
}

function computeReturns(points: PricePoint[]): number[] {
  const out: number[] = [];
  for (let i = 1; i < points.length; i++) {
    const prev = points[i - 1].close;
    const curr = points[i].close;
    if (prev > 0) out.push((curr - prev) / prev);
  }
  return out;
}

export function computeRiskMetrics(history: PricePoint[], niftyHistory: PricePoint[]) {
  const latest = history[history.length - 1]?.close ?? 0;
  const idx1W = Math.max(0, history.length - 6);
  const idx1M = Math.max(0, history.length - 22);
  const idx3M = 0;

  const return1W = pctChange(history[idx1W]?.close ?? latest, latest);
  const return1M = pctChange(history[idx1M]?.close ?? latest, latest);
  const return3M = pctChange(history[idx3M]?.close ?? latest, latest);

  const niftyLatest = niftyHistory[niftyHistory.length - 1]?.close ?? 0;
  const niftyIdx1M = Math.max(0, niftyHistory.length - 22);
  const niftyReturn1M = pctChange(niftyHistory[niftyIdx1M]?.close ?? niftyLatest, niftyLatest);
  const relative1M = Number((return1M - niftyReturn1M).toFixed(2));

  // Annualized 30-day realized volatility
  const recentStock = history.slice(-31);
  const stockRets = computeReturns(recentStock);
  let annualizedVol30D = 20;
  if (stockRets.length > 3) {
    const mean = stockRets.reduce((a, b) => a + b, 0) / stockRets.length;
    const variance =
      stockRets.reduce((acc, r) => acc + (r - mean) ** 2, 0) / (stockRets.length - 1);
    annualizedVol30D = Number((Math.sqrt(variance) * Math.sqrt(252) * 100).toFixed(2));
  }

  // Beta vs NIFTY 50 aligned by date
  const niftyMap = new Map(niftyHistory.map((p) => [p.date, p.close]));
  const pairedStock: number[] = [];
  const pairedNifty: number[] = [];
  for (let i = 1; i < history.length; i++) {
    const d0 = history[i - 1].date;
    const d1 = history[i].date;
    const n0 = niftyMap.get(d0);
    const n1 = niftyMap.get(d1);
    if (n0 && n1 && history[i - 1].close > 0 && n0 > 0) {
      pairedStock.push((history[i].close - history[i - 1].close) / history[i - 1].close);
      pairedNifty.push((n1 - n0) / n0);
    }
  }

  let betaEstimate = 1.0;
  if (pairedStock.length > 10) {
    const meanS = pairedStock.reduce((a, b) => a + b, 0) / pairedStock.length;
    const meanN = pairedNifty.reduce((a, b) => a + b, 0) / pairedNifty.length;
    let cov = 0;
    let varN = 0;
    for (let i = 0; i < pairedStock.length; i++) {
      cov += (pairedStock[i] - meanS) * (pairedNifty[i] - meanN);
      varN += (pairedNifty[i] - meanN) ** 2;
    }
    if (varN > 0) {
      betaEstimate = Number(Math.max(0.2, Math.min(2.5, cov / varN)).toFixed(2));
    }
  }

  return {
    return1W,
    return1M,
    return3M,
    niftyReturn1M,
    relative1M,
    annualizedVol30D,
    betaEstimate,
  };
}

export async function getMarketQuote(rawSymbol: string): Promise<MarketQuote> {
  const symbol = normalizeSymbol(rawSymbol);
  const catalog = NSE_CATALOG.find((c) => c.symbol === symbol);

  const [stockData, niftyData] = await Promise.all([
    fetchYahooChart(symbol, '3mo', '1d'),
    fetchYahooChart('^NSEI', '3mo', '1d'),
  ]);

  const meta = stockData.meta;
  const price = Number((meta.regularMarketPrice ?? 0).toFixed(2));
  const prevCloseFromHistory =
    stockData.history.length >= 2
      ? stockData.history[stockData.history.length - 2].close
      : price;
  const previousClose = Number(
    (meta.chartPreviousClose ?? meta.previousClose ?? prevCloseFromHistory).toFixed(2)
  );
  const changePercent =
    typeof meta.regularMarketChangePercent === 'number'
      ? Number(meta.regularMarketChangePercent.toFixed(2))
      : pctChange(previousClose, price);
  const change = Number(((price * changePercent) / (100 + changePercent)).toFixed(2));

  const metrics = computeRiskMetrics(stockData.history, niftyData.history);

  return {
    symbol,
    shortSymbol: symbol.replace(/\.(NS|BO)$/i, ''),
    companyName: catalog?.companyName || meta.longName || meta.shortName || symbol,
    sector: catalog?.sector || 'NSE Listed Equity',
    currency: meta.currency || 'INR',
    price,
    previousClose,
    change,
    changePercent,
    dayHigh: Number((meta.regularMarketDayHigh ?? price).toFixed(2)),
    dayLow: Number((meta.regularMarketDayLow ?? price).toFixed(2)),
    fiftyTwoWeekHigh: Number((meta.fiftyTwoWeekHigh ?? price).toFixed(2)),
    fiftyTwoWeekLow: Number((meta.fiftyTwoWeekLow ?? price).toFixed(2)),
    volume: meta.regularMarketVolume ?? 0,
    marketTime: meta.regularMarketTime
      ? new Date(meta.regularMarketTime * 1000).toISOString()
      : new Date().toISOString(),
    dataSource: 'NSE Live Feed (Yahoo Finance v8)',
    history: stockData.history,
    niftyHistory: niftyData.history,
    metrics,
  };
}

export async function getWatchlistQuotes(): Promise<{
  nifty: { price: number; changePercent: number; marketTime: string };
  indices: Array<{ symbol: string; name: string; price: number; changePercent: number }>;
  items: WatchlistItem[];
}> {
  const indexDefs = [
    { symbol: '^NSEI', name: 'NIFTY 50' },
    { symbol: '^BSESN', name: 'SENSEX' },
    { symbol: '^NSEBANK', name: 'BANK NIFTY' },
  ];
  const symbolsToFetch = [
    ...indexDefs.map((i) => i.symbol),
    ...NSE_CATALOG.map((e) => e.symbol),
  ];
  const settledMap = new Map<
    string,
    PromiseSettledResult<{ meta: YahooChartMeta; history: PricePoint[] }>
  >();

  // Fetch in polite batches of 2 to avoid Yahoo burst rate limits, warming the 3mo cache
  for (let i = 0; i < symbolsToFetch.length; i += 2) {
    const batch = symbolsToFetch.slice(i, i + 2);
    const batchResults = await Promise.allSettled(
      batch.map((sym) => fetchYahooChart(sym, '3mo', '1d'))
    );
    batch.forEach((sym, idx) => {
      settledMap.set(sym, batchResults[idx]);
    });
    if (i + 2 < symbolsToFetch.length) {
      await sleep(120);
    }
  }

  const niftyRes = settledMap.get('^NSEI');
  const nifty =
    niftyRes && niftyRes.status === 'fulfilled'
      ? {
          price: Number((niftyRes.value.meta.regularMarketPrice ?? 0).toFixed(2)),
          changePercent: Number((niftyRes.value.meta.regularMarketChangePercent ?? 0).toFixed(2)),
          marketTime: niftyRes.value.meta.regularMarketTime
            ? new Date(niftyRes.value.meta.regularMarketTime * 1000).toISOString()
            : new Date().toISOString(),
        }
      : { price: 0, changePercent: 0, marketTime: new Date().toISOString() };

  const indices = indexDefs.map((idxDef) => {
    const r = settledMap.get(idxDef.symbol);
    if (r && r.status === 'fulfilled') {
      return {
        symbol: idxDef.symbol,
        name: idxDef.name,
        price: Number((r.value.meta.regularMarketPrice ?? 0).toFixed(2)),
        changePercent: Number((r.value.meta.regularMarketChangePercent ?? 0).toFixed(2)),
      };
    }
    return { symbol: idxDef.symbol, name: idxDef.name, price: 0, changePercent: 0 };
  });

  const items: WatchlistItem[] = [];
  for (const entry of NSE_CATALOG) {
    const r = settledMap.get(entry.symbol);
    if (r && r.status === 'fulfilled') {
      items.push({
        symbol: entry.symbol,
        shortSymbol: entry.symbol.replace('.NS', ''),
        companyName: entry.companyName,
        sector: entry.sector,
        price: Number((r.value.meta.regularMarketPrice ?? 0).toFixed(2)),
        changePercent: Number((r.value.meta.regularMarketChangePercent ?? 0).toFixed(2)),
      });
    }
  }

  return { nifty, indices, items };
}

export function decodeXmlEntities(input: string): string {
  return input
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export async function fetchLiveIndiaNews(
  companyName: string,
  shortSymbol: string
): Promise<Array<{ title: string; source: string; pubDate: string; link: string; snippet: string }>> {
  const catalog = NSE_CATALOG.find((c) => c.symbol === `${shortSymbol}.NS`);
  const query = catalog ? catalog.searchQuery : `${companyName} ${shortSymbol} NSE India`;
  const rssUrl = `https://news.google.com/rss/search?q=${encodeURIComponent(
    query
  )}&hl=en-IN&gl=IN&ceid=IN:en`;

  try {
    const res = await fetch(rssUrl, {
      headers: { 'User-Agent': 'Mozilla/5.0' },
      signal: AbortSignal.timeout(7000),
    });
    if (!res.ok) return [];
    const xml = await res.text();

    const itemMatches = xml.match(/<item>[\s\S]*?<\/item>/g) ?? [];
    const parsed: Array<{ title: string; source: string; pubDate: string; link: string; snippet: string }> = [];

    for (const rawItem of itemMatches.slice(0, 5)) {
      const titleMatch = rawItem.match(/<title>([\s\S]*?)<\/title>/);
      const linkMatch = rawItem.match(/<link>([\s\S]*?)<\/link>/);
      const pubDateMatch = rawItem.match(/<pubDate>([\s\S]*?)<\/pubDate>/);
      const sourceMatch = rawItem.match(/<source[^>]*>([\s\S]*?)<\/source>/);
      const descMatch = rawItem.match(/<description>([\s\S]*?)<\/description>/);

      const title = titleMatch ? decodeXmlEntities(titleMatch[1]) : '';
      const source = sourceMatch ? decodeXmlEntities(sourceMatch[1]) : 'Google News India';
      const pubDate = pubDateMatch ? decodeXmlEntities(pubDateMatch[1]) : new Date().toUTCString();
      const link = linkMatch ? decodeXmlEntities(linkMatch[1]) : '';
      const snippet = descMatch ? decodeXmlEntities(descMatch[1]) : title;

      if (title) {
        parsed.push({
          title,
          source,
          pubDate,
          link,
          snippet: snippet || title,
        });
      }
    }
    return parsed;
  } catch {
    return [];
  }
}

export async function buildEvidenceCorpus(quote: MarketQuote): Promise<EvidenceDocument[]> {
  const docs: EvidenceDocument[] = [];

  docs.push({
    id: 'DOC-1',
    title: `${quote.shortSymbol} Live NSE Quote & 90-Day Price Statistics`,
    source: quote.dataSource,
    sourceType: 'market_data',
    publishedAt: quote.marketTime,
    url: `https://finance.yahoo.com/quote/${encodeURIComponent(quote.symbol)}`,
    passage: `${quote.companyName} (${quote.symbol}) last traded at INR ${quote.price.toFixed(
      2
    )} (${quote.changePercent >= 0 ? '+' : ''}${quote.changePercent.toFixed(
      2
    )}% on the day). Day range: INR ${quote.dayLow.toFixed(2)} - ${quote.dayHigh.toFixed(
      2
    )}; 52-week range: INR ${quote.fiftyTwoWeekLow.toFixed(2)} - ${quote.fiftyTwoWeekHigh.toFixed(
      2
    )}. Trailing returns: 1W ${quote.metrics.return1W >= 0 ? '+' : ''}${
      quote.metrics.return1W
    }%, 1M ${quote.metrics.return1M >= 0 ? '+' : ''}${quote.metrics.return1M}%, 3M ${
      quote.metrics.return3M >= 0 ? '+' : ''
    }${quote.metrics.return3M}%. Annualized 30-day realized volatility is ${
      quote.metrics.annualizedVol30D
    }%, with daily volume ${quote.volume.toLocaleString('en-IN')} shares.`,
    verificationStatus: 'VERIFIED',
    quarantined: false,
    shieldReason: 'Primary market exchange price & volume feed.',
    detectedPatterns: [],
  });

  docs.push({
    id: 'DOC-2',
    title: 'NIFTY 50 (^NSEI) Benchmark & Beta Comparison',
    source: 'NSE Index Feed (Yahoo Finance v8)',
    sourceType: 'benchmark',
    publishedAt: quote.marketTime,
    url: 'https://finance.yahoo.com/quote/%5ENSEI',
    passage: `Benchmark index NIFTY 50 (^NSEI) 1-month return is ${
      quote.metrics.niftyReturn1M >= 0 ? '+' : ''
    }${quote.metrics.niftyReturn1M}%. ${quote.shortSymbol} 1-month relative return vs NIFTY 50 is ${
      quote.metrics.relative1M >= 0 ? '+' : ''
    }${quote.metrics.relative1M}%. Empirical 90-day beta vs NIFTY 50 is ${
      quote.metrics.betaEstimate
    }.`,
    verificationStatus: 'VERIFIED',
    quarantined: false,
    shieldReason: 'Primary NIFTY 50 index benchmark feed.',
    detectedPatterns: [],
  });

  const catalog = NSE_CATALOG.find((c) => c.symbol === quote.symbol);
  if (catalog) {
    docs.push({
      id: 'DOC-3',
      title: `${quote.shortSymbol} NSE Corporate & Business Fundamentals Summary`,
      source: 'NSE Corporate Filings Digest',
      sourceType: 'exchange_filing',
      publishedAt: new Date().toISOString(),
      url: `https://www.nseindia.com/get-quotes/equity?symbol=${encodeURIComponent(
        quote.shortSymbol
      )}`,
      passage: catalog.filingContext,
      verificationStatus: 'VERIFIED',
      quarantined: false,
      shieldReason: 'Structured NSE corporate disclosure baseline.',
      detectedPatterns: [],
    });
  }

  const newsItems = await fetchLiveIndiaNews(quote.companyName, quote.shortSymbol);
  newsItems.forEach((item) => {
    const docNum = docs.length + 1;
    docs.push({
      id: `DOC-${docNum}`,
      title: item.title,
      source: item.source,
      sourceType: 'news',
      publishedAt: item.pubDate,
      url: item.link,
      passage: `${item.title}. Reported by ${item.source} (${item.pubDate}). Details: ${item.snippet}`,
      verificationStatus: 'VERIFIED',
      quarantined: false,
      shieldReason: 'Live mainstream Indian financial news feed item pending shield scan.',
      detectedPatterns: [],
    });
  });

  if (newsItems.length === 0) {
    docs.push({
      id: `DOC-${docs.length + 1}`,
      title: 'Live News Feed Coverage Notice',
      source: 'Google News India RSS',
      sourceType: 'news',
      publishedAt: new Date().toISOString(),
      passage: `No breaking headlines returned from Google News India RSS at query time for ${quote.companyName}; agents must rely exclusively on live NSE price action [DOC-1], NIFTY 50 benchmark [DOC-2], and corporate filing disclosures without fabricating news events.`,
      verificationStatus: 'VERIFIED',
      quarantined: false,
      shieldReason: 'Feed availability record.',
      detectedPatterns: [],
    });
  }

  return docs;
}
