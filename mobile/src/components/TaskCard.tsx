import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ViewStyle,
} from 'react-native';
import { Colors } from '../constants/colors';
import { Typography } from '../constants/typography';
import { Task } from '../types/task';
import { PriorityBadge } from './PriorityBadge';
import {
  formatDateTime,
  getRelativeDeadlineString,
  isDeadlinePassed,
} from '../utils/dateUtils';

interface TaskCardProps {
  task: Task;
  onPress: (task: Task) => void;
  onToggleStatus: (task: Task) => void;
  style?: ViewStyle;
}

export const TaskCard: React.FC<TaskCardProps> = ({
  task,
  onPress,
  onToggleStatus,
  style,
}) => {
  const isCompleted = task.status === 'completed' || task.completed === true;
  const isOverdue = !isCompleted && isDeadlinePassed(task.deadline);
  const relativeDeadline = getRelativeDeadlineString(task.deadline);

  return (
    <TouchableOpacity
      activeOpacity={0.7}
      onPress={() => onPress(task)}
      style={[
        styles.card,
        isCompleted && styles.cardCompleted,
        isOverdue && styles.cardOverdue,
        style,
      ]}
    >
      {/* Top Header: Priority Badge + Overdue Tag + Checkbox */}
      <View style={styles.headerRow}>
        <View style={styles.badgesContainer}>
          <PriorityBadge priority={task.priority} size="small" />
          {isOverdue && (
            <View style={styles.overdueBadge}>
              <Text style={styles.overdueText}>⚠️ OVERDUE</Text>
            </View>
          )}
          {task.smartScore !== undefined && !isCompleted && (
            <View style={styles.scoreBadge}>
              <Text style={styles.scoreText}>Score: {task.smartScore}</Text>
            </View>
          )}
        </View>

        {/* Checkbox Button */}
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={() => onToggleStatus(task)}
          style={[
            styles.checkbox,
            isCompleted ? styles.checkboxCompleted : styles.checkboxPending,
          ]}
        >
          {isCompleted ? (
            <Text style={styles.checkmarkIcon}>✓</Text>
          ) : (
            <View style={styles.emptyCheckCircle} />
          )}
        </TouchableOpacity>
      </View>

      {/* Task Content */}
      <View style={styles.bodyContainer}>
        <Text
          style={[styles.title, isCompleted && styles.titleCompleted]}
          numberOfLines={2}
        >
          {task.title}
        </Text>
        {task.description ? (
          <Text
            style={[styles.description, isCompleted && styles.descriptionCompleted]}
            numberOfLines={2}
          >
            {task.description}
          </Text>
        ) : null}
      </View>

      {/* Footer Info: Scheduled Date & Deadline */}
      <View style={styles.footerContainer}>
        <View style={styles.dateItem}>
          <Text style={styles.dateIcon}>📅</Text>
          <Text style={styles.dateLabel}>
            {formatDateTime(task.dateTime)}
          </Text>
        </View>

        <View style={styles.deadlineItem}>
          <Text style={styles.dateIcon}>⏰</Text>
          <Text
            style={[
              styles.deadlineLabel,
              isOverdue && styles.deadlineLabelOverdue,
              isCompleted && styles.deadlineLabelCompleted,
            ]}
          >
            {relativeDeadline}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.card,
    borderRadius: 16,
    padding: 16,
    marginHorizontal: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: Colors.border,
    shadowColor: Colors.shadowColor,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  cardCompleted: {
    backgroundColor: '#F8FAFC',
    borderColor: '#E2E8F0',
    opacity: 0.85,
  },
  cardOverdue: {
    borderColor: Colors.priorityHighBorder,
    backgroundColor: '#FFFBFB',
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  badgesContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexWrap: 'wrap',
  },
  overdueBadge: {
    backgroundColor: Colors.statusOverdueBg,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.statusOverdue,
  },
  overdueText: {
    ...Typography.badge,
    color: Colors.statusOverdue,
    fontSize: 9,
  },
  scoreBadge: {
    backgroundColor: Colors.surface,
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 10,
  },
  scoreText: {
    ...Typography.caption,
    fontSize: 10,
    color: Colors.textSecondary,
    fontWeight: '600',
  },
  checkbox: {
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxPending: {
    borderWidth: 2,
    borderColor: Colors.border,
    backgroundColor: '#FFFFFF',
  },
  checkboxCompleted: {
    backgroundColor: Colors.statusCompleted,
  },
  checkmarkIcon: {
    color: Colors.textInverse,
    fontSize: 14,
    fontWeight: '700',
  },
  emptyCheckCircle: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  bodyContainer: {
    marginBottom: 12,
  },
  title: {
    ...Typography.h3,
    fontSize: 16,
    color: Colors.textPrimary,
    marginBottom: 4,
  },
  titleCompleted: {
    textDecorationLine: 'line-through',
    color: Colors.textMuted,
  },
  description: {
    ...Typography.bodySmall,
    color: Colors.textSecondary,
    lineHeight: 18,
  },
  descriptionCompleted: {
    color: Colors.textMuted,
  },
  footerContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: Colors.surface,
    flexWrap: 'wrap',
    gap: 6,
  },
  dateItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  deadlineItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dateIcon: {
    fontSize: 12,
    marginRight: 4,
  },
  dateLabel: {
    ...Typography.caption,
    color: Colors.textSecondary,
    fontSize: 11,
  },
  deadlineLabel: {
    ...Typography.caption,
    fontWeight: '600',
    color: Colors.primary,
    fontSize: 11,
  },
  deadlineLabelOverdue: {
    color: Colors.error,
    fontWeight: '700',
  },
  deadlineLabelCompleted: {
    color: Colors.textMuted,
  },
});
