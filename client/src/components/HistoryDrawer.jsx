import React from 'react';
import { X, History, Trash2, Clock, ArrowUpRight } from 'lucide-react';
import { SOURCE_META, TAG_META } from '../data/sampleData';

export default function HistoryDrawer({
  open,
  onClose,
  historyItems,
  onSelectHistoryItem,
  onClearHistory,
}) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="fixed inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />
      <div className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-slate-800 bg-surface-900 shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4">
          <div className="flex items-center gap-2">
            <History className="h-5 w-5 text-indigo-400" />
            <div>
              <h3 className="text-sm font-semibold text-white">Study History</h3>
              <p className="text-[11px] text-slate-400">
                Saved in LocalStorage (and Supabase if configured)
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            {historyItems.length > 0 && (
              <button
                type="button"
                onClick={onClearHistory}
                className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs text-slate-400 hover:bg-slate-800 hover:text-rose-400"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Clear
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
          {historyItems.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-800 p-8 text-center">
              <Clock className="mx-auto h-8 w-8 text-slate-600" />
              <p className="mt-2 text-xs text-slate-400">
                Topics you study will appear here for quick revision.
              </p>
            </div>
          ) : (
            historyItems.map((item, idx) => {
              const tag = TAG_META[item.tag] || TAG_META.both;
              return (
                <button
                  key={`${item.topic}-${idx}`}
                  type="button"
                  onClick={() => {
                    onSelectHistoryItem(item);
                    onClose();
                  }}
                  className="group flex w-full flex-col gap-2 rounded-xl border border-slate-800 bg-surface-950/70 p-3.5 text-left transition hover:border-indigo-500/40 hover:bg-slate-800/40"
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-sm font-medium text-slate-100 group-hover:text-white">
                      {item.topic}
                    </span>
                    <ArrowUpRight className="h-4 w-4 shrink-0 text-slate-500 group-hover:text-indigo-400" />
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span
                      className={`rounded-md border px-1.5 py-0.5 text-[10px] font-medium ${tag.badgeClass}`}
                    >
                      {tag.emoji} {tag.label}
                    </span>
                    {(item.sourcesUsed || []).map((s) => {
                      const sm = SOURCE_META[s];
                      if (!sm) return null;
                      return (
                        <span
                          key={s}
                          className={`rounded-md border px-1.5 py-0.5 text-[10px] font-medium ${sm.badgeClass}`}
                        >
                          {sm.short}
                        </span>
                      );
                    })}
                    <span className="ml-auto text-[10px] text-slate-500">
                      {new Date(item.timestamp).toLocaleString([], {
                        day: 'numeric',
                        month: 'short',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
