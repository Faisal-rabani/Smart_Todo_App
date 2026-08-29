import { ITask } from '../models/Task';

/**
 * Calculates smart score for a task based on Priority and Deadline urgency.
 *
 * PRIORITY:
 * - High: 30
 * - Medium: 20
 * - Low: 10
 *
 * DEADLINE (relative to now):
 * - Overdue: 50
 * - Less than 24 hours: 30
 * - Less than 3 days: 20
 * - Less than 7 days: 10
 * - 7 days or more: 0
 */
export const calculateSmartScore = (task: {
  priority: 'low' | 'medium' | 'high';
  deadline: Date | string;
  completed?: boolean;
  status?: string;
}): number => {
  let score = 0;

  // Priority Score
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

  // Deadline Urgency Score
  const now = new Date().getTime();
  const deadlineTime = new Date(task.deadline).getTime();
  const diffMs = deadlineTime - now;
  const diffHours = diffMs / (1000 * 60 * 60);

  if (diffMs < 0) {
    // Overdue
    score += 50;
  } else if (diffHours < 24) {
    // Less than 24 hours
    score += 30;
  } else if (diffHours < 24 * 3) {
    // Less than 3 days
    score += 20;
  } else if (diffHours < 24 * 7) {
    // Less than 7 days
    score += 10;
  } else {
    score += 0;
  }

  return score;
};

/**
 * Sorts tasks using the Smart Priority Algorithm:
 * 1. Pending tasks always come before completed tasks.
 * 2. Within pending tasks, higher smart score comes first (DESC).
 * 3. Ties broken by earliest deadline (ASC).
 * 4. Completed tasks sorted by most recently updated/created.
 */
export const sortTasksBySmartScore = <T extends {
  priority: 'low' | 'medium' | 'high';
  deadline: Date | string;
  completed?: boolean;
  status?: string;
  createdAt?: Date | string;
}>(
  tasks: T[]
): (T & { smartScore: number; isOverdue: boolean })[] => {
  const now = new Date().getTime();

  const scoredTasks = tasks.map((task) => {
    const isCompleted = task.completed === true || task.status === 'completed';
    const isOverdue = !isCompleted && new Date(task.deadline).getTime() < now;
    const smartScore = calculateSmartScore(task);
    return {
      ...task,
      smartScore,
      isOverdue,
    };
  });

  return scoredTasks.sort((a, b) => {
    const aCompleted = a.completed === true || a.status === 'completed';
    const bCompleted = b.completed === true || b.status === 'completed';

    // Completed tasks appear after pending tasks
    if (!aCompleted && bCompleted) return -1;
    if (aCompleted && !bCompleted) return 1;

    // Both are pending -> sort by smartScore DESC
    if (!aCompleted && !bCompleted) {
      if (b.smartScore !== a.smartScore) {
        return b.smartScore - a.smartScore;
      }
      // Tie breaker: earliest deadline first
      return new Date(a.deadline).getTime() - new Date(b.deadline).getTime();
    }

    // Both are completed -> sort by deadline/date desc
    return new Date(b.deadline).getTime() - new Date(a.deadline).getTime();
  });
};
