import { Response } from 'express';
import mongoose from 'mongoose';
import { Task, ITask } from '../models/Task';
import { AuthenticatedRequest, TaskPriority, TaskStatus } from '../types';
import { calculateSmartScore, sortTasksBySmartScore } from '../utils/smartScore';

/**
 * @desc    Create a new task for authenticated user
 * @route   POST /api/tasks
 * @access  Private
 */
export const createTask = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      res.status(401).json({ success: false, message: 'Unauthorized.' });
      return;
    }

    const { title, description, dateTime, deadline, priority } = req.body;

    // Validate required fields
    if (!title || !description || !dateTime || !deadline) {
      res.status(400).json({
        success: false,
        message: 'Please provide all required fields: title, description, dateTime, and deadline.',
      });
      return;
    }

    // Validate valid dates
    const parsedDateTime = new Date(dateTime);
    const parsedDeadline = new Date(deadline);

    if (isNaN(parsedDateTime.getTime()) || isNaN(parsedDeadline.getTime())) {
      res.status(400).json({
        success: false,
        message: 'Invalid dateTime or deadline format. Please provide valid ISO date strings.',
      });
      return;
    }

    // Validate priority if provided
    let taskPriority: TaskPriority = 'medium';
    if (priority) {
      if (!['low', 'medium', 'high'].includes(priority)) {
        res.status(400).json({
          success: false,
          message: 'Priority must be either low, medium, or high.',
        });
        return;
      }
      taskPriority = priority as TaskPriority;
    }

    const newTask = await Task.create({
      userId: new mongoose.Types.ObjectId(userId),
      title: title.trim(),
      description: description.trim(),
      dateTime: parsedDateTime,
      deadline: parsedDeadline,
      priority: taskPriority,
      status: 'pending',
      completed: false,
    });

    const smartScore = calculateSmartScore(newTask);
    const isOverdue = !newTask.completed && new Date(newTask.deadline).getTime() < Date.now();

    res.status(201).json({
      success: true,
      message: 'Task created successfully',
      task: {
        ...newTask.toJSON(),
        smartScore,
        isOverdue,
      },
    });
  } catch (error: any) {
    console.error('[CreateTask Error]', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create task.',
      error: error.message,
    });
  }
};

/**
 * @desc    Get all tasks for authenticated user with filtering, searching, and sorting
 * @route   GET /api/tasks
 * @access  Private
 */
export const getTasks = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      res.status(401).json({ success: false, message: 'Unauthorized.' });
      return;
    }

    const { status, priority, sort, search } = req.query;

    // Base query scoped to the logged-in user
    const query: Record<string, any> = {
      userId: new mongoose.Types.ObjectId(userId),
    };

    // Filter by status (pending / completed)
    if (status && (status === 'pending' || status === 'completed')) {
      query.status = status;
    }

    // Filter by priority (low / medium / high)
    if (priority && ['low', 'medium', 'high'].includes(priority as string)) {
      query.priority = priority;
    }

    // Search by title or description
    if (search && typeof search === 'string' && search.trim().length > 0) {
      query.$or = [
        { title: { $regex: search.trim(), $options: 'i' } },
        { description: { $regex: search.trim(), $options: 'i' } },
      ];
    }

    // Fetch matching tasks from DB
    const rawTasks = await Task.find(query).lean();

    // Map tasks to include calculated metadata (smartScore, isOverdue)
    const now = Date.now();
    const tasksWithMeta = rawTasks.map((t) => {
      const taskObj = {
        ...t,
        id: t._id.toString(),
      };
      const isCompleted = taskObj.completed === true || taskObj.status === 'completed';
      const isOverdue = !isCompleted && new Date(taskObj.deadline).getTime() < now;
      const smartScore = calculateSmartScore(taskObj);

      return {
        ...taskObj,
        smartScore,
        isOverdue,
      };
    });

    // Apply sorting logic
    let sortedTasks = [...tasksWithMeta];

    if (sort === 'deadline') {
      sortedTasks.sort((a, b) => new Date(a.deadline).getTime() - new Date(b.deadline).getTime());
    } else if (sort === 'dateTime') {
      sortedTasks.sort((a, b) => new Date(a.dateTime).getTime() - new Date(b.dateTime).getTime());
    } else if (sort === 'priority') {
      const priorityOrder: Record<string, number> = { high: 3, medium: 2, low: 1 };
      sortedTasks.sort((a, b) => (priorityOrder[b.priority] || 0) - (priorityOrder[a.priority] || 0));
    } else {
      // Default: Smart Task Priority Algorithm
      sortedTasks = sortTasksBySmartScore(sortedTasks);
    }

    // Compute summary metrics for dashboard stats
    const totalCount = await Task.countDocuments({ userId: new mongoose.Types.ObjectId(userId) });
    const completedCount = await Task.countDocuments({
      userId: new mongoose.Types.ObjectId(userId),
      status: 'completed',
    });
    const pendingCount = totalCount - completedCount;

    res.status(200).json({
      success: true,
      count: sortedTasks.length,
      stats: {
        total: totalCount,
        completed: completedCount,
        pending: pendingCount,
      },
      tasks: sortedTasks,
    });
  } catch (error: any) {
    console.error('[GetTasks Error]', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve tasks.',
      error: error.message,
    });
  }
};

/**
 * @desc    Get single task by ID (User scoped)
 * @route   GET /api/tasks/:id
 * @access  Private
 */
export const getTaskById = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.id;
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      res.status(400).json({ success: false, message: 'Invalid task ID format.' });
      return;
    }

    const task = await Task.findOne({
      _id: new mongoose.Types.ObjectId(id),
      userId: new mongoose.Types.ObjectId(userId),
    });

    if (!task) {
      res.status(404).json({
        success: false,
        message: 'Task not found or you do not have permission to view it.',
      });
      return;
    }

    const smartScore = calculateSmartScore(task);
    const isOverdue = !task.completed && new Date(task.deadline).getTime() < Date.now();

    res.status(200).json({
      success: true,
      task: {
        ...task.toJSON(),
        smartScore,
        isOverdue,
      },
    });
  } catch (error: any) {
    console.error('[GetTaskById Error]', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve task.',
      error: error.message,
    });
  }
};

/**
 * @desc    Update task details (User scoped)
 * @route   PUT /api/tasks/:id
 * @access  Private
 */
export const updateTask = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.id;
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      res.status(400).json({ success: false, message: 'Invalid task ID format.' });
      return;
    }

    const task = await Task.findOne({
      _id: new mongoose.Types.ObjectId(id),
      userId: new mongoose.Types.ObjectId(userId),
    });

    if (!task) {
      res.status(404).json({
        success: false,
        message: 'Task not found or you do not have permission to update it.',
      });
      return;
    }

    const { title, description, dateTime, deadline, priority, status } = req.body;

    if (title !== undefined) task.title = title.trim();
    if (description !== undefined) task.description = description.trim();
    if (dateTime !== undefined) {
      const parsedDate = new Date(dateTime);
      if (isNaN(parsedDate.getTime())) {
        res.status(400).json({ success: false, message: 'Invalid dateTime format.' });
        return;
      }
      task.dateTime = parsedDate;
    }
    if (deadline !== undefined) {
      const parsedDeadline = new Date(deadline);
      if (isNaN(parsedDeadline.getTime())) {
        res.status(400).json({ success: false, message: 'Invalid deadline format.' });
        return;
      }
      task.deadline = parsedDeadline;
    }
    if (priority !== undefined) {
      if (!['low', 'medium', 'high'].includes(priority)) {
        res.status(400).json({ success: false, message: 'Priority must be low, medium, or high.' });
        return;
      }
      task.priority = priority as TaskPriority;
    }
    if (status !== undefined) {
      if (!['pending', 'completed'].includes(status)) {
        res.status(400).json({ success: false, message: 'Status must be pending or completed.' });
        return;
      }
      task.status = status as TaskStatus;
      task.completed = status === 'completed';
    }

    await task.save();

    const smartScore = calculateSmartScore(task);
    const isOverdue = !task.completed && new Date(task.deadline).getTime() < Date.now();

    res.status(200).json({
      success: true,
      message: 'Task updated successfully',
      task: {
        ...task.toJSON(),
        smartScore,
        isOverdue,
      },
    });
  } catch (error: any) {
    console.error('[UpdateTask Error]', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update task.',
      error: error.message,
    });
  }
};

/**
 * @desc    Update task completion status (User scoped)
 * @route   PATCH /api/tasks/:id/status
 * @access  Private
 */
export const updateTaskStatus = async (
  req: AuthenticatedRequest,
  res: Response
): Promise<void> => {
  try {
    const userId = req.user?.id;
    const { id } = req.params;
    const { status } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      res.status(400).json({ success: false, message: 'Invalid task ID format.' });
      return;
    }

    if (!status || !['pending', 'completed'].includes(status)) {
      res.status(400).json({
        success: false,
        message: 'Please provide a valid status: "pending" or "completed".',
      });
      return;
    }

    const task = await Task.findOne({
      _id: new mongoose.Types.ObjectId(id),
      userId: new mongoose.Types.ObjectId(userId),
    });

    if (!task) {
      res.status(404).json({
        success: false,
        message: 'Task not found or you do not have permission to modify it.',
      });
      return;
    }

    task.status = status as TaskStatus;
    task.completed = status === 'completed';
    await task.save();

    const smartScore = calculateSmartScore(task);
    const isOverdue = !task.completed && new Date(task.deadline).getTime() < Date.now();

    res.status(200).json({
      success: true,
      message: `Task marked as ${status}`,
      task: {
        ...task.toJSON(),
        smartScore,
        isOverdue,
      },
    });
  } catch (error: any) {
    console.error('[UpdateTaskStatus Error]', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update task status.',
      error: error.message,
    });
  }
};

/**
 * @desc    Delete a task (User scoped)
 * @route   DELETE /api/tasks/:id
 * @access  Private
 */
export const deleteTask = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.id;
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      res.status(400).json({ success: false, message: 'Invalid task ID format.' });
      return;
    }

    const task = await Task.findOneAndDelete({
      _id: new mongoose.Types.ObjectId(id),
      userId: new mongoose.Types.ObjectId(userId),
    });

    if (!task) {
      res.status(404).json({
        success: false,
        message: 'Task not found or you do not have permission to delete it.',
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: 'Task deleted successfully',
      deletedTaskId: id,
    });
  } catch (error: any) {
    console.error('[DeleteTask Error]', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete task.',
      error: error.message,
    });
  }
};
