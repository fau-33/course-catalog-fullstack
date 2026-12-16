import { WORKLOAD_OPTIONS, type Workload } from '../types/course';

export type StatusFilter = 'active' | 'inactive' | 'all';

interface FilterBarProps {
  search: string;
  workload: Workload | '';
  status: StatusFilter;
  onSearchChange: (value: string) => void;
  onWorkloadChange: (value: Workload | '') => void;
  onStatusChange: (value: StatusFilter) => void;
}

const STATUS_OPTIONS: readonly { value: StatusFilter; label: string }[] = [
  { value: 'active', label: 'Active' },
  { value: 'inactive', label: 'Inactive' },
  { value: 'all', label: 'All' },
];

export function FilterBar({
  search,
  workload,
  status,
  onSearchChange,
  onWorkloadChange,
  onStatusChange,
}: FilterBarProps) {
  return (
    <section
      aria-label="Course filters"
      className="border-b border-rule py-5"
    >
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1 max-w-md">
            <label htmlFor="course-search" className="sr-only">
              Search courses by title
            </label>
            <input
              id="course-search"
              type="text"
              value={search}
              onChange={(event) => onSearchChange(event.target.value)}
              placeholder="Search by course title…"
              className="w-full border border-rule bg-paper px-3.5 py-2 pr-9 text-sm text-ink placeholder:text-muted/75 transition-colors focus:border-ink focus:outline-none"
            />
            {search && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 px-1 font-mono text-xs text-muted hover:text-ink"
              >
                ×
              </button>
            )}
          </div>

          <div className="sm:w-44">
            <label htmlFor="workload-filter" className="sr-only">
              Filter by workload
            </label>
            <select
              id="workload-filter"
              value={workload}
              onChange={(event) =>
                onWorkloadChange(event.target.value as Workload | '')
              }
              className="w-full border border-rule bg-paper px-3 py-2 text-sm text-ink transition-colors focus:border-ink focus:outline-none"
            >
              <option value="">All workloads</option>
              {WORKLOAD_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.hours}h
                </option>
              ))}
            </select>
          </div>
        </div>

        <div
          role="group"
          aria-label="Filter by course status"
          className="inline-flex self-start border border-rule bg-surface p-0.5 md:self-auto"
        >
          {STATUS_OPTIONS.map((option) => {
            const isSelected = status === option.value;
            return (
              <button
                key={option.value}
                type="button"
                aria-pressed={isSelected}
                onClick={() => onStatusChange(option.value)}
                className={`px-3.5 py-1.5 text-xs font-medium tracking-wide transition-colors ${
                  isSelected
                    ? 'bg-ink text-paper'
                    : 'text-muted hover:text-ink'
                }`}
              >
                {option.label}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
