import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import AnswerWorkspace from './components/AnswerWorkspace';
import SyllabusModal from './components/SyllabusModal';
import NotesModal from './components/NotesModal';
import HistoryDrawer from './components/HistoryDrawer';
import { INITIAL_SYLLABUS } from './data/sampleData';
import {
  extractSyllabus,
  uploadCustomNotesPdf,
  clearCustomNotesPdf,
  fetchTopicAnswer,
  fetchHistory,
  saveHistoryItem,
} from './services/api';

const KEYS = {
  syllabus: 'studyai_syllabus_v2',
  notes: 'studyai_notes_v2',
  history: 'studyai_history_v2',
  prefs: 'studyai_prefs_v2',
  answers: 'studyai_answers_v2',
};
const MAX_CACHED = 40;

function useStored(key, fallback) {
  const [value, setValue] = useState(() => {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* storage full or blocked: app still works */
    }
  }, [key, value]);
  return [value, setValue];
}

export default function App() {
  const [syllabus, setSyllabus] = useStored(KEYS.syllabus, INITIAL_SYLLABUS);
  const [notesInfo, setNotesInfo] = useStored(KEYS.notes, null);
  const [historyItems, setHistoryItems] = useStored(KEYS.history, []);
  const [prefs, setPrefs] = useStored(KEYS.prefs, { mode: 'exam', level: 'average', format: 'short' });
  // Generated answers are cached so switching tabs does not spend tokens again.
  const [answers, setAnswers] = useStored(KEYS.answers, {});

  const [sourceFilter, setSourceFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [topic, setTopic] = useState(null); // { name, tag }
  const [pending, setPending] = useState({});
  const [errors, setErrors] = useState({});
  const [notice, setNotice] = useState('');
  const inFlight = useRef(new Set());

  const [modal, setModal] = useState(null); // 'syllabus' | 'notes' | 'history'
  const [busy, setBusy] = useState(false);
  const [modalError, setModalError] = useState('');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const allTopics = useMemo(
    () =>
      (syllabus?.units || []).flatMap((unit) =>
        (unit.topics || []).map((t) => ({ ...t, unitNumber: unit.unitNumber }))
      ),
    [syllabus]
  );

  const { mode, level, format } = prefs;
  const notesId = notesInfo?.notesId || null;
  const key = topic
    ? JSON.stringify([
        topic.name.toLowerCase(),
        mode,
        level,
        mode === 'exam' ? format : '',
        sourceFilter,
        notesId,
      ])
    : null;

  const generate = async () => {
    const requestKey = key;
    const requestTopic = topic;
    if (!requestKey || inFlight.current.has(requestKey)) return;
    inFlight.current.add(requestKey);
    setPending((p) => ({ ...p, [requestKey]: true }));
    setErrors((e) => ({ ...e, [requestKey]: '' }));

    try {
      const result = await fetchTopicAnswer({
        topic: requestTopic.name,
        mode,
        level,
        format,
        sourceFilter,
        notesId,
      });
      // If the server lost the notes, the key without notes is the one shown next.
      const storeKey = result.notesExpired
        ? JSON.stringify([...JSON.parse(requestKey).slice(0, 5), null])
        : requestKey;
      setAnswers((prev) => {
        const next = { ...prev };
        delete next[storeKey];
        next[storeKey] = result;
        return Object.fromEntries(Object.entries(next).slice(-MAX_CACHED));
      });

      if (result.notesExpired) {
        setNotesInfo(null);
        setNotice('The server restarted and lost your notes PDF. Upload it again to use it.');
      }

      const entry = {
        topic: requestTopic.name,
        tag: requestTopic.tag,
        sourcesUsed: result.sources.map((s) => s.source),
        timestamp: Date.now(),
      };
      setHistoryItems((prev) =>
        [entry, ...prev.filter((h) => h.topic.toLowerCase() !== entry.topic.toLowerCase())].slice(0, 30)
      );
      saveHistoryItem(entry);
    } catch (err) {
      setErrors((e) => ({ ...e, [requestKey]: err.message }));
    } finally {
      inFlight.current.delete(requestKey);
      setPending((p) => ({ ...p, [requestKey]: false }));
    }
  };

  // Generate whenever the visible combination has no answer yet (or its error was cleared).
  const hasError = Boolean(key && errors[key]);
  useEffect(() => {
    if (key && !answers[key] && !errors[key]) generate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, hasError]);

  // Optional Supabase history
  useEffect(() => {
    fetchHistory().then(({ items }) => {
      if (!items?.length) return;
      setHistoryItems((prev) => {
        const seen = new Set();
        return [...prev, ...items]
          .sort((a, b) => b.timestamp - a.timestamp)
          .filter((item) => {
            const k = item.topic?.toLowerCase();
            if (!k || seen.has(k)) return false;
            seen.add(k);
            return true;
          })
          .slice(0, 30);
      });
    });
  }, [setHistoryItems]);

  const openTopic = useCallback(
    (name, tag) => {
      const clean = name?.trim();
      if (!clean) return;
      const match = allTopics.find((t) => t.name.toLowerCase() === clean.toLowerCase());
      setSearchQuery(clean);
      setNotice('');
      setErrors({}); // a fresh click retries anything that failed earlier
      setTopic({ name: match?.name || clean, tag: match?.tag || tag || 'both' });
    },
    [allTopics]
  );

  // Changing tabs also retries a combination that failed before.
  const changePrefs = (patch) => {
    setErrors({});
    setPrefs((p) => ({ ...p, ...patch }));
  };

  const openModal = (name) => {
    setModalError('');
    setModal(name);
  };

  const changeSourceFilter = (next) => {
    if (next === 'pdf' && !notesInfo) {
      openModal('notes');
      return;
    }
    setErrors({});
    setSourceFilter(next);
  };

  const handleExtractSyllabus = async (input) => {
    setBusy(true);
    setModalError('');
    try {
      const { truncated, ...extracted } = await extractSyllabus(input);
      setSyllabus(extracted);
      setModal(null);
      setTopic(null);
      setSearchQuery('');
      setNotice(
        truncated
          ? 'That syllabus was long, so only the first part was read. Paste the remaining units separately.'
          : ''
      );
    } catch (err) {
      setModalError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleUploadNotes = async (file) => {
    setBusy(true);
    setModalError('');
    try {
      const uploaded = await uploadCustomNotesPdf(file);
      if (notesId) clearCustomNotesPdf(notesId).catch(() => {});
      setNotesInfo(uploaded);
      setErrors({});
      setNotice('');
      setModal(null);
    } catch (err) {
      setModalError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleClearNotes = () => {
    if (notesId) clearCustomNotesPdf(notesId).catch(() => {});
    setNotesInfo(null);
    setErrors({});
    if (sourceFilter === 'pdf') setSourceFilter('all');
  };

  return (
    <div className="min-h-screen bg-surface-950 text-slate-100 flex flex-col">
      <Navbar
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onSearchSubmit={openTopic}
        sourceFilter={sourceFilter}
        onSourceFilterChange={changeSourceFilter}
        onOpenSyllabusModal={() => openModal('syllabus')}
        onOpenNotesModal={() => openModal('notes')}
        onOpenHistory={() => openModal('history')}
        onToggleMobileSidebar={() => setMobileSidebarOpen((v) => !v)}
        notesInfo={notesInfo}
        allTopics={allTopics}
      />

      <div className="mx-auto flex w-full max-w-[1600px] flex-1">
        <Sidebar
          syllabus={syllabus}
          selectedTopic={topic?.name}
          onSelectTopic={(t) => openTopic(t.name, t.tag)}
          onOpenSyllabusModal={() => openModal('syllabus')}
          onOpenNotesModal={() => openModal('notes')}
          notesInfo={notesInfo}
          onClearNotes={handleClearNotes}
          mobileOpen={mobileSidebarOpen}
          onCloseMobile={() => setMobileSidebarOpen(false)}
        />

        <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">
          {notice && (
            <div className="mb-4 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs text-amber-200">
              {notice}
            </div>
          )}
          <AnswerWorkspace
            topic={topic}
            prefs={prefs}
            onChangePrefs={changePrefs}
            data={key ? answers[key] : null}
            loading={Boolean(key && pending[key])}
            error={key ? errors[key] : ''}
            onRegenerate={generate}
            onOpenSyllabusModal={() => openModal('syllabus')}
          />
        </main>
      </div>

      <SyllabusModal
        open={modal === 'syllabus'}
        onClose={() => setModal(null)}
        onExtract={handleExtractSyllabus}
        isExtracting={busy}
        error={modalError}
      />
      <NotesModal
        open={modal === 'notes'}
        onClose={() => setModal(null)}
        onUploadNotes={handleUploadNotes}
        isUploading={busy}
        notesInfo={notesInfo}
        error={modalError}
      />
      <HistoryDrawer
        open={modal === 'history'}
        onClose={() => setModal(null)}
        historyItems={historyItems}
        onSelectHistoryItem={(item) => openTopic(item.topic, item.tag)}
        onClearHistory={() => setHistoryItems([])}
      />
    </div>
  );
}
