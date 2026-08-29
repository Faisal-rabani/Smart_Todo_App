import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ViewStyle,
} from 'react-native';
import { Task } from '../types/task';
import { formatDateOnly } from '../utils/dateUtils';

interface FeaturedPriorityCardProps {
  task: Task;
  theme?: 'yellow' | 'green' | 'purple';
  onPress: (task: Task) => void;
  style?: ViewStyle;
}

export const FeaturedPriorityCard: React.FC<FeaturedPriorityCardProps> = ({
  task,
  theme = 'yellow',
  onPress,
  style,
}) => {
  const isCompleted = task.status === 'completed' || task.completed;

  const getThemeStyles = () => {
    switch (theme) {
      case 'green':
        return {
          bg: '#059669',
          badgeBg: 'rgba(255, 255, 255, 0.2)',
          badgeText: '#FFFFFF',
          titleColor: '#FFFFFF',
          dateColor: 'rgba(255, 255, 255, 0.85)',
          arrowBg: 'rgba(255, 255, 255, 0.18)',
          pillFill: '#34D399',
        };
      case 'purple':
        return {
          bg: '#6366F1',
          badgeBg: 'rgba(255, 255, 255, 0.2)',
          badgeText: '#FFFFFF',
          titleColor: '#FFFFFF',
          dateColor: 'rgba(255, 255, 255, 0.85)',
          arrowBg: 'rgba(255, 255, 255, 0.18)',
          pillFill: '#A5B4FC',
        };
      case 'yellow':
      default:
        return {
          bg: '#F59E0B',
          badgeBg: 'rgba(0, 0, 0, 0.08)',
          badgeText: '#78350F',
          titleColor: '#FFFFFF',
          dateColor: 'rgba(255, 255, 255, 0.9)',
          arrowBg: 'rgba(255, 255, 255, 0.25)',
          pillFill: '#FEF3C7',
        };
    }
  };

  const currentTheme = getThemeStyles();

  return (
    <TouchableOpacity
      activeOpacity={0.88}
      onPress={() => onPress(task)}
      style={[
        styles.card,
        { backgroundColor: currentTheme.bg },
        isCompleted && styles.completedCard,
        style,
      ]}
    >
      {/* Top Header: Badge + Arrow */}
      <View style={styles.topRow}>
        <View
          style={[
            styles.priorityBadge,
            { backgroundColor: currentTheme.badgeBg },
          ]}
        >
          <Text
            style={[
              styles.priorityText,
              { color: currentTheme.badgeText },
            ]}
          >
            {task.priority.toUpperCase()}
          </Text>
        </View>

        <View
          style={[styles.arrowButton, { backgroundColor: currentTheme.arrowBg }]}
        >
          <Text style={styles.arrowIcon}>↗</Text>
        </View>
      </View>

      {/* Title & Description */}
      <View style={styles.contentContainer}>
        <Text style={[styles.title, { color: currentTheme.titleColor }]} numberOfLines={2}>
          {task.title}
        </Text>
        <Text style={[styles.dateRange, { color: currentTheme.dateColor }]}>
          {formatDateOnly(task.dateTime)} - {formatDateOnly(task.deadline)}
        </Text>
      </View>

      {/* Bottom Row: Score & Progress Indicator */}
      <View style={styles.bottomRow}>
        <View style={styles.scoreContainer}>
          <Text style={styles.scoreIcon}>⚡</Text>
          <Text style={styles.scoreText}>
            Score {task.smartScore || 30}
          </Text>
        </View>

        <View style={styles.statusPill}>
          <View
            style={[
              styles.statusFill,
              { backgroundColor: currentTheme.pillFill },
              isCompleted && { width: '100%' },
            ]}
          />
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    width: 210,
    height: 220,
    borderRadius: 28,
    padding: 18,
    marginRight: 14,
    justifyContent: 'space-between',
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 4,
  },
  completedCard: {
    opacity: 0.75,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  priorityBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
  },
  priorityText: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  arrowButton: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  arrowIcon: {
    fontSize: 16,
    color: '#FFFFFF',
    fontWeight: '700',
  },
  contentContainer: {
    marginVertical: 8,
  },
  title: {
    fontSize: 20,
    fontWeight: '800',
    letterSpacing: -0.4,
    lineHeight: 26,
    marginBottom: 6,
  },
  dateRange: {
    fontSize: 12,
    fontWeight: '600',
  },
  bottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  scoreContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.12)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 10,
  },
  scoreIcon: {
    fontSize: 12,
    marginRight: 4,
  },
  scoreText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  statusPill: {
    width: 44,
    height: 10,
    borderRadius: 5,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    overflow: 'hidden',
  },
  statusFill: {
    height: '100%',
    width: '60%',
    borderRadius: 5,
  },
});
