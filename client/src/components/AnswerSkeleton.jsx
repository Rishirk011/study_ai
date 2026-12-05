import React from 'react';

export default function AnswerSkeleton() {
  return (
    <div className="space-y-4">
      {/* Header skeleton */}
      <div className="rounded-2xl border border-slate-800/80 bg-surface-900/90 p-5 space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <div className="h-5 w-28 rounded-md skeleton-shimmer" />
          <div className="h-5 w-20 rounded-md skeleton-shimmer" />
          <div className="h-5 w-16 rounded-md skeleton-shimmer" />
        </div>
        <div className="h-7 w-2/3 rounded-lg skeleton-shimmer" />
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3 pt-2">
          <div className="h-14 rounded-xl skeleton-shimmer" />
          <div className="h-14 rounded-xl skeleton-shimmer" />
          <div className="h-14 rounded-xl skeleton-shimmer" />
        </div>
      </div>

      {/* Main Answer Card skeleton */}
      <div className="rounded-2xl border border-slate-800/80 bg-surface-900/90 p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div className="h-5 w-48 rounded-md skeleton-shimmer" />
          <div className="h-8 w-24 rounded-lg skeleton-shimmer" />
        </div>
        <div className="space-y-2.5">
          <div className="h-4 w-full rounded skeleton-shimmer" />
          <div className="h-4 w-11/12 rounded skeleton-shimmer" />
          <div className="h-4 w-4/5 rounded skeleton-shimmer" />
        </div>
        <div className="h-28 w-full rounded-xl skeleton-shimmer" />
        <div className="space-y-2">
          <div className="h-4 w-5/6 rounded skeleton-shimmer" />
          <div className="h-4 w-3/4 rounded skeleton-shimmer" />
        </div>
      </div>

      {/* Source cards skeleton */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="h-36 rounded-2xl border border-slate-800/80 skeleton-shimmer" />
        <div className="h-36 rounded-2xl border border-slate-800/80 skeleton-shimmer" />
      </div>
    </div>
  );
}
