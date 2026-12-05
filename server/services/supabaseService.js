const { createClient } = require('@supabase/supabase-js');

// Optional cloud history. Without SUPABASE_URL/KEY the app uses browser storage only.
let _supabase = null;

function getSupabase() {
  if (_supabase) return _supabase;
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  try {
    _supabase = createClient(url, key);
  } catch (err) {
    console.error('Supabase config invalid:', err.message);
  }
  return _supabase;
}

async function getSavedHistory() {
  const sb = getSupabase();
  if (!sb) return [];
  try {
    const { data, error } = await sb
      .from('study_history')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(30);
    if (error) return [];
    return (data || []).map((row) => ({
      topic: row.topic,
      tag: row.tag,
      sourcesUsed: row.sources_used || [],
      timestamp: Date.parse(row.created_at),
    }));
  } catch {
    return [];
  }
}

async function saveStudyHistory(item) {
  const sb = getSupabase();
  if (!sb || !item?.topic) return false;
  try {
    const { error } = await sb.from('study_history').insert({
      topic: String(item.topic),
      tag: item.tag || 'both',
      sources_used: item.sourcesUsed || [],
    });
    return !error;
  } catch {
    return false;
  }
}

module.exports = { getSupabase, getSavedHistory, saveStudyHistory };
