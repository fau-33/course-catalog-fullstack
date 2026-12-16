import type {
  Course,
  CreateCoursePayload,
  PageResponse,
  ProblemDetailError,
  UpdateCoursePayload,
  Workload,
} from '../types/course';

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? '').replace(/\/+$/, '');
const COURSES_ENDPOINT = `${API_BASE_URL}/api/v1/courses`;

export interface ListCoursesParams {
  search?: string;
  workload?: Workload;
  active?: boolean;
  page?: number;
  size?: number;
  sort?: string;
}

export class ApiError extends Error {
  readonly status: number;
  readonly title: string;
  readonly detail: string;
  readonly timestamp?: string;
  readonly fieldErrors?: Record<string, string>;
  readonly problem: ProblemDetailError;

  constructor(problem: ProblemDetailError) {
    super(problem.detail || problem.title || `Request failed with status ${problem.status}`);
    this.name = 'ApiError';
    this.status = problem.status;
    this.title = problem.title;
    this.detail = problem.detail;
    this.timestamp = problem.timestamp;
    this.fieldErrors = problem.fieldErrors;
    this.problem = problem;
  }
}

async function parseError(response: Response): Promise<ApiError> {
  try {
    const data = (await response.json()) as Partial<ProblemDetailError>;
    return new ApiError({
      title: data.title ?? (response.statusText || 'Request Error'),
      status: data.status ?? response.status,
      detail: data.detail ?? `Request failed with status ${response.status}`,
      timestamp: data.timestamp,
      fieldErrors: data.fieldErrors,
    });
  } catch {
    return new ApiError({
      title: response.statusText || 'Request Error',
      status: response.status,
      detail: `Request failed with status ${response.status}`,
    });
  }
}

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    ...init,
    headers: {
      Accept: 'application/json',
      ...(init?.body ? { 'Content-Type': 'application/json' } : {}),
      ...init?.headers,
    },
  });

  if (!response.ok) {
    throw await parseError(response);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}

export function listCourses(params: ListCoursesParams = {}): Promise<PageResponse<Course>> {
  const query = new URLSearchParams();

  if (params.search !== undefined && params.search.trim() !== '') {
    query.set('search', params.search.trim());
  }
  if (params.workload !== undefined) {
    query.set('workload', params.workload);
  }
  if (params.active !== undefined) {
    query.set('active', String(params.active));
  }
  if (params.page !== undefined) {
    query.set('page', String(params.page));
  }
  if (params.size !== undefined) {
    query.set('size', String(params.size));
  }
  if (params.sort !== undefined && params.sort.trim() !== '') {
    query.set('sort', params.sort.trim());
  }

  const queryString = query.toString();
  const url = queryString ? `${COURSES_ENDPOINT}?${queryString}` : COURSES_ENDPOINT;

  return request<PageResponse<Course>>(url, { method: 'GET' });
}

export function getCourseById(id: string): Promise<Course> {
  return request<Course>(`${COURSES_ENDPOINT}/${encodeURIComponent(id)}`, {
    method: 'GET',
  });
}

export function createCourse(payload: CreateCoursePayload): Promise<Course> {
  return request<Course>(COURSES_ENDPOINT, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function updateCourse(id: string, payload: UpdateCoursePayload): Promise<Course> {
  return request<Course>(`${COURSES_ENDPOINT}/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export function deactivateCourse(id: string): Promise<void> {
  return request<void>(`${COURSES_ENDPOINT}/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}
