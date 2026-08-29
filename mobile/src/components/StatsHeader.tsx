import React from 'react';
import { View, Text, StyleSheet, ViewStyle } from 'react-native';
import { Colors } from '../constants/colors';
import { Typography } from '../constants/typography';
import { TaskStats } from '../types/task';

interface StatsHeaderProps {
  userEmail?: string;
  stats: TaskStats;
  style?: ViewStyle;
}

export const StatsHeader: React.FC<StatsHeaderProps> = ({
  userEmail,
  stats,
  style,
}) => {
  const username = userEmail ? userEmail.split('@')[0] : 'User';
  const displayName = username.charAt(0).toUpperCase() + username.slice(1);

  const completionRate =
    stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0;

  return (
    <View style={[styles.container, style]}>
      {/* Header Greeting */}
      <View style={styles.topRow}>
        <View>
          <Text style={styles.greetingSubtitle}>Welcome back,</Text>
          <Text style={styles.greetingTitle}>{displayName} 👋</Text>
        </View>
        <View style={styles.progressCircle}>
          <Text style={styles.progressPercent}>{completionRate}%</Text>
          <Text style={styles.progressLabel}>Done</Text>
        </View>
      </View>

      {/* Progress Bar */}
      <View style={styles.progressBarBackground}>
        <View
          style={[
            styles.progressBarFill,
            { width: `${Math.min(100, Math.max(0, completionRate))}%` },
          ]}
        />
      </View>

      {/* Stats Counter Cards */}
      <View style={styles.statsRow}>
        <View style={[styles.statBox, styles.totalBox]}>
          <Text style={styles.statNumber}>{stats.total}</Text>
          <Text style={styles.statLabel}>Total Tasks</Text>
        </View>

        <View style={[styles.statBox, styles.pendingBox]}>
          <Text style={[styles.statNumber, { color: Colors.primary }]}>
            {stats.pending}
          </Text>
          <Text style={styles.statLabel}>Pending</Text>
        </View>

        <View style={[styles.statBox, styles.completedBox]}>
          <Text style={[styles.statNumber, { color: Colors.statusCompleted }]}>
            {stats.completed}
          </Text>
          <Text style={styles.statLabel}>Completed</Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.card,
    borderRadius: 20,
    padding: 18,
    marginHorizontal: 16,
    marginTop: 8,
    marginBottom: 12,
    shadowColor: Colors.shadowColor,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 10,
    elevation: 3,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  greetingSubtitle: {
    ...Typography.bodySmall,
    color: Colors.textSecondary,
    fontWeight: '500',
  },
  greetingTitle: {
    ...Typography.h2,
    color: Colors.textPrimary,
    marginTop: 2,
  },
  progressCircle: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.primaryLight,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 14,
  },
  progressPercent: {
    ...Typography.h3,
    color: Colors.primary,
    fontSize: 16,
  },
  progressLabel: {
    ...Typography.caption,
    color: Colors.primaryDark,
    fontSize: 10,
  },
  progressBarBackground: {
    height: 8,
    backgroundColor: Colors.surface,
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 16,
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: Colors.primary,
    borderRadius: 4,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },
  statBox: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: Colors.surface,
  },
  totalBox: {},
  pendingBox: {
    backgroundColor: Colors.primaryLight,
  },
  completedBox: {
    backgroundColor: Colors.statusCompletedBg,
  },
  statNumber: {
    ...Typography.h3,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  statLabel: {
    ...Typography.caption,
    color: Colors.textSecondary,
    marginTop: 2,
  },
});
