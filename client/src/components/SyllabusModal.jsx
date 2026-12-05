import React, { useState } from 'react';
import { X, Upload, FileText, Sparkles, Loader2, ClipboardList } from 'lucide-react';
import { SAMPLE_SYLLABUS_TEXTS } from '../data/sampleData';

export default function SyllabusModal({ open, onClose, onExtract, isExtracting, error }) {
  const [mode, setMode] = useState('paste'); // 'paste' | 'upload'
  const [text, setText] = useState('');
  const [file, setFile] = useState(null);
  const [dragOver, setDragOver] = useState(false);

  if (!open) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (mode === 'upload' && file) {
      await onExtract({ file });
    } else if (mode === 'paste' && text.trim()) {
      await onExtract({ text: text.trim() });
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    const droppedFile = e.dataTransfer.files?.[0];
    if (droppedFile) {
      setFile(droppedFile);
      setMode('upload');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <div className="w-full max-w-2xl overflow-hidden rounded-2xl border border-slate-800 bg-surface-900 shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-500/15 text-indigo-400">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-white">
                Syllabus Upload & Topic Extraction
              </h3>
              <p className="text-xs text-slate-400">
                AI extracts units, topics & tags them as 📝 Exam, 💼 Career, or ⭐ Both
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Mode Switcher */}
        <div className="border-b border-slate-800 px-5 pt-3">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setMode('paste')}
              className={`inline-flex items-center gap-1.5 border-b-2 px-3 pb-2.5 text-xs font-semibold transition ${
                mode === 'paste'
                  ? 'border-indigo-500 text-indigo-300'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              <ClipboardList className="h-4 w-4" />
              Paste Syllabus Text
            </button>
            <button
              type="button"
              onClick={() => setMode('upload')}
              className={`inline-flex items-center gap-1.5 border-b-2 px-3 pb-2.5 text-xs font-semibold transition ${
                mode === 'upload'
                  ? 'border-indigo-500 text-indigo-300'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              <Upload className="h-4 w-4" />
              Upload Syllabus PDF
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {mode === 'paste' ? (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-medium text-slate-300">
                  Paste your university syllabus below
                </span>
                <div className="flex items-center gap-1.5">
                  <span className="text-[11px] text-slate-500">Try sample:</span>
                  <button
                    type="button"
                    onClick={() => setText(SAMPLE_SYLLABUS_TEXTS.dbms)}
                    className="rounded-md border border-slate-700 bg-surface-850 px-2 py-1 text-[11px] text-slate-300 hover:border-indigo-500/50 hover:text-white"
                  >
                    DBMS
                  </button>
                  <button
                    type="button"
                    onClick={() => setText(SAMPLE_SYLLABUS_TEXTS.os)}
                    className="rounded-md border border-slate-700 bg-surface-850 px-2 py-1 text-[11px] text-slate-300 hover:border-indigo-500/50 hover:text-white"
                  >
                    Operating Systems
                  </button>
                </div>
              </div>
              <textarea
                rows={9}
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Paste units and topics here (e.g. Unit 1: Process Management, CPU Scheduling, Threads...)"
                className="w-full rounded-xl border border-slate-700/80 bg-surface-950 p-3.5 text-sm text-slate-100 placeholder-slate-500 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </>
          ) : (
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragOver(true);
              }}
              onDragLeave={() => setDragOver(false)}
              onDrop={handleDrop}
              className={`flex flex-col items-center justify-center rounded-2xl border-2 border-dashed p-8 text-center transition ${
                dragOver
                  ? 'border-indigo-500 bg-indigo-500/10'
                  : 'border-slate-700 bg-surface-950/70 hover:border-slate-600'
              }`}
            >
              <FileText className="h-10 w-10 text-indigo-400" />
              <p className="mt-3 text-sm font-medium text-slate-200">
                {file ? file.name : 'Drop your syllabus PDF here, or browse'}
              </p>
              <p className="mt-1 text-xs text-slate-400">
                Supports `.pdf` and `.txt` files up to 20 MB
              </p>
              <label className="mt-4 cursor-pointer rounded-xl bg-surface-800 px-4 py-2 text-xs font-semibold text-slate-200 ring-1 ring-slate-700 transition hover:bg-slate-700">
                Choose File
                <input
                  type="file"
                  accept=".pdf,.txt"
                  className="hidden"
                  onChange={(e) => setFile(e.target.files?.[0] || null)}
                />
              </label>
            </div>
          )}

          {error && (
            <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-200">
              {error}
            </div>
          )}

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-700 px-4 py-2 text-xs font-medium text-slate-300 hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={
                isExtracting ||
                (mode === 'paste' && !text.trim()) ||
                (mode === 'upload' && !file)
              }
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isExtracting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Extracting Topics...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  Extract & Tag Topics
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
