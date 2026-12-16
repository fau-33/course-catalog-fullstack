import { useEffect, useState, type FormEvent } from 'react';
import { ApiError } from '../api/courseApi';
import {
  WORKLOAD_OPTIONS,
  type Course,
  type CreateCoursePayload,
  type UpdateCoursePayload,
  type Workload,
} from '../types/course';

interface CourseDrawerProps {
  open: boolean;
  course: Course | null;
  onClose: () => void;
  onCreate: (payload: CreateCoursePayload) => Promise<void>;
  onUpdate: (id: string, payload: UpdateCoursePayload) => Promise<void>;
}

interface FormFieldErrors {
  title?: string;
  description?: string;
  workload?: string;
  startDate?: string;
  active?: string;
}

export function CourseDrawer({
  open,
  course,
  onClose,
  onCreate,
  onUpdate,
}: CourseDrawerProps) {
  const isEditing = course !== null;

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [workload, setWorkload] = useState<Workload>('FORTY_HOURS');
  const [startDate, setStartDate] = useState('');
  const [active, setActive] = useState(true);

  const [submitting, setSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<FormFieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) {
      return;
    }

    if (course) {
      setTitle(course.title);
      setDescription(course.description ?? '');
      setWorkload(course.workload);
      setStartDate(course.startDate);
      setActive(course.active);
    } else {
      setTitle('');
      setDescription('');
      setWorkload('FORTY_HOURS');
      setStartDate('');
      setActive(true);
    }
    setFieldErrors({});
    setFormError(null);
  }, [open, course]);

  useEffect(() => {
    if (!open) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !submitting) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, submitting, onClose]);

  if (!open) {
    return null;
  }

  function validateClient(): FormFieldErrors {
    const errors: FormFieldErrors = {};
    const trimmedTitle = title.trim();

    if (!trimmedTitle) {
      errors.title = 'Title is required';
    } else if (trimmedTitle.length < 3 || trimmedTitle.length > 120) {
      errors.title = 'Title must be between 3 and 120 characters';
    }

    if (description.trim().length > 500) {
      errors.description = 'Description must be at most 500 characters';
    }

    if (!workload) {
      errors.workload = 'Workload is required';
    }

    if (!startDate) {
      errors.startDate = 'Start date is required';
    }

    return errors;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);

    const clientErrors = validateClient();
    if (Object.keys(clientErrors).length > 0) {
      setFieldErrors(clientErrors);
      return;
    }

    setFieldErrors({});
    setSubmitting(true);

    const normalizedDescription = description.trim();
    const basePayload = {
      title: title.trim(),
      description: normalizedDescription.length > 0 ? normalizedDescription : null,
      workload,
      startDate,
    };

    try {
      if (isEditing && course) {
        await onUpdate(course.id, { ...basePayload, active });
      } else {
        await onCreate(basePayload);
      }
    } catch (error) {
      if (error instanceof ApiError) {
        if (error.status === 400 && error.problem.fieldErrors) {
          setFieldErrors(error.problem.fieldErrors as FormFieldErrors);
          setFormError(error.detail || 'Please review the highlighted fields.');
        } else if (error.status === 409) {
          setFieldErrors({ title: error.detail });
          setFormError(error.detail);
        } else {
          setFormError(error.detail || 'An unexpected error occurred.');
        }
      } else {
        setFormError('Unable to reach the server. Please try again.');
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-40 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="course-drawer-title"
    >
      <div
        aria-hidden="true"
        onClick={() => {
          if (!submitting) {
            onClose();
          }
        }}
        className="fixed inset-0 bg-ink/35 backdrop-blur-[1px]"
      />

      <div className="animate-drawer-in relative z-10 flex h-full w-full max-w-lg flex-col border-l border-rule bg-paper">
        <div className="flex items-start justify-between border-b border-rule px-6 py-6 sm:px-8">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted">
              {isEditing ? 'Update Catalog Entry' : 'New Catalog Entry'}
            </p>
            <h2
              id="course-drawer-title"
              className="mt-1 font-serif text-4xl leading-none text-ink"
            >
              {isEditing ? 'Edit Course' : 'New Course'}
            </h2>
          </div>

          <button
            type="button"
            disabled={submitting}
            onClick={onClose}
            aria-label="Close drawer"
            className="border border-rule px-2.5 py-1 font-mono text-xs text-muted transition-colors hover:border-ink hover:text-ink disabled:opacity-40"
          >
            ESC
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          noValidate
          className="flex flex-1 flex-col overflow-y-auto"
        >
          <div className="flex-1 space-y-6 px-6 py-6 sm:px-8">
            {formError && (
              <div
                role="alert"
                className="border border-accent bg-accent/5 px-4 py-3 text-sm text-accent"
              >
                {formError}
              </div>
            )}

            <div>
              <div className="flex items-baseline justify-between">
                <label
                  htmlFor="course-title"
                  className="text-xs font-semibold uppercase tracking-[0.1em] text-ink"
                >
                  Title <span className="text-accent">*</span>
                </label>
                <span className="font-mono text-[11px] tabular-nums text-muted">
                  {title.trim().length}/120
                </span>
              </div>
              <input
                id="course-title"
                type="text"
                maxLength={120}
                value={title}
                onChange={(event) => {
                  setTitle(event.target.value);
                  if (fieldErrors.title) {
                    setFieldErrors((prev) => ({ ...prev, title: undefined }));
                  }
                }}
                placeholder="e.g., Distributed Systems Architecture"
                aria-invalid={Boolean(fieldErrors.title)}
                className={`mt-2 w-full border bg-paper px-3.5 py-2.5 text-sm text-ink placeholder:text-muted/70 focus:outline-none ${
                  fieldErrors.title
                    ? 'border-accent focus:border-accent'
                    : 'border-rule focus:border-ink'
                }`}
              />
              {fieldErrors.title && (
                <p className="mt-1.5 text-xs text-accent">{fieldErrors.title}</p>
              )}
            </div>

            <div>
              <div className="flex items-baseline justify-between">
                <label
                  htmlFor="course-description"
                  className="text-xs font-semibold uppercase tracking-[0.1em] text-ink"
                >
                  Description
                </label>
                <span className="font-mono text-[11px] tabular-nums text-muted">
                  {description.trim().length}/500
                </span>
              </div>
              <textarea
                id="course-description"
                rows={4}
                maxLength={500}
                value={description}
                onChange={(event) => {
                  setDescription(event.target.value);
                  if (fieldErrors.description) {
                    setFieldErrors((prev) => ({
                      ...prev,
                      description: undefined,
                    }));
                  }
                }}
                placeholder="Concise syllabus overview and key learning objectives…"
                aria-invalid={Boolean(fieldErrors.description)}
                className={`mt-2 w-full resize-none border bg-paper px-3.5 py-2.5 text-sm leading-relaxed text-ink placeholder:text-muted/70 focus:outline-none ${
                  fieldErrors.description
                    ? 'border-accent focus:border-accent'
                    : 'border-rule focus:border-ink'
                }`}
              />
              {fieldErrors.description && (
                <p className="mt-1.5 text-xs text-accent">
                  {fieldErrors.description}
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="course-workload"
                  className="block text-xs font-semibold uppercase tracking-[0.1em] text-ink"
                >
                  Workload <span className="text-accent">*</span>
                </label>
                <select
                  id="course-workload"
                  value={workload}
                  onChange={(event) => {
                    setWorkload(event.target.value as Workload);
                    if (fieldErrors.workload) {
                      setFieldErrors((prev) => ({
                        ...prev,
                        workload: undefined,
                      }));
                    }
                  }}
                  aria-invalid={Boolean(fieldErrors.workload)}
                  className={`mt-2 w-full border bg-paper px-3 py-2.5 text-sm text-ink focus:outline-none ${
                    fieldErrors.workload
                      ? 'border-accent focus:border-accent'
                      : 'border-rule focus:border-ink'
                  }`}
                >
                  {WORKLOAD_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
                {fieldErrors.workload && (
                  <p className="mt-1.5 text-xs text-accent">
                    {fieldErrors.workload}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="course-start-date"
                  className="block text-xs font-semibold uppercase tracking-[0.1em] text-ink"
                >
                  Start Date <span className="text-accent">*</span>
                </label>
                <input
                  id="course-start-date"
                  type="date"
                  value={startDate}
                  onChange={(event) => {
                    setStartDate(event.target.value);
                    if (fieldErrors.startDate) {
                      setFieldErrors((prev) => ({
                        ...prev,
                        startDate: undefined,
                      }));
                    }
                  }}
                  aria-invalid={Boolean(fieldErrors.startDate)}
                  className={`mt-2 w-full border bg-paper px-3 py-2.5 font-mono text-sm text-ink focus:outline-none ${
                    fieldErrors.startDate
                      ? 'border-accent focus:border-accent'
                      : 'border-rule focus:border-ink'
                  }`}
                />
                {fieldErrors.startDate && (
                  <p className="mt-1.5 text-xs text-accent">
                    {fieldErrors.startDate}
                  </p>
                )}
              </div>
            </div>

            {isEditing && (
              <div className="border border-rule bg-surface/70 px-4 py-3.5">
                <label
                  htmlFor="course-active"
                  className="flex cursor-pointer items-center justify-between gap-4"
                >
                  <div>
                    <span className="block text-sm font-medium text-ink">
                      Active in catalog
                    </span>
                    <span className="block text-xs text-muted">
                      Inactive courses remain archived and hidden from the default
                      active index.
                    </span>
                  </div>
                  <input
                    id="course-active"
                    type="checkbox"
                    checked={active}
                    onChange={(event) => setActive(event.target.checked)}
                    className="h-4 w-4 accent-accent"
                  />
                </label>
                {fieldErrors.active && (
                  <p className="mt-1.5 text-xs text-accent">
                    {fieldErrors.active}
                  </p>
                )}
              </div>
            )}
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-rule bg-surface/50 px-6 py-4 sm:px-8">
            <button
              type="button"
              disabled={submitting}
              onClick={onClose}
              className="border border-rule bg-paper px-4 py-2 text-sm font-medium text-ink transition-colors hover:border-ink disabled:opacity-40"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="bg-accent px-5 py-2 text-sm font-medium text-paper transition-colors hover:bg-accent-hover disabled:opacity-60"
            >
              {submitting
                ? isEditing
                  ? 'Saving…'
                  : 'Creating…'
                : isEditing
                  ? 'Save Changes'
                  : 'Create Course'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
