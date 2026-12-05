import React, { useState, useRef, useEffect } from 'react';
import {
  Search,
  Sparkles,
  FileText,
  BookOpen,
  Menu,
  History,
  X,
  Upload,
  CheckCircle2,
} from 'lucide-react';

const SOURCE_FILTERS = [
  { id: 'all', label: 'All Sources' },
  { id: 'gfg', label: 'GFG Only' },
  { id: 'pdf', label: 'Your PDF' },
  { id: 'ai', label: 'AI Only' },
];

export default function Navbar({
  searchQuery,
  onSearchChange,
  onSearchSubmit,
  sourceFilter,
  onSourceFilterChange,
  onOpenSyllabusModal,
  onOpenNotesModal,
  onOpenHistory,
  onToggleMobileSidebar,
  notesInfo,
  allTopics = [],
}) {
  const [showSuggestions, setShowSuggestions] = useState(false);
  const searchBoxRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(e) {
      if (searchBoxRef.current && !searchBoxRef.current.contains(e.target)) {
        setShowSuggestions(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const filteredSuggestions = searchQuery.trim()
    ? allTopics
        .filter((t) => t.name.toLowerCase().includes(searchQuery.toLowerCase()))
        .slice(0, 6)
    : [];

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    setShowSuggestions(false);
    onSearchSubmit(searchQuery.trim());
  };

  return (
    <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-surface-950/90 backdrop-blur-xl">
      <div className="mx-auto flex max-w-[1600px] flex-col gap-3 px-4 py-3 lg:px-6">
        {/* Top Row: Logo, Search Bar, Action Buttons */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Brand + Mobile Menu */}
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onToggleMobileSidebar}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-800 bg-surface-850 text-slate-300 hover:border-slate-700 hover:text-white lg:hidden"
              aria-label="Toggle syllabus sidebar"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 shadow-lg shadow-indigo-500/20">
                <Sparkles className="h-5 w-5 text-white" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-lg font-bold tracking-tight text-white">StudyAI</span>
                  <span className="hidden rounded-full border border-indigo-500/30 bg-indigo-500/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-indigo-300 sm:inline-block">
                    Exam + Career
                  </span>
                </div>
                <p className="hidden text-[11px] text-slate-400 sm:block">
                  Syllabus-to-Answer Assistant
                </p>
              </div>
            </div>
          </div>

          {/* Prominent Search Bar */}
          <div ref={searchBoxRef} className="relative order-3 w-full lg:order-2 lg:max-w-xl lg:flex-1">
            <form onSubmit={handleSubmit} className="relative flex items-center">
              <Search className="pointer-events-none absolute left-3.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onFocus={() => setShowSuggestions(true)}
                onChange={(e) => {
                  onSearchChange(e.target.value);
                  setShowSuggestions(true);
                }}
                placeholder="Search any topic (e.g., ACID Properties, Normalization, Deadlock)..."
                className="h-10 w-full rounded-xl border border-slate-700/80 bg-surface-850 pl-10 pr-28 text-sm text-slate-100 placeholder-slate-400 transition focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/25"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  className="absolute right-20 rounded-md p-1 text-slate-400 hover:text-slate-200"
                  aria-label="Clear search"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
              <button
                type="submit"
                className="absolute right-1.5 inline-flex h-7 items-center gap-1.5 rounded-lg bg-indigo-600 px-3 text-xs font-semibold text-white transition hover:bg-indigo-500"
              >
                Search
              </button>
            </form>

            {/* Instant syllabus topic suggestions */}
            {showSuggestions && filteredSuggestions.length > 0 && (
              <div className="absolute left-0 right-0 top-11 z-40 overflow-hidden rounded-xl border border-slate-700/80 bg-surface-850 shadow-2xl">
                <div className="border-b border-slate-800 px-3 py-1.5 text-[11px] font-medium text-slate-400">
                  Matching syllabus topics
                </div>
                {filteredSuggestions.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onSearchChange(item.name);
                      setShowSuggestions(false);
                      onSearchSubmit(item.name, item.tag);
                    }}
                    className="flex w-full items-center justify-between px-3.5 py-2 text-left text-sm text-slate-200 transition hover:bg-slate-800/80"
                  >
                    <span className="truncate">{item.name}</span>
                    <span className="ml-2 shrink-0 text-xs text-slate-400">{item.unitNumber}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="order-2 flex items-center gap-2 lg:order-3">
            <button
              type="button"
              onClick={onOpenSyllabusModal}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-700/80 bg-surface-850 px-3 text-xs font-medium text-slate-200 transition hover:border-indigo-500/60 hover:bg-slate-800"
            >
              <BookOpen className="h-3.5 w-3.5 text-indigo-400" />
              <span className="hidden sm:inline">Syllabus</span>
            </button>

            <button
              type="button"
              onClick={onOpenNotesModal}
              className={`inline-flex h-9 items-center gap-1.5 rounded-xl border px-3 text-xs font-medium transition ${
                notesInfo
                  ? 'border-fuchsia-500/50 bg-fuchsia-500/10 text-fuchsia-200 hover:bg-fuchsia-500/20'
                  : 'border-slate-700/80 bg-surface-850 text-slate-200 hover:border-fuchsia-500/50 hover:bg-slate-800'
              }`}
            >
              {notesInfo ? (
                <CheckCircle2 className="h-3.5 w-3.5 text-fuchsia-400" />
              ) : (
                <Upload className="h-3.5 w-3.5 text-fuchsia-400" />
              )}
              <span className="hidden sm:inline">
                {notesInfo ? 'PDF Loaded' : 'Notes PDF'}
              </span>
            </button>

            <button
              type="button"
              onClick={onOpenHistory}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-700/80 bg-surface-850 px-3 text-xs font-medium text-slate-200 transition hover:border-slate-600 hover:bg-slate-800"
              title="Saved Study History"
            >
              <History className="h-3.5 w-3.5 text-slate-400" />
              <span className="hidden md:inline">History</span>
            </button>
          </div>
        </div>

        {/* Second Row: Source Filter Pills */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-800/60 pt-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 text-[11px] font-medium uppercase tracking-wider text-slate-400">
              Source Filter:
            </span>
            {SOURCE_FILTERS.map((filter) => {
              const active = sourceFilter === filter.id;
              const disabled = filter.id === 'pdf' && !notesInfo;
              return (
                <button
                  key={filter.id}
                  type="button"
                  onClick={() => onSourceFilterChange(filter.id)}
                  title={
                    disabled
                      ? 'Upload a custom notes PDF to search inside your PDF'
                      : `Filter by ${filter.label}`
                  }
                  className={`rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                    active
                      ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-500/25'
                      : 'border border-slate-800 bg-surface-850/80 text-slate-300 hover:border-slate-700 hover:text-white'
                  } ${disabled && !active ? 'opacity-60' : ''}`}
                >
                  {filter.label}
                </button>
              );
            })}
          </div>

          {notesInfo && (
            <div className="flex items-center gap-1.5 text-xs text-fuchsia-300">
              <FileText className="h-3.5 w-3.5" />
              <span className="max-w-[220px] truncate">{notesInfo.fileName}</span>
              <span className="text-slate-500">•</span>
              <span className="text-slate-400">{notesInfo.chunkCount} sections</span>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
