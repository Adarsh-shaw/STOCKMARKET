import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  buildEvidenceCorpus,
  getMarketQuote,
  getWatchlistQuotes,
} from './server/marketData.ts';
import {
  runFullResearchPipeline,
  synthesizeVoiceBrief,
  translatePlainBrief,
} from './server/researchEngine.ts';
import type { PlainLanguageBrief, PortfolioState, ShockInput } from './src/types.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === 'production';

async function createApp() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, timestamp: new Date().toISOString() });
  });

  app.get('/api/watchlist', async (_req, res) => {
    try {
      const data = await getWatchlistQuotes();
      res.json(data);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to fetch NSE watchlist';
      res.status(502).json({ error: message });
    }
  });

  app.get('/api/quote/:symbol', async (req, res) => {
    try {
      const quote = await getMarketQuote(req.params.symbol);
      res.json(quote);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to fetch market quote';
      res.status(404).json({ error: message });
    }
  });

  app.post('/api/research', async (req, res) => {
    try {
      if (!process.env.GEMINI_API_KEY) {
        res.status(500).json({
          error: 'GEMINI_API_KEY is not configured. Please add it in Settings > Secrets.',
        });
        return;
      }

      const { symbol, shock, portfolio } = req.body as {
        symbol?: string;
        shock?: ShockInput;
        portfolio?: PortfolioState;
      };

      if (!symbol || typeof symbol !== 'string') {
        res.status(400).json({ error: 'A valid NSE ticker symbol is required (e.g. RELIANCE.NS).' });
        return;
      }

      const quote = await getMarketQuote(symbol);
      const rawDocuments = await buildEvidenceCorpus(quote);
      const report = await runFullResearchPipeline({
        quote,
        rawDocuments,
        shock,
        portfolio,
      });

      res.json(report);
    } catch (err) {
      console.error('Research pipeline error:', err);
      const message = err instanceof Error ? err.message : 'Multi-agent research pipeline failed';
      res.status(500).json({ error: message });
    }
  });

  app.post('/api/translate-brief', async (req, res) => {
    try {
      if (!process.env.GEMINI_API_KEY) {
        res.status(500).json({ error: 'GEMINI_API_KEY is not configured.' });
        return;
      }

      const { brief, language, companyName } = req.body as {
        brief?: PlainLanguageBrief;
        language?: string;
        companyName?: string;
      };

      if (!brief || !language) {
        res.status(400).json({ error: 'Brief payload and target language are required.' });
        return;
      }

      const translated = await translatePlainBrief(
        brief,
        language,
        companyName || 'this NSE company'
      );
      res.json(translated);
    } catch (err) {
      console.error('Translation error:', err);
      const message = err instanceof Error ? err.message : 'Language translation failed';
      res.status(500).json({ error: message });
    }
  });

  app.post('/api/voice-brief', async (req, res) => {
    try {
      if (!process.env.GEMINI_API_KEY) {
        res.status(500).json({ error: 'GEMINI_API_KEY is not configured.' });
        return;
      }

      const { text, language } = req.body as { text?: string; language?: string };
      if (!text || !text.trim()) {
        res.status(400).json({ error: 'Text for voice synthesis is required.' });
        return;
      }

      const audioBase64 = await synthesizeVoiceBrief(text.slice(0, 1400), language || 'English');
      res.json({ audioBase64, mimeType: 'audio/wav' });
    } catch (err) {
      console.error('Voice synthesis error:', err);
      const message = err instanceof Error ? err.message : 'Voice briefing generation failed';
      res.status(500).json({ error: message });
    }
  });

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('/{*splat}', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Pramana Research Desk server listening on http://0.0.0.0:${PORT}`);
  });
}

createApp();
