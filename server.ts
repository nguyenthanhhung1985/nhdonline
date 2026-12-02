import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import {
  handleExamEssaySample,
  handleExamGenerate,
  handleExamGradeEssay,
  handleExamSimilar,
  handleExamSocratic,
  handleReportWebhook,
} from './server/apiHandlers.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT || 3000);

const app = express();
app.use(express.json({ limit: '12mb' }));

app.post('/api/exam/generate', async (req, res) => {
  const result = await handleExamGenerate(req.body ?? {});
  res.status(result.status).json(result.body);
});

app.post('/api/exam/similar', async (req, res) => {
  const result = await handleExamSimilar(req.body ?? {});
  res.status(result.status).json(result.body);
});

app.post('/api/exam/socratic', async (req, res) => {
  const result = await handleExamSocratic(req.body ?? {});
  res.status(result.status).json(result.body);
});

app.post('/api/exam/essay-sample', async (req, res) => {
  const result = await handleExamEssaySample(req.body ?? {});
  res.status(result.status).json(result.body);
});

app.post('/api/exam/grade-essay', async (req, res) => {
  const result = await handleExamGradeEssay(req.body ?? {});
  res.status(result.status).json(result.body);
});

app.post('/api/report/webhook', async (req, res) => {
  const result = await handleReportWebhook(req.body ?? {});
  res.status(result.status).json(result.body);
});

app.get('/api/export/standalone-html', (_req, res) => {
  const standalonePath = path.resolve(__dirname, 'dist-standalone', 'index.html');
  if (!fs.existsSync(standalonePath)) {
    res.status(404).json({
      error: 'Chưa tìm thấy tệp index.html độc lập. Vui lòng chạy lệnh npm run build:standalone trước.',
    });
    return;
  }
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="index.html"');
  res.sendFile(standalonePath);
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
