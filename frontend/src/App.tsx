import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ApiError,
  createCourse,
  deactivateCourse,
  listCourses,
  updateCourse,
} from './api/courseApi';
import { CatalogHeader } from './components/CatalogHeader';
import { CourseDrawer } from './components/CourseDrawer';
import { CourseList } from './components/CourseList';
import { FilterBar, type StatusFilter } from './components/FilterBar';
import { Toast, type ToastMessage } from './components/Toast';
import type {
  Course,
  CreateCoursePayload,
  PageResponse,
  UpdateCoursePayload,
  Workload,
} from './types/course';

const PAGE_SIZE = 10;
const SEARCH_DEBOUNCE_MS = 300;
const SLOW_LOADING_THRESHOLD_MS = 3000;
const TOAST_DURATION_MS = 4000;

export default function App() {
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [workloadFilter, setWorkloadFilter] = useState<Workload | ''>('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('active');
  const [page, setPage] = useState(0);

  const [coursesPage, setCoursesPage] = useState<PageResponse<Course> | null>(null);
  const [loading, setLoading] = useState(true);
  const [slowLoading, setSlowLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [deactivatingId, setDeactivatingId] = useState<string | null>(null);

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const requestCounterRef = useRef(0);

  const showToast = useCallback((type: ToastMessage['type'], message: string) => {
    setToast({ id: Date.now(), type, message });
  }, []);

  useEffect(() => {
    if (!toast) {
      return;
    }
    const timer = window.setTimeout(() => {
      setToast(null);
    }, TOAST_DURATION_MS);
    return () => window.clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
      setPage(0);
    }, SEARCH_DEBOUNCE_MS);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  const fetchCourses = useCallback(async () => {
    const requestId = ++requestCounterRef.current;
    setLoading(true);
    setSlowLoading(false);
    setError(null);

    const slowTimer = window.setTimeout(() => {
      if (requestCounterRef.current === requestId) {
        setSlowLoading(true);
      }
    }, SLOW_LOADING_THRESHOLD_MS);

    const activeParam =
      statusFilter === 'all' ? undefined : statusFilter === 'active';

    try {
      const response = await listCourses({
        search: debouncedSearch || undefined,
        workload: workloadFilter || undefined,
        active: activeParam,
        page,
        size: PAGE_SIZE,
        sort: 'title,asc',
      });

      if (requestCounterRef.current === requestId) {
        setCoursesPage(response);
      }
    } catch (err) {
      if (requestCounterRef.current === requestId) {
        const message =
          err instanceof ApiError
            ? err.detail
            : 'Unable to connect to the Course Catalog API. Please try again.';
        setError(message);
      }
    } finally {
      window.clearTimeout(slowTimer);
      if (requestCounterRef.current === requestId) {
        setLoading(false);
        setSlowLoading(false);
      }
    }
  }, [debouncedSearch, workloadFilter, statusFilter, page]);

  useEffect(() => {
    void fetchCourses();
  }, [fetchCourses]);

  function handleOpenCreate() {
    setEditingCourse(null);
    setDrawerOpen(true);
  }

  function handleOpenEdit(course: Course) {
    setEditingCourse(course);
    setDrawerOpen(true);
  }

  function handleCloseDrawer() {
    setDrawerOpen(false);
    setEditingCourse(null);
  }

  async function handleCreateCourse(payload: CreateCoursePayload) {
    const created = await createCourse(payload);
    setDrawerOpen(false);
    showToast('success', `Course "${created.title}" created.`);
    if (page !== 0) {
      setPage(0);
    } else {
      await fetchCourses();
    }
  }

  async function handleUpdateCourse(id: string, payload: UpdateCoursePayload) {
    const updated = await updateCourse(id, payload);
    setDrawerOpen(false);
    setEditingCourse(null);
    showToast('success', `Course "${updated.title}" updated.`);
    await fetchCourses();
  }

  async function handleDeactivateCourse(course: Course) {
    setDeactivatingId(course.id);
    try {
      await deactivateCourse(course.id);
      showToast('success', `Course "${course.title}" deactivated.`);

      const remainingOnPage = (coursesPage?.content.length ?? 1) - 1;
      if (remainingOnPage === 0 && page > 0 && statusFilter === 'active') {
        setPage((prev) => Math.max(prev - 1, 0));
      } else {
        await fetchCourses();
      }
    } catch (err) {
      const message =
        err instanceof ApiError
          ? err.detail
          : 'Failed to deactivate the course.';
      showToast('error', message);
    } finally {
      setDeactivatingId(null);
    }
  }

  function handleWorkloadChange(nextWorkload: Workload | '') {
    setWorkloadFilter(nextWorkload);
    setPage(0);
  }

  function handleStatusChange(nextStatus: StatusFilter) {
    setStatusFilter(nextStatus);
    setPage(0);
  }

  function handleClearFilters() {
    setSearchInput('');
    setDebouncedSearch('');
    setWorkloadFilter('');
    setStatusFilter('active');
    setPage(0);
  }

  const hasActiveFilters =
    debouncedSearch.length > 0 ||
    workloadFilter !== '' ||
    statusFilter !== 'active';

  return (
    <div className="min-h-screen bg-paper text-ink">
      <div className="mx-auto max-w-6xl px-5 pb-16 sm:px-8">
        <CatalogHeader
          totalElements={coursesPage?.page.totalElements ?? null}
          loading={loading}
          onNewCourse={handleOpenCreate}
        />

        <main>
          <FilterBar
            search={searchInput}
            workload={workloadFilter}
            status={statusFilter}
            onSearchChange={setSearchInput}
            onWorkloadChange={handleWorkloadChange}
            onStatusChange={handleStatusChange}
          />

          <CourseList
            data={coursesPage}
            loading={loading}
            slowLoading={slowLoading}
            error={error}
            hasActiveFilters={hasActiveFilters}
            deactivatingId={deactivatingId}
            onEdit={handleOpenEdit}
            onDeactivate={handleDeactivateCourse}
            onPageChange={setPage}
            onRetry={() => void fetchCourses()}
            onCreateFirst={handleOpenCreate}
            onClearFilters={handleClearFilters}
          />
        </main>
      </div>

      <CourseDrawer
        open={drawerOpen}
        course={editingCourse}
        onClose={handleCloseDrawer}
        onCreate={handleCreateCourse}
        onUpdate={handleUpdateCourse}
      />

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
