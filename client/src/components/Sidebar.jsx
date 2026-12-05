import React, { useState } from 'react';
import {
  ChevronDown,
  ChevronRight,
  BookOpen,
  FileText,
  Trash2,
  Plus,
  X,
  Filter,
} from 'lucide-react';
import { TAG_META } from '../data/sampleData';

export default function Sidebar({
  syllabus,
  selectedTopic,
  onSelectTopic,
  onOpenSyllabusModal,
  onOpenNotesModal,
  notesInfo,
  onClearNotes,
  mobileOpen,
  onCloseMobile,
}) {
  const [tagFilter, setTagFilter] = useState('all');
  const [localFilter, setLocalFilter] = useState('');
  const [collapsedUnits, setCollapsedUnits] = useState({});

  const toggleUnit = (unitKey) => {
    setCollapsedUnits((prev) => ({ ...prev, [unitKey]: !prev[unitKey] }));
  };

  const units = syllabus?.units || [];

  const filteredUnits = units
    .map((unit) => {
      const topics = (unit.topics || []).filter((topic) => {
        const matchesTag = tagFilter === 'all' || topic.tag === tagFilter;
        const matchesQuery =
          !localFilter.trim() ||
          topic.name.toLowerCase().includes(localFilter.toLowerCase());
        return matchesTag && matchesQuery;
      });
      return { ...unit, topics };
    })
    .filter((unit) => unit.topics.length > 0);

  const totalTopics = units.reduce((sum, u) => sum + (u.topics?.length || 0), 0);

  const sidebarContent = (
    <div className="flex h-full flex-col bg-surface-900/95 border-r border-slate-800/80">
      {/* Header */}
      <div className="border-b border-slate-800/80 p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-indigo-400">
              <BookOpen className="h-3.5 w-3.5" />
              <span>Syllabus Topics</span>
            </div>
            <h2 className="mt-1 truncate text-sm font-semibold text-white" title={syllabus?.subject}>
              {syllabus?.subject || 'No Syllabus Loaded'}
            </h2>
            <p className="mt-0.5 text-xs text-slate-400">
              {units.length} units • {totalTopics} topics extracted
            </p>
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={onOpenSyllabusModal}
              className="inline-flex h-8 items-center gap-1 rounded-lg border border-indigo-500/30 bg-indigo-500/10 px-2.5 text-xs font-medium text-indigo-300 transition hover:bg-indigo-500/20"
              title="Upload or paste new syllabus"
            >
              <Plus className="h-3.5 w-3.5" />
              New
            </button>
            <button
              type="button"
              onClick={onCloseMobile}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-800 hover:text-white lg:hidden"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Filter within syllabus */}
        <div className="mt-3 relative">
          <Filter className="pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-500" />
          <input
            type="text"
            value={localFilter}
            onChange={(e) => setLocalFilter(e.target.value)}
            placeholder="Filter syllabus topics..."
            className="h-8 w-full rounded-lg border border-slate-800 bg-surface-950 pl-8 pr-3 text-xs text-slate-200 placeholder-slate-500 focus:border-indigo-500/60 focus:outline-none"
          />
        </div>

        {/* Importance Tag Filter */}
        <div className="mt-2.5 flex flex-wrap gap-1">
          <button
            type="button"
            onClick={() => setTagFilter('all')}
            className={`rounded-md px-2 py-1 text-[11px] font-medium transition ${
              tagFilter === 'all'
                ? 'bg-slate-700 text-white'
                : 'bg-surface-950 text-slate-400 hover:text-slate-200'
            }`}
          >
            All
          </button>
          {Object.values(TAG_META).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTagFilter(t.id)}
              className={`rounded-md px-2 py-1 text-[11px] font-medium transition ${
                tagFilter === t.id
                  ? 'bg-indigo-600/30 text-indigo-200 ring-1 ring-indigo-500/50'
                  : 'bg-surface-950 text-slate-400 hover:text-slate-200'
              }`}
              title={t.label}
            >
              {t.emoji} {t.id === 'exam' ? 'Exam' : t.id === 'career' ? 'Career' : 'Both'}
            </button>
          ))}
        </div>
      </div>

      {/* Topic List Grouped by Unit */}
      <div className="flex-1 overflow-y-auto p-3 space-y-2.5">
        {filteredUnits.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-800 bg-surface-950/50 p-5 text-center">
            <p className="text-xs text-slate-400">
              {units.length === 0
                ? 'Upload a syllabus PDF or paste syllabus text to extract topics.'
                : 'No topics match the current filter.'}
            </p>
            <button
              type="button"
              onClick={onOpenSyllabusModal}
              className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-indigo-500"
            >
              <Plus className="h-3.5 w-3.5" />
              Upload / Paste Syllabus
            </button>
          </div>
        ) : (
          filteredUnits.map((unit, idx) => {
            const unitKey = `${unit.unitNumber}-${idx}`;
            const isCollapsed = collapsedUnits[unitKey];
            return (
              <div
                key={unitKey}
                className="rounded-xl border border-slate-800/80 bg-surface-950/60 overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => toggleUnit(unitKey)}
                  className="flex w-full items-center justify-between gap-2 px-3 py-2.5 text-left transition hover:bg-slate-800/40"
                >
                  <div className="min-w-0">
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-indigo-400">
                      {unit.unitNumber}
                    </div>
                    <div className="truncate text-xs font-semibold text-slate-200">
                      {unit.unitTitle}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className="rounded-full bg-slate-800 px-1.5 py-0.5 text-[10px] font-medium text-slate-400">
                      {unit.topics.length}
                    </span>
                    {isCollapsed ? (
                      <ChevronRight className="h-4 w-4 text-slate-500" />
                    ) : (
                      <ChevronDown className="h-4 w-4 text-slate-500" />
                    )}
                  </div>
                </button>

                {!isCollapsed && (
                  <div className="border-t border-slate-800/70 p-1.5 space-y-1">
                    {unit.topics.map((topic) => {
                      const isActive =
                        selectedTopic?.toLowerCase() === topic.name.toLowerCase();
                      const tagInfo = TAG_META[topic.tag] || TAG_META.both;

                      return (
                        <button
                          key={topic.id}
                          type="button"
                          onClick={() => {
                            onSelectTopic(topic);
                            onCloseMobile();
                          }}
                          className={`group flex w-full items-start justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-xs transition ${
                            isActive
                              ? 'bg-indigo-600/20 text-white ring-1 ring-indigo-500/50'
                              : 'text-slate-300 hover:bg-slate-800/70 hover:text-white'
                          }`}
                        >
                          <span className="leading-snug font-medium">{topic.name}</span>
                          <span
                            className={`shrink-0 rounded-md border px-1.5 py-0.5 text-[10px] font-medium ${tagInfo.badgeClass}`}
                            title={tagInfo.label}
                          >
                            {tagInfo.emoji}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Custom Notes PDF Status Card */}
      <div className="border-t border-slate-800/80 p-3">
        {notesInfo ? (
          <div className="rounded-xl border border-fuchsia-500/30 bg-fuchsia-500/10 p-3">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-start gap-2 min-w-0">
                <FileText className="mt-0.5 h-4 w-4 shrink-0 text-fuchsia-400" />
                <div className="min-w-0">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-fuchsia-300">
                    Your Notes PDF Active
                  </div>
                  <div className="truncate text-xs font-medium text-white" title={notesInfo.fileName}>
                    {notesInfo.fileName}
                  </div>
                  <div className="mt-0.5 text-[11px] text-slate-400">
                    {notesInfo.pages} page(s) • {notesInfo.chunkCount} indexed sections
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={onClearNotes}
                className="rounded-md p-1 text-slate-400 hover:bg-slate-800 hover:text-rose-400"
                title="Remove uploaded PDF"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={onOpenNotesModal}
            className="flex w-full items-center justify-between rounded-xl border border-dashed border-slate-700 bg-surface-950/70 px-3 py-2.5 text-left transition hover:border-fuchsia-500/50 hover:bg-slate-800/40"
          >
            <div className="flex items-center gap-2.5">
              <FileText className="h-4 w-4 text-fuchsia-400" />
              <div>
                <div className="text-xs font-medium text-slate-200">Upload Textbook / Notes PDF</div>
                <div className="text-[11px] text-slate-400">Prioritized in topic search</div>
              </div>
            </div>
            <Plus className="h-4 w-4 text-slate-400" />
          </button>
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden w-80 shrink-0 lg:block h-[calc(100vh-117px)] sticky top-[117px]">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
            onClick={onCloseMobile}
          />
          <aside className="relative z-10 h-full w-80 max-w-[85vw]">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}
