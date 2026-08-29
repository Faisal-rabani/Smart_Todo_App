/**
 * Format ISO date string into readable Date and Time (e.g. "Aug 29, 2026 at 10:00 AM")
 */
export const formatDateTime = (dateString: string | Date): string => {
  if (!dateString) return '';
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return '';

  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
};

/**
 * Format ISO date string into short Date (e.g. "Aug 29, 2026")
 */
export const formatDateOnly = (dateString: string | Date): string => {
  if (!dateString) return '';
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return '';

  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
};

/**
 * Format ISO date string into Time only (e.g. "10:00 AM")
 */
export const formatTimeOnly = (dateString: string | Date): string => {
  if (!dateString) return '';
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return '';

  return date.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
};

/**
 * Check if a given deadline has passed
 */
export const isDeadlinePassed = (deadlineString: string | Date): boolean => {
  if (!deadlineString) return false;
  const deadline = new Date(deadlineString).getTime();
  return deadline < Date.now();
};

/**
 * Get human friendly relative remaining time or overdue label
 */
export const getRelativeDeadlineString = (deadlineString: string | Date): string => {
  if (!deadlineString) return '';
  const now = Date.now();
  const deadline = new Date(deadlineString).getTime();
  const diffMs = deadline - now;

  if (diffMs < 0) {
    const overdueHours = Math.floor(Math.abs(diffMs) / (1000 * 60 * 60));
    if (overdueHours < 24) {
      return `Overdue by ${overdueHours === 0 ? '<1' : overdueHours} hr${overdueHours === 1 ? '' : 's'}`;
    }
    const overdueDays = Math.floor(overdueHours / 24);
    return `Overdue by ${overdueDays} day${overdueDays === 1 ? '' : 's'}`;
  }

  const hoursLeft = Math.floor(diffMs / (1000 * 60 * 60));
  if (hoursLeft < 1) {
    const minutesLeft = Math.floor(diffMs / (1000 * 60));
    return `Due in ${minutesLeft} min${minutesLeft === 1 ? '' : 's'}`;
  }
  if (hoursLeft < 24) {
    return `Due in ${hoursLeft} hr${hoursLeft === 1 ? '' : 's'}`;
  }
  const daysLeft = Math.floor(hoursLeft / 24);
  return `Due in ${daysLeft} day${daysLeft === 1 ? '' : 's'}`;
};
