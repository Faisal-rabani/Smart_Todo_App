export type TaskPriority = 'low' | 'medium' | 'high';
export type TaskStatus = 'pending' | 'completed';
export type SortOption = 'smart' | 'deadline' | 'dateTime' | 'priority';
export type FilterOption = 'all' | 'pending' | 'completed' | 'high' | 'medium' | 'low';

/**
 * Task Model
 */
export interface Task {
  id: string;
  userId: string;
  title: string;
  description: string;
  dateTime: string;
  deadline: string;
  priority: TaskPriority;
  status: TaskStatus;
  completed: boolean;
  smartScore?: number;
  isOverdue?: boolean;
  createdAt: string;
  updatedAt: string;
}

/**
 * Dashboard Statistics
 */
export interface TaskStats {
  total: number;
  completed: number;
  pending: number;
}

/**
 * Task API List Response
 */
export interface TasksApiResponse {
  success: boolean;
  count: number;
  stats: TaskStats;
  tasks: Task[];
  message?: string;
}

/**
 * Task API Single Response
 */
export interface TaskApiResponse {
  success: boolean;
  task: Task;
  message?: string;
}

/**
 * Payload to create a new task
 */
export interface CreateTaskPayload {
  title: string;
  description: string;
  dateTime: string;
  deadline: string;
  priority: TaskPriority;
}

/**
 * Payload to update an existing task
 */
export interface UpdateTaskPayload {
  title?: string;
  description?: string;
  dateTime?: string;
  deadline?: string;
  priority?: TaskPriority;
  status?: TaskStatus;
}

/**
 * Task State in Redux
 */
export interface TaskState {
  tasks: Task[];
  stats: TaskStats;
  loading: boolean;
  refreshing: boolean;
  error: string | null;
  searchQuery: string;
  selectedFilter: FilterOption;
  sortBy: SortOption;
}
