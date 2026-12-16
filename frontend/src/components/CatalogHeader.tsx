interface CatalogHeaderProps {
  totalElements: number | null;
  loading: boolean;
  onNewCourse: () => void;
}

export function CatalogHeader({
  totalElements,
  loading,
  onNewCourse,
}: CatalogHeaderProps) {
  const countLabel =
    totalElements === null && loading
      ? 'Indexing catalog…'
      : `${totalElements ?? 0} ${totalElements === 1 ? 'course' : 'courses'} indexed`;

  return (
    <header className="border-b border-rule pb-8 pt-10 sm:pt-14">
      <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2.5">
          <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted">
            Academic Editorial Index
          </p>
          <div className="flex flex-wrap items-baseline gap-x-5 gap-y-1">
            <h1 className="font-serif text-5xl leading-none tracking-tight text-ink sm:text-6xl">
              Course Catalog
            </h1>
            <span className="font-mono text-xs tabular-nums text-muted">
              {countLabel}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={onNewCourse}
          className="inline-flex items-center justify-center gap-2 self-start bg-accent px-5 py-2.5 text-sm font-medium tracking-wide text-paper transition-colors hover:bg-accent-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:self-auto"
        >
          <span aria-hidden="true" className="font-mono text-base leading-none">
            +
          </span>
          <span>New Course</span>
        </button>
      </div>
    </header>
  );
}
