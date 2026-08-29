import api from './api';
import {
  CreateTaskPayload,
  Task,
  TaskApiResponse,
  TasksApiResponse,
  UpdateTaskPayload,
} from '../types/task';

/**
 * Task Service for executing task CRUD operations via REST API
 */
export const taskService = {
  /**
   * Fetch all user tasks with optional filtering, sorting, and search params
   */
  async getTasks(params?: {
    status?: string;
    priority?: string;
    sort?: string;
    search?: string;
  }): Promise<TasksApiResponse> {
    const response = await api.get<TasksApiResponse>('/tasks', { params });
    return response.data;
  },

  /**
   * Fetch single task details by ID
   */
  async getTaskById(id: string): Promise<Task> {
    const response = await api.get<TaskApiResponse>(`/tasks/${id}`);
    return response.data.task;
  },

  /**
   * Create a new task
   */
  async createTask(payload: CreateTaskPayload): Promise<Task> {
    const response = await api.post<TaskApiResponse>('/tasks', payload);
    return response.data.task;
  },

  /**
   * Update task details (title, description, dates, priority)
   */
  async updateTask(id: string, payload: UpdateTaskPayload): Promise<Task> {
    const response = await api.put<TaskApiResponse>(`/tasks/${id}`, payload);
    return response.data.task;
  },

  /**
   * Update task status (pending or completed)
   */
  async updateTaskStatus(id: string, status: 'pending' | 'completed'): Promise<Task> {
    const response = await api.patch<TaskApiResponse>(`/tasks/${id}/status`, { status });
    return response.data.task;
  },

  /**
   * Delete a task by ID
   */
  async deleteTask(id: string): Promise<{ success: boolean; deletedTaskId: string }> {
    const response = await api.delete<{ success: boolean; deletedTaskId: string }>(`/tasks/${id}`);
    return response.data;
  },
};
