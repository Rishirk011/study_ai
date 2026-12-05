const API_BASE = '/api';

async function request(path, options = {}) {
  let res;
  try {
    res = await fetch(`${API_BASE}${path}`, options);
  } catch {
    throw new Error('Cannot reach the server. Is it running? (npm run dev)');
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Server error (${res.status}). Check that the backend is running.`);
  }
  return data;
}

export async function extractSyllabus({ text, file }) {
  if (file) {
    const formData = new FormData();
    formData.append('file', file);
    if (text) formData.append('text', text);
    return request('/syllabus/extract', {
      method: 'POST',
      body: formData,
    });
  }

  return request('/syllabus/extract', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text }),
  });
}

export async function uploadCustomNotesPdf(file) {
  const formData = new FormData();
  formData.append('file', file);
  return request('/notes/upload', {
    method: 'POST',
    body: formData,
  });
}

export async function clearCustomNotesPdf(notesId) {
  return request(`/notes/${encodeURIComponent(notesId)}`, {
    method: 'DELETE',
  });
}

export async function fetchTopicAnswer(params) {
  return request('/topics/answer', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
}

export async function fetchHistory() {
  try {
    return await request('/history');
  } catch {
    return { items: [] };
  }
}

export async function saveHistoryItem(item) {
  try {
    return await request('/history', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(item),
    });
  } catch {
    return null;
  }
}
