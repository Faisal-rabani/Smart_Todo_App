import { Request } from 'express';
import { Types } from 'mongoose';

/**
 * Task Priority definition
 */
export type TaskPriority = 'low' | 'medium' | 'high';

/**
 * Task Status definition
 */
export type TaskStatus = 'pending' | 'completed';

/**
 * User Payload attached to Request after JWT verification
 */
export interface IUserPayload {
  id: string;
  email: string;
}

/**
 * Custom Express Request with authenticated user
 */
export interface AuthenticatedRequest extends Request {
  user?: IUserPayload;
}

/**
 * Task creation input payload
 */
export interface CreateTaskDTO {
  title: string;
  description: string;
  dateTime: string | Date;
  deadline: string | Date;
  priority: TaskPriority;
}

/**
 * Task update input payload
 */
export interface UpdateTaskDTO {
  title?: string;
  description?: string;
  dateTime?: string | Date;
  deadline?: string | Date;
  priority?: TaskPriority;
  status?: TaskStatus;
}

/**
 * Standard API Response structure
 */
export interface ApiResponse<T = any> {
  success: boolean;
  message?: string;
  data?: T;
  user?: T;
  token?: string;
  tasks?: T;
  task?: T;
  error?: string;
  errors?: any[];
}
