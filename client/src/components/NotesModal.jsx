import React, { useState } from 'react';
import { X, Upload, FileText, Loader2, CheckCircle2 } from 'lucide-react';

export default function NotesModal({
  open,
  onClose,
  onUploadNotes,
  isUploading,
  notesInfo,
  error,
}) {
  const [file, setFile] = useState(null);
  const [dragOver, setDragOver] = useState(false);

  if (!open) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) return;
    await onUploadNotes(file);
    setFile(null);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <div className="w-full max-w-lg overflow-hidden rounded-2xl border border-slate-800 bg-surface-900 shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-fuchsia-500/15 text-fuchsia-400">
              <FileText className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-white">Upload Notes / Textbook PDF</h3>
              <p className="text-xs text-slate-400">
                Checked first on every topic search & tagged with &ldquo;From your PDF&rdquo;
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

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {notesInfo && (
            <div className="rounded-xl border border-fuchsia-500/30 bg-fuchsia-500/10 p-3.5 text-xs">
              <div className="flex items-center gap-2 font-semibold text-fuchsia-300">
                <CheckCircle2 className="h-4 w-4" />
                Currently Active PDF: {notesInfo.fileName}
              </div>
              <p className="mt-1 text-slate-300">
                {notesInfo.pages} page(s) • {notesInfo.chunkCount} searchable sections. Uploading a
                new PDF will replace the current one.
              </p>
            </div>
          )}

          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragOver(true);
            }}
            onDragLeave={() => setDragOver(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragOver(false);
              const dropped = e.dataTransfer.files?.[0];
              if (dropped) setFile(dropped);
            }}
            className={`flex flex-col items-center justify-center rounded-2xl border-2 border-dashed p-8 text-center transition ${
              dragOver
                ? 'border-fuchsia-500 bg-fuchsia-500/10'
                : 'border-slate-700 bg-surface-950/70 hover:border-slate-600'
            }`}
          >
            <Upload className="h-9 w-9 text-fuchsia-400" />
            <p className="mt-3 text-sm font-medium text-slate-200">
              {file ? file.name : 'Drop your notes or textbook PDF here'}
            </p>
            <p className="mt-1 text-xs text-slate-400">Supports `.pdf` and `.txt` up to 20 MB</p>
            <label className="mt-4 cursor-pointer rounded-xl bg-surface-800 px-4 py-2 text-xs font-semibold text-slate-200 ring-1 ring-slate-700 transition hover:bg-slate-700">
              Select PDF / Notes
              <input
                type="file"
                accept=".pdf,.txt"
                className="hidden"
                onChange={(e) => setFile(e.target.files?.[0] || null)}
              />
            </label>
          </div>

          {error && (
            <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-200">
              {error}
            </div>
          )}

          <div className="flex items-center justify-end gap-2.5 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-700 px-4 py-2 text-xs font-medium text-slate-300 hover:bg-slate-800"
            >
              Close
            </button>
            <button
              type="submit"
              disabled={!file || isUploading}
              className="inline-flex items-center gap-2 rounded-xl bg-fuchsia-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-fuchsia-500 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isUploading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Parsing & Indexing...
                </>
              ) : (
                <>
                  <Upload className="h-4 w-4" />
                  Upload & Index PDF
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
