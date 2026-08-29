import { Router } from 'express';
import {
  createTask,
  getTasks,
  getTaskById,
  updateTask,
  updateTaskStatus,
  deleteTask,
} from '../controllers/taskController';
import { authenticate } from '../middleware/authMiddleware';

const router = Router();

// Protect all task routes with JWT Authentication
router.use(authenticate);

/**
 * @route   POST /api/tasks
 * @desc    Create a new task
 * @access  Private
 *
 * @route   GET /api/tasks
 * @desc    Get all tasks for current user with optional query filters (status, priority, sort, search)
 * @access  Private
 */
router.route('/').post(createTask).get(getTasks);

/**
 * @route   GET /api/tasks/:id
 * @desc    Get single task details
 * @access  Private
 *
 * @route   PUT /api/tasks/:id
 * @desc    Update task details
 * @access  Private
 *
 * @route   DELETE /api/tasks/:id
 * @desc    Delete task
 * @access  Private
 */
router.route('/:id').get(getTaskById).put(updateTask).delete(deleteTask);

/**
 * @route   PATCH /api/tasks/:id/status
 * @desc    Update task completion status (pending/completed)
 * @access  Private
 */
router.patch('/:id/status', updateTaskStatus);

export default router;
