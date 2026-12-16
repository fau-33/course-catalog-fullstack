export type Workload =
  | 'TWENTY_HOURS'
  | 'THIRTY_HOURS'
  | 'FORTY_HOURS'
  | 'SIXTY_HOURS';

export interface WorkloadOption {
  readonly value: Workload;
  readonly label: string;
  readonly hours: number;
}

export const WORKLOAD_OPTIONS: readonly WorkloadOption[] = [
  { value: 'TWENTY_HOURS', label: '20 hours', hours: 20 },
  { value: 'THIRTY_HOURS', label: '30 hours', hours: 30 },
  { value: 'FORTY_HOURS', label: '40 hours', hours: 40 },
  { value: 'SIXTY_HOURS', label: '60 hours', hours: 60 },
] as const;

export interface Course {
  id: string;
  title: string;
  description: string | null;
  workload: Workload;
  workloadHours: number;
  startDate: string;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateCoursePayload {
  title: string;
  description?: string | null;
  workload: Workload;
  startDate: string;
}

export interface UpdateCoursePayload {
  title: string;
  description?: string | null;
  workload: Workload;
  startDate: string;
  active: boolean;
}

export interface PageMetadata {
  size: number;
  number: number;
  totalElements: number;
  totalPages: number;
}

export interface PageResponse<T> {
  content: T[];
  page: PageMetadata;
}

export interface ProblemDetailError {
  title: string;
  status: number;
  detail: string;
  timestamp?: string;
  fieldErrors?: Record<string, string>;
}
