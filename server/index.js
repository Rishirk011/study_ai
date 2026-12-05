const path = require('path');
const fs = require('fs');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const express = require('express');
const cors = require('cors');
const multer = require('multer');

const pdf = require('./services/pdfService');
const { scrapeAllSources } = require('./services/scraperService');
const { getAiConfig, extractSyllabusTopics, generateAnswer } = require('./services/aiService');
const { MODES, LEVELS, FORMATS } = require('./services/answerSpec');
const { getSupabase, getSavedHistory, saveStudyHistory } = require('./services/supabaseService');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json({ limit: '5mb' }));

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 20 * 1024 * 1024 } });

// Forward async errors to the error handler at the bottom.
const route = (fn) => (req, res, next) => fn(req, res).catch(next);
const fail = (status, message) => Object.assign(new Error(message), { status });

app.get('/api/health', (req, res) => {
  const ai = getAiConfig();
  res.json({
    ok: true,
    aiConfigured: Boolean(ai),
    aiProvider: ai?.provider || null,
    supabaseConfigured: Boolean(getSupabase()),
  });
});

app.post('/api/syllabus/extract', upload.single('file'), route(async (req, res) => {
  const text = req.file
    ? (await pdf.extractText(req.file)).text.trim()
    : String(req.body?.text || '').trim();

  if (text.length < 10) throw fail(400, 'Paste syllabus text or upload a readable PDF/TXT.');
  res.json(await extractSyllabusTopics(text));
}));

app.post('/api/notes/upload', upload.single('file'), route(async (req, res) => {
  if (!req.file) throw fail(400, 'Select a PDF or TXT file.');
  res.json(await pdf.indexUploadedNotes(req.file));
}));

app.delete('/api/notes/:notesId', (req, res) => {
  pdf.deleteNotes(req.params.notesId);
  res.json({ ok: true });
});

// One request = one topic + mode + level (+ format for exam).
app.post('/api/topics/answer', route(async (req, res) => {
  const body = req.body || {};
  const topic = String(body.topic || '').trim().slice(0, 200);
  const mode = body.mode || 'exam';
  const level = body.level || 'average';
  const format = body.format || 'short';
  const sourceFilter = body.sourceFilter || 'all';
  const { notesId } = body;

  if (!topic) throw fail(400, 'Topic is required.');
  if (!MODES.includes(mode) || !LEVELS.includes(level) || !FORMATS.includes(format)) {
    throw fail(400, 'Invalid mode, level or format.');
  }

  const notesExpired = Boolean(notesId) && !pdf.hasNotes(notesId);
  const useNotes = notesId && !notesExpired && ['all', 'pdf'].includes(sourceFilter);
  const notes = useNotes ? pdf.searchNotesByTopic(notesId, topic) : { matches: [], fileName: '' };

  if (sourceFilter === 'pdf' && !notes.matches.length) {
    throw fail(404, notesId && !notesExpired
      ? 'This topic was not found in your notes. Switch to "All Sources".'
      : 'Your notes are not loaded. Upload the notes PDF again.');
  }

  const scraped = await scrapeAllSources(topic, sourceFilter);
  if (sourceFilter === 'gfg' && !scraped.length) {
    throw fail(404, 'No GeeksforGeeks page could be fetched for this topic. Switch to "All Sources".');
  }

  // Capped so one request fits inside the free-tier tokens-per-minute limit.
  const context = [
    notes.matches.join('\n\n').slice(0, 3500),
    scraped.map((s) => `[${s.label}] ${s.content.slice(0, 900)}`).join('\n\n').slice(0, 2500),
  ].filter(Boolean).join('\n\n');

  const sections = await generateAnswer({ topic, mode, level, format, context });

  const sources = [
    ...(notes.matches.length
      ? [{ source: 'pdf', label: 'Your PDF', title: notes.fileName, excerpt: notes.matches[0].slice(0, 420) }]
      : []),
    ...scraped.map(({ source, label, url }) => ({ source, label, url })),
    { source: 'ai', label: 'AI' },
  ];

  res.json({ topic, mode, level, format, sections, sources, notesExpired });
}));

app.get('/api/history', route(async (req, res) => {
  res.json({ items: await getSavedHistory() });
}));

app.post('/api/history', route(async (req, res) => {
  res.json({ saved: await saveStudyHistory(req.body) });
}));

app.use('/api', (req, res) => res.status(404).json({ error: 'API route not found.' }));

// Serve the built frontend (npm run build && npm start)
const clientDist = path.join(__dirname, '..', 'client', 'dist');
if (fs.existsSync(clientDist)) {
  app.use(express.static(clientDist));
  app.get('*', (req, res) => res.sendFile(path.join(clientDist, 'index.html')));
}

app.use((err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    return res.status(400).json({ error: 'File is too large (limit 20 MB).' });
  }
  const status = err.status || 500;
  if (status >= 500) console.error(err.message);
  res.status(status).json({ error: err.message || 'Something went wrong.' });
});

app.listen(PORT, () => {
  console.log(`StudyAI running on http://localhost:${PORT}`);
  if (!getAiConfig()) console.warn('WARNING: no AI key found in server/.env');
});
