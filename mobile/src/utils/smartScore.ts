import { Task, TaskPriority } from '../types/task';

/**
 * Calculates Smart Score based on Priority and Deadline Urgency:
 *
 * PRIORITY:
 * - High: 30
 * - Medium: 20
 * - Low: 10
 *
 * DEADLINE:
 * - Overdue: 50
 * - Less than 24 hours: 30
 * - Less than 3 days: 20
 * - Less than 7 days: 10
 * - 7 days or more: 0
 */
export const calculateClientSmartScore = (task: {
  priority: TaskPriority;
  deadline: string;
}): number => {
  let score = 0;

  // Priority component
  switch (task.priority) {
    case 'high':
      score += 30;
      break;
    case 'medium':
      score += 20;
      break;
    case 'low':
      score += 10;
      break;
    default:
      score += 10;
  }

  // Deadline urgency component
  const now = Date.now();
  const deadlineTime = new Date(task.deadline).getTime();
  const diffMs = deadlineTime - now;
  const diffHours = diffMs / (1000 * 60 * 60);

  if (diffMs < 0) {
    score += 50; // Overdue
  } else if (diffHours < 24) {
    score += 30; // Less than 24 hours
  } else if (diffHours < 24 * 3) {
    score += 20; // Less than 3 days
  } else if (diffHours < 24 * 7) {
    score += 10; // Less than 7 days
  }

  return score;
};

/**
 * Sorts tasks according to the Smart Task Priority Algorithm:
 * - Pending tasks appear before Completed tasks.
 * - Pending tasks sorted by Smart Score DESC.
 * - Completed tasks appear at the bottom.
 */
export const sortTasksSmartly = (tasks: Task[]): Task[] => {
  const now = Date.now();

  const enrichedTasks = tasks.map((task) => {
    const isCompleted = task.status === 'completed' || task.completed === true;
    const isOverdue = !isCompleted && new Date(task.deadline).getTime() < now;
    const smartScore = calculateClientSmartScore(task);
    return {
      ...task,
      isOverdue,
      smartScore,
    };
  });

  return enrichedTasks.sort((a, b) => {
    const aCompleted = a.status === 'completed' || a.completed === true;
    const bCompleted = b.status === 'completed' || b.completed === true;

    // Completed tasks appear after pending tasks
    if (!aCompleted && bCompleted) return -1;
    if (aCompleted && !bCompleted) return 1;

    // Both are pending -> highest smart score first
    if (!aCompleted && !bCompleted) {
      const scoreDiff = (b.smartScore || 0) - (a.smartScore || 0);
      if (scoreDiff !== 0) return scoreDiff;

      // Tie breaker: earliest deadline first
      return new Date(a.deadline).getTime() - new Date(b.deadline).getTime();
    }

    // Both are completed -> sort by most recent deadline
    return new Date(b.deadline).getTime() - new Date(a.deadline).getTime();
  });
};
