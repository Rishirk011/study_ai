import React, { useState } from 'react';
import { Copy, Check, RefreshCw, ExternalLink, GraduationCap, AlertCircle, Sparkles } from 'lucide-react';
import AnswerSkeleton from './AnswerSkeleton';
import { FORMAT_META, LEVEL_META, MODE_META, SOURCE_META, TAG_META } from '../data/sampleData';
import { buildCopyText, countAnswerWords } from '../utils/formatAnswer';

const CARD = 'rounded-2xl border border-slate-800/80 bg-surface-900/90';
const BUTTON =
  'inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-surface-850 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-indigo-500/50 disabled:opacity-50';

function CopyButton({ text }) {
  const [label, setLabel] = useState('Copy');
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setLabel('Copied!');
    } catch {
      setLabel('Copy failed');
    }
    setTimeout(() => setLabel('Copy'), 1800);
  };
  return (
    <button type="button" onClick={copy} className={BUTTON}>
      {label === 'Copied!' ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
      {label}
    </button>
  );
}

function SectionBody({ type, content }) {
  if (type === 'list') {
    return (
      <ul className="list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-slate-200 marker:text-indigo-400">
        {content.map((item, i) => (
          <li key={i}>{item}</li>
        ))}
      </ul>
    );
  }
  if (type === 'code') {
    return (
      <pre className="overflow-x-auto rounded-lg bg-black/40 p-3.5 font-mono text-xs leading-relaxed text-emerald-200">
        {content}
      </pre>
    );
  }
  if (type === 'table') {
    return (
      <div className="overflow-x-auto rounded-lg border border-slate-800">
        <table className="w-full border-collapse text-left text-xs">
          <thead className="bg-surface-850 text-slate-300">
            <tr>
              {content.headers.map((h, i) => (
                <th key={i} className="px-3 py-2 font-semibold">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {content.rows.map((row, r) => (
              <tr key={r}>
                {row.map((cell, c) => (
                  <td key={c} className="px-3 py-2 align-top text-slate-200">{cell}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }
  if (type === 'qa') {
    return (
      <div className="space-y-2">
        {content.map((item, i) => (
          <details key={i} className="rounded-lg border border-slate-800 bg-surface-900/70 p-3">
            <summary className="cursor-pointer text-sm font-medium text-slate-100">
              Q{i + 1}. {item.question}
            </summary>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">{item.answer}</p>
          </details>
        ))}
      </div>
    );
  }
  return <p className="whitespace-pre-line text-sm leading-relaxed text-slate-100">{content}</p>;
}

function Tabs({ label, items, value, onChange }) {
  return (
    <div>
      <div className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">{label}</div>
      <div className="flex flex-wrap gap-2">
        {items.map((item) => (
          <button
            key={item.id}
            type="button"
            aria-pressed={value === item.id}
            onClick={() => onChange(item.id)}
            className={`rounded-xl border px-4 py-2 text-xs font-semibold transition ${
              value === item.id
                ? item.activeClass || 'border-indigo-500 bg-indigo-600/20 text-white'
                : 'border-slate-800 bg-surface-950 text-slate-400 hover:border-slate-700 hover:text-slate-200'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>
    </div>
  );
}

export default function AnswerWorkspace({
  topic,
  prefs,
  onChangePrefs,
  data,
  loading,
  error,
  onRegenerate,
  onOpenSyllabusModal,
}) {
  const { mode, level, format } = prefs;
  const tag = TAG_META[topic?.tag] || TAG_META.both;
  const levelInfo = LEVEL_META.find((l) => l.id === level) || LEVEL_META[1];

  return (
    <div className="space-y-4">
      <div className={`${CARD} space-y-4 p-5`}>
        <Tabs label="Mode" items={MODE_META} value={mode} onChange={(id) => onChangePrefs({ mode: id })} />
        <Tabs label="Student level" items={LEVEL_META} value={level} onChange={(id) => onChangePrefs({ level: id })} />
        {mode === 'exam' && (
          <Tabs label="Answer length" items={FORMAT_META} value={format} onChange={(id) => onChangePrefs({ format: id })} />
        )}
        <p className="text-xs text-slate-500">{levelInfo.hint[mode]}</p>
      </div>

      {!topic && (
        <div className="flex min-h-[260px] flex-col items-center justify-center rounded-2xl border border-dashed border-slate-800 p-8 text-center">
          <GraduationCap className="h-9 w-9 text-indigo-400" />
          <h2 className="mt-3 text-lg font-semibold text-white">Pick a topic or search above</h2>
          <p className="mt-1 text-sm text-slate-400">
            Choose the mode and level first, then select a topic.
          </p>
          <button
            type="button"
            onClick={onOpenSyllabusModal}
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-indigo-500"
          >
            <Sparkles className="h-4 w-4" />
            Add Your Syllabus
          </button>
        </div>
      )}

      {topic && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <span className={`rounded-md border px-2 py-0.5 text-[11px] font-medium ${tag.badgeClass}`}>
              {tag.emoji} {tag.label}
            </span>
            <h1 className="mt-1.5 text-xl font-bold text-white sm:text-2xl">{topic.name}</h1>
          </div>
          <div className="flex items-center gap-2">
            {data && <span className="text-xs text-slate-500">~{countAnswerWords(data.sections)} words</span>}

            <button type="button" onClick={onRegenerate} disabled={loading} className={BUTTON}>
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
              Regenerate
            </button>
            {data && <CopyButton text={buildCopyText(data)} />}
          </div>
        </div>
      )}

      {topic && error && (
        <div role="alert" className="flex flex-wrap items-center gap-3 rounded-2xl border border-rose-500/30 bg-rose-500/10 p-4">
          <AlertCircle className="h-5 w-5 shrink-0 text-rose-400" />
          <p className="min-w-0 flex-1 text-sm text-rose-100">{error}</p>
          <button type="button" onClick={onRegenerate} className={BUTTON}>Try Again</button>
        </div>
      )}

      {topic && loading && <AnswerSkeleton />}

      {topic && data && !loading && (
        <div className={`${CARD} space-y-5 p-5 sm:p-6`}>
          {data.sections.map((section) => (
            <section key={section.key}>
              <h2 className="mb-2 text-xs font-semibold uppercase tracking-wider text-indigo-400">
                {section.title}
              </h2>
              <SectionBody type={section.type} content={section.content} />
            </section>
          ))}

          <div className="flex flex-wrap items-center gap-2 border-t border-slate-800 pt-4 text-xs">
            <p className="text-xs text-amber-300">AI-generated answer. Verify with your textbook.</p>
            <span className="text-slate-500">Sources:</span>
            {data.sources.map((src) => {
              const meta = SOURCE_META[src.source] || SOURCE_META.ai;
              const className = `inline-flex items-center gap-1 rounded-md border px-2 py-0.5 ${meta.badgeClass}`;
              return src.url ? (
                <a key={src.source} href={src.url} target="_blank" rel="noreferrer" className={className}>
                  {meta.short} <ExternalLink className="h-3 w-3" />
                </a>
              ) : (
                <span key={src.source} className={className}>{meta.short}</span>
              );
            })}
          </div>

          {data.sources
            .filter((s) => s.excerpt)
            .map((s) => (
              <details key="excerpt" className="rounded-lg border border-fuchsia-500/30 bg-fuchsia-500/5 p-3">
                <summary className="cursor-pointer text-xs font-semibold text-fuchsia-200">
                  Matched text from {s.title}
                </summary>
                <p className="mt-2 text-xs leading-relaxed text-slate-300">{s.excerpt}</p>
              </details>
            ))}
        </div>
      )}
    </div>
  );
}
