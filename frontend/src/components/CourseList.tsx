import { useState } from 'react';
import type { Course, PageResponse } from '../types/course';

interface CourseListProps {
  data: PageResponse<Course> | null;
  loading: boolean;
  slowLoading: boolean;
  error: string | null;
  hasActiveFilters: boolean;
  deactivatingId: string | null;
  onEdit: (course: Course) => void;
  onDeactivate: (course: Course) => void;
  onPageChange: (nextPage: number) => void;
  onRetry: () => void;
  onCreateFirst: () => void;
  onClearFilters: () => void;
}

function formatStartDate(isoDate: string): string {
  const parts = isoDate.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) {
    return isoDate;
  }
  const [year, month, day] = parts;
  const date = new Date(year, month - 1, day);
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
  }).format(date);
}

export function CourseList({
  data,
  loading,
  slowLoading,
  error,
  hasActiveFilters,
  deactivatingId,
  onEdit,
  onDeactivate,
  onPageChange,
  onRetry,
  onCreateFirst,
  onClearFilters,
}: CourseListProps) {
  const [confirmingId, setConfirmingId] = useState<string | null>(null);

  if (loading && !data) {
    return (
      <div className="py-6" aria-busy="true" aria-live="polite">
        {slowLoading && (
          <div className="mb-6 border border-rule bg-surface px-4 py-3 text-xs text-muted">
            <span className="font-mono uppercase tracking-wider text-ink">
              Warming up:
            </span>{' '}
            The API is hosted on Render&apos;s free tier and may take a few extra
            seconds to wake up on the first request.
          </div>
        )}
        <div className="divide-y divide-rule border-b border-rule">
          {Array.from({ length: 5 }).map((_, index) => (
            <div
              key={index}
              className="grid grid-cols-1 gap-4 py-5 sm:grid-cols-[2.5rem_1fr_auto] sm:items-center animate-pulse"
            >
              <div className="hidden h-3 w-6 bg-surface sm:block" />
              <div className="space-y-2.5">
                <div className="h-4 w-56 bg-surface" />
                <div className="h-3 w-80 max-w-full bg-surface/80" />
              </div>
              <div className="flex items-center gap-3">
                <div className="h-6 w-12 bg-surface" />
                <div className="h-4 w-24 bg-surface" />
                <div className="h-4 w-16 bg-surface" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div
        role="alert"
        className="my-10 border border-accent/40 bg-surface px-6 py-8 text-center"
      >
        <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-accent">
          Connection Error
        </p>
        <h2 className="mt-2 font-serif text-3xl text-ink">
          Unable to load the course catalog
        </h2>
        <p className="mx-auto mt-2 max-w-md text-sm text-muted">{error}</p>
        <button
          type="button"
          onClick={onRetry}
          className="mt-6 border border-ink bg-ink px-5 py-2 text-xs font-medium uppercase tracking-wider text-paper transition-colors hover:bg-ink/90"
        >
          Retry
        </button>
      </div>
    );
  }

  const courses = data?.content ?? [];
  const pageMeta = data?.page ?? {
    size: 10,
    number: 0,
    totalElements: 0,
    totalPages: 0,
  };

  if (courses.length === 0) {
    return (
      <div className="my-12 border border-rule bg-surface/60 px-6 py-14 text-center">
        <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted">
          {hasActiveFilters ? 'No Matching Entries' : 'Empty Index'}
        </p>
        <h2 className="mt-2.5 font-serif text-3xl text-ink sm:text-4xl">
          {hasActiveFilters
            ? 'No courses match your current filters'
            : 'No courses have been cataloged yet'}
        </h2>
        <p className="mx-auto mt-2.5 max-w-md text-sm text-muted">
          {hasActiveFilters
            ? 'Adjust the search query, workload, or status filter to broaden the index.'
            : 'Begin the academic catalog by registering your first course entry.'}
        </p>
        <div className="mt-7 flex items-center justify-center gap-3">
          {hasActiveFilters ? (
            <button
              type="button"
              onClick={onClearFilters}
              className="border border-ink px-5 py-2 text-xs font-medium uppercase tracking-wider text-ink transition-colors hover:bg-ink hover:text-paper"
            >
              Clear Filters
            </button>
          ) : (
            <button
              type="button"
              onClick={onCreateFirst}
              className="bg-accent px-5 py-2.5 text-sm font-medium text-paper transition-colors hover:bg-accent-hover"
            >
              + Create First Course
            </button>
          )}
        </div>
      </div>
    );
  }

  const currentPageDisplay = pageMeta.number + 1;
  const totalPagesDisplay = Math.max(pageMeta.totalPages, 1);
  const canGoPrev = pageMeta.number > 0;
  const canGoNext = pageMeta.number + 1 < pageMeta.totalPages;

  return (
    <div className={loading ? 'opacity-60 transition-opacity' : 'transition-opacity'}>
      {slowLoading && loading && (
        <div className="mt-4 border border-rule bg-surface px-4 py-2.5 text-xs text-muted">
          Refreshing catalog — the free Render instance may be waking up…
        </div>
      )}

      <div className="hidden border-b border-rule py-3 font-mono text-[11px] uppercase tracking-[0.14em] text-muted lg:grid lg:grid-cols-[2.75rem_minmax(0,1fr)_5.5rem_8.5rem_6.5rem_10.5rem] lg:items-center lg:gap-4">
        <span>No.</span>
        <span>Course</span>
        <span>Load</span>
        <span>Start Date</span>
        <span>Status</span>
        <span className="text-right">Actions</span>
      </div>

      <ul className="divide-y divide-rule border-b border-rule">
        {courses.map((course, idx) => {
          const entryNumber = String(
            pageMeta.number * pageMeta.size + idx + 1,
          ).padStart(2, '0');
          const isConfirming = confirmingId === course.id;
          const isDeactivating = deactivatingId === course.id;

          return (
            <li
              key={course.id}
              className="grid grid-cols-1 gap-3 py-5 transition-colors hover:bg-surface/65 lg:grid-cols-[2.75rem_minmax(0,1fr)_5.5rem_8.5rem_6.5rem_10.5rem] lg:items-center lg:gap-4 lg:px-1"
            >
              <span className="hidden font-mono text-xs tabular-nums text-muted lg:inline">
                {entryNumber}
              </span>

              <div className="min-w-0 pr-2">
                <div className="flex items-baseline gap-2.5">
                  <span className="font-mono text-[11px] tabular-nums text-muted lg:hidden">
                    {entryNumber}
                  </span>
                  <h3 className="truncate text-[15px] font-semibold text-ink">
                    {course.title}
                  </h3>
                </div>
                <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-muted">
                  {course.description && course.description.trim().length > 0
                    ? course.description
                    : 'No description provided.'}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 lg:contents">
                <div>
                  <span className="inline-block border border-rule bg-surface px-2.5 py-0.5 font-mono text-xs font-medium tabular-nums text-ink">
                    {course.workloadHours}h
                  </span>
                </div>

                <div className="font-mono text-xs tabular-nums text-muted">
                  {formatStartDate(course.startDate)}
                </div>

                <div>
                  <span
                    className={`inline-flex items-center gap-1.5 font-mono text-xs ${
                      course.active ? 'text-ink' : 'text-muted'
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className={`h-1.5 w-1.5 rounded-full ${
                        course.active ? 'bg-accent' : 'border border-muted bg-transparent'
                      }`}
                    />
                    {course.active ? 'Active' : 'Inactive'}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2 pt-1 lg:justify-end lg:pt-0">
                {isConfirming ? (
                  <>
                    <button
                      type="button"
                      disabled={isDeactivating}
                      onClick={() => {
                        setConfirmingId(null);
                        onDeactivate(course);
                      }}
                      className="bg-accent px-2.5 py-1 text-xs font-medium text-paper transition-colors hover:bg-accent-hover disabled:opacity-50"
                    >
                      {isDeactivating ? 'Saving…' : 'Confirm'}
                    </button>
                    <button
                      type="button"
                      disabled={isDeactivating}
                      onClick={() => setConfirmingId(null)}
                      className="border border-rule px-2.5 py-1 text-xs text-muted transition-colors hover:border-ink hover:text-ink"
                    >
                      Cancel
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => onEdit(course)}
                      className="border border-rule bg-paper px-3 py-1 text-xs font-medium text-ink transition-colors hover:border-ink"
                    >
                      Edit
                    </button>
                    {course.active && (
                      <button
                        type="button"
                        disabled={isDeactivating}
                        onClick={() => setConfirmingId(course.id)}
                        className="px-2.5 py-1 text-xs font-medium text-muted transition-colors hover:text-accent disabled:opacity-40"
                      >
                        Deactivate
                      </button>
                    )}
                  </>
                )}
              </div>
            </li>
          );
        })}
      </ul>

      <nav
        aria-label="Pagination"
        className="flex flex-col gap-3 py-6 sm:flex-row sm:items-center sm:justify-between"
      >
        <p className="font-mono text-xs tabular-nums text-muted">
          Page {currentPageDisplay} of {totalPagesDisplay} · {pageMeta.totalElements}{' '}
          {pageMeta.totalElements === 1 ? 'total entry' : 'total entries'}
        </p>

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={!canGoPrev || loading}
            onClick={() => onPageChange(pageMeta.number - 1)}
            className="border border-rule bg-paper px-3.5 py-1.5 text-xs font-medium text-ink transition-colors hover:border-ink disabled:cursor-not-allowed disabled:opacity-40"
          >
            Previous
          </button>
          <button
            type="button"
            disabled={!canGoNext || loading}
            onClick={() => onPageChange(pageMeta.number + 1)}
            className="border border-rule bg-paper px-3.5 py-1.5 text-xs font-medium text-ink transition-colors hover:border-ink disabled:cursor-not-allowed disabled:opacity-40"
          >
            Next
          </button>
        </div>
      </nav>
    </div>
  );
}
