const axios = require('axios');
const cheerio = require('cheerio');
const { keywordsOf } = require('./pdfService');

// "Normalization (1NF, 2NF)" -> "normalization"
function slug(topic, joiner = '-') {
  return topic
    .toLowerCase()
    .replace(/\([^)]*\)/g, ' ')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
    .replace(/ /g, joiner);
}

const SOURCES = [
  {
    id: 'gfg',
    label: 'GeeksforGeeks',
    short: 'GFG',
    buildUrl: (topic) =>
      `https://www.geeksforgeeks.org/${slug(topic)}/`,
    contentSelectors: ['article', '.article-body', '.text', 'div.entry-content'],
    badgeClass: 'border-emerald-500/40 bg-emerald-500/15 text-emerald-200',
  },
  {
    id: 'tp',
    label: 'TutorialsPoint',
    short: 'TP',
    buildUrl: (topic) =>
      `https://www.tutorialspoint.com/${slug(topic, '_')}/index.htm`,
    contentSelectors: ['.tutorial-content', '#mainContent', '.content'],
    badgeClass: 'border-sky-500/40 bg-sky-500/15 text-sky-200',
  },
  {
    id: 'jt',
    label: 'Javatpoint',
    short: 'JavaTP',
    buildUrl: (topic) =>
      `https://www.javatpoint.com/${slug(topic)}`,
    contentSelectors: ['.sectionbody', '#city', '.rightlang'],
    badgeClass: 'border-orange-500/40 bg-orange-500/15 text-orange-200',
  },
  {
    id: 'programiz',
    label: 'Programiz',
    short: 'Programiz',
    buildUrl: (topic) =>
      `https://www.programiz.com/${slug(topic)}`,
    contentSelectors: ['.content', 'article', 'main'],
    badgeClass: 'border-violet-500/40 bg-violet-500/15 text-violet-200',
  },
];

// Promotional/marketing phrases that indicate we got the wrong page
const JUNK_PHRASES = [
  'certifications ensure',
  'career prospects',
  'our community',
  'enroll now',
  'our learners',
  'top mentors',
  'renowned institutions',
  'trusted name in education',
  'clarity, accessibility',
  'curiosity into expertise',
  'bridge theoretical',
];

function isJunkContent(text) {
  const lower = text.toLowerCase();
  return JUNK_PHRASES.some((phrase) => lower.includes(phrase));
}

function countMentions(text, topic) {
  const keywords = keywordsOf(topic).filter((w) => w.length > 3);
  const words = text.toLowerCase().split(/[^a-z0-9+#]+/);
  return words.filter((w) => keywords.includes(w)).length;
}

function cleanText(raw) {
  return raw
    .replace(/\s+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

async function scrapeSingleSource(source, topic) {
  const url = source.buildUrl(topic);
  try {
    const response = await axios.get(url, {
      timeout: 5000,
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120.0.0.0 Safari/537.36',
        Accept: 'text/html,application/xhtml+xml',
        'Accept-Language': 'en-US,en;q=0.9',
      },
    });

    const $ = cheerio.load(response.data);

    // Remove noise elements
    $('script, style, nav, header, footer, .ads, .sidebar, .rightside, .course-banner, .header-main, .newsletter, .related-articles, #right-menu').remove();

    let text = '';
    let title = $('h1').first().text().trim() || topic;

    // Try each selector
    for (const selector of source.contentSelectors) {
      const el = $(selector).first();
      if (el.length) {
        text = el.text();
        if (text.length > 150) break;
      }
    }

    // Fallback: grab main content area
    if (text.length < 150) {
      text = $('main, article, .main-content').first().text();
    }

    text = cleanText(text);

    // Validate content
    if (text.length < 100) return null;
    if (isJunkContent(text)) return null;

    const mentionCount = countMentions(text, topic);
    // Must mention topic-related words at least 3 times
    if (mentionCount < 3) return null;

    // Truncate to avoid too-large context
    const excerpt = text.slice(0, 3000);

    return {
      source: source.id,
      label: source.label,
      short: source.short,
      badgeClass: source.badgeClass,
      url,
      title,
      content: excerpt,
      wordCount: excerpt.split(/\s+/).length,
      mentionCount,
    };
  } catch {
    return null;
  }
}

/**
 * Scrape all sources in parallel and return only validated results.
 * @param {string} topic
 * @param {string} sourceFilter - 'all' | 'gfg' | 'pdf' | 'ai'
 */
async function scrapeAllSources(topic, sourceFilter = 'all') {
  if (sourceFilter === 'pdf' || sourceFilter === 'ai') return [];

  const sourcesToScrape =
    sourceFilter === 'gfg'
      ? SOURCES.filter((s) => s.id === 'gfg')
      : SOURCES;

  const results = await Promise.allSettled(
    sourcesToScrape.map((s) => scrapeSingleSource(s, topic))
  );

  return results
    .filter((r) => r.status === 'fulfilled' && r.value !== null)
    .map((r) => r.value);
}

module.exports = { scrapeAllSources };
