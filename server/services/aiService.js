const Groq = require('groq-sdk');
const { OpenAI } = require('openai');
const { buildPrompt, toSections } = require('./answerSpec');

let _config = null;

function getAiConfig() {
  if (_config) return _config;
  const options = { maxRetries: 1, timeout: 60000 };

  if (process.env.GROQ_API_KEY) {
    _config = {
      provider: 'groq',
      model: process.env.GROQ_MODEL || 'openai/gpt-oss-120b',
      client: new Groq({ apiKey: process.env.GROQ_API_KEY, ...options }),
    };
  } else if (process.env.OPENAI_API_KEY) {
    _config = {
      provider: 'openai',
      model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
      client: new OpenAI({ apiKey: process.env.OPENAI_API_KEY, ...options }),
    };
  }
  return _config;
}

function httpError(status, message) {
  return Object.assign(new Error(message), { status });
}

function friendlyError(err) {
  const status = err?.status;
  if (status === 401) return httpError(502, 'AI API key is invalid. Check server/.env.');
  if (status === 429) {
    const wait = Number(err.headers?.['retry-after']);
    return httpError(
      429,
      `AI rate limit reached. ${wait ? `Wait ${Math.ceil(wait)} seconds` : 'Wait a minute'} and try again.`
    );
  }
  if (status === 413) return httpError(413, 'Input is too large for the AI plan. Try a smaller input.');
  if (status === 404) return httpError(502, 'AI model not found. Set GROQ_MODEL / OPENAI_MODEL in server/.env.');
  return httpError(502, 'Could not reach the AI service. Check your internet and try again.');
}

/** Calls the model, parses JSON, validates it. Retries once if the reply is bad. */
async function askJson(system, user, maxTokens, validate) {
  const cfg = getAiConfig();
  if (!cfg) throw httpError(503, 'No AI key. Add GROQ_API_KEY or OPENAI_API_KEY to server/.env and restart.');

  const body = {
    model: cfg.model,
    messages: [
      { role: 'system', content: system },
      { role: 'user', content: user },
    ],
    temperature: 0.3,
    max_tokens: maxTokens,
    response_format: { type: 'json_object' },
  };
  // gpt-oss spends part of max_tokens on reasoning; keep that small.
  if (cfg.model.includes('gpt-oss')) body.reasoning_effort = 'low';

  for (let attempt = 1; ; attempt += 1) {
    let content;
    try {
      const res = await cfg.client.chat.completions.create(body);
      content = res.choices?.[0]?.message?.content;
    } catch (err) {
      // Groq returns 400 when the model produced broken JSON: worth one retry.
      if (err?.status === 400 && attempt < 2) continue;
      console.error('AI call failed:', err?.status, err?.message);
      throw friendlyError(err);
    }
    try {
      return validate(JSON.parse(content));
    } catch (err) {
      if (attempt >= 2) throw httpError(502, 'AI gave an incomplete answer. Press Try Again.');
    }
  }
}

// ─── Syllabus ────────────────────────────────────────────────────────────────

const MAX_SYLLABUS_CHARS = 12000;
const TAGS = ['exam', 'career', 'both'];

function normalizeSyllabus(raw) {
  const units = (Array.isArray(raw?.units) ? raw.units : [])
    .map((unit, u) => ({
      unitNumber: `Unit ${u + 1}`,
      unitTitle: String(unit?.unitTitle || `Unit ${u + 1}`),
      topics: (Array.isArray(unit?.topics) ? unit.topics : [])
        .map((t, i) => ({
          id: `u${u + 1}-t${i + 1}`,
          name: String((typeof t === 'string' ? t : t?.name) || '').trim(),
          tag: TAGS.includes(t?.tag) ? t.tag : 'both',
        }))
        .filter((t) => t.name),
    }))
    .filter((unit) => unit.topics.length);

  if (!units.length) throw new Error('No topics found');
  return { subject: String(raw.subject || 'My Syllabus'), units };
}

async function extractSyllabusTopics(rawText) {
  const prompt = `Extract the units and topics from this syllabus. Return JSON:
{"subject": "name", "units": [{"unitTitle": "title", "topics": [{"name": "topic", "tag": "exam" | "career" | "both"}]}]}

Tags: "exam" = mainly theory asked in university papers, "career" = mainly industry or interview skill, "both" = important for both.

Syllabus:
${rawText.slice(0, MAX_SYLLABUS_CHARS)}`;

  const result = await askJson(
    'You parse Indian university CS/IT syllabi. Reply with JSON only.',
    prompt,
    4000,
    normalizeSyllabus
  );
  return { ...result, truncated: rawText.length > MAX_SYLLABUS_CHARS };
}

// ─── Study answers ───────────────────────────────────────────────────────────

async function generateAnswer({ topic, mode, level, format, context }) {
  const maxTokens = mode === 'interview' ? 3200 : format === 'long' ? 4000 : 1500;
  return askJson(
    'You are an expert Indian computer science professor and interviewer. Stay strictly on the given topic. Reply with JSON only.',
    buildPrompt({ topic, mode, level, format, context }),
    maxTokens,
    (raw) => toSections(raw, mode, level, format)
  );
}

module.exports = { getAiConfig, extractSyllabusTopics, generateAnswer };
