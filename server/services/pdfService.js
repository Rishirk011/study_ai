const pdfParse = require('pdf-parse');
const crypto = require('crypto');

// In-memory store: notesId -> { fileName, chunks[] }. Cleared on server restart.
const notesStore = new Map();

function badFile(message) {
  return Object.assign(new Error(message), { status: 400 });
}

/** Extract text from an uploaded PDF or TXT file. */
async function extractText(file) {
  const name = (file.originalname || '').toLowerCase();
  if (file.mimetype === 'text/plain' || name.endsWith('.txt')) {
    return { text: file.buffer.toString('utf-8'), pages: 1 };
  }
  try {
    const data = await pdfParse(file.buffer);
    return { text: data.text || '', pages: data.numpages || 1 };
  } catch {
    throw badFile('Could not read this file. Upload a valid PDF or TXT.');
  }
}

function chunkText(text, size = 220, overlap = 40) {
  const words = text.split(/\s+/).filter(Boolean);
  const chunks = [];
  for (let i = 0; i < words.length; i += size - overlap) {
    chunks.push(words.slice(i, i + size).join(' '));
  }
  return chunks;
}

async function indexUploadedNotes(file) {
  const { text, pages } = await extractText(file);
  if (text.trim().length < 20) {
    throw badFile('No readable text found. Scanned/photo PDFs are not supported.');
  }
  const chunks = chunkText(text);
  const notesId = crypto.randomUUID();
  const fileName = file.originalname || 'notes.pdf';
  notesStore.set(notesId, { fileName, chunks });
  return { notesId, fileName, pages, chunkCount: chunks.length };
}

const STOP_WORDS = new Set(['and', 'the', 'for', 'with', 'from', 'into']);

// Plain words only: topic names contain ( ) , + which must never reach a RegExp.
function keywordsOf(topic) {
  return topic
    .toLowerCase()
    .split(/[^a-z0-9+#]+/)
    .filter((w) => w.length > 1 && !STOP_WORDS.has(w) && w !== 'in' && w !== 'of');
}

function hasNotes(notesId) {
  return notesStore.has(notesId);
}

function searchNotesByTopic(notesId, topic, topN = 3) {
  const entry = notesStore.get(notesId);
  if (!entry) return { matches: [], fileName: '' };

  const keywords = keywordsOf(topic);
  const matches = entry.chunks
    .map((chunk) => {
      const words = chunk.toLowerCase().split(/[^a-z0-9+#]+/);
      const found = keywords.filter((k) => words.includes(k));
      const hits = words.filter((w) => keywords.includes(w)).length;
      return { chunk, found: found.length, hits };
    })
    // At least half of the topic words, so one common word is not a "match".
    .filter((c) => c.found > 0 && c.found >= Math.ceil(keywords.length / 2))
    .sort((a, b) => b.found - a.found || b.hits - a.hits)
    .slice(0, topN)
    .map((c) => c.chunk);

  return { matches, fileName: entry.fileName };
}

function deleteNotes(notesId) {
  notesStore.delete(notesId);
}

module.exports = { extractText, indexUploadedNotes, searchNotesByTopic, hasNotes, deleteNotes, keywordsOf };
