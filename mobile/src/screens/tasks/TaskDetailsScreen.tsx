import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Alert,
  StatusBar,
  SafeAreaView,
  TouchableOpacity,
} from 'react-native';
import { RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../types/navigation';
import { useAppDispatch, useAppSelector } from '../../redux/store';
import {
  deleteTask,
  toggleTaskStatus,
  optimisticDeleteTask,
  optimisticToggleTask,
} from '../../redux/slices/taskSlice';
import { PriorityBadge } from '../../components/PriorityBadge';
import { CustomButton } from '../../components/CustomButton';
import {
  ArrowLeftIcon,
  CheckIcon,
  TrashIcon,
  EditIcon,
  ClockIcon,
} from '../../components/Icons';
import { Colors } from '../../constants/colors';
import { Typography } from '../../constants/typography';
import {
  formatDateTime,
  getRelativeDeadlineString,
  isDeadlinePassed,
} from '../../utils/dateUtils';
import { calculateClientSmartScore } from '../../utils/smartScore';

type TaskDetailsScreenProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'TaskDetails'>;
  route: RouteProp<RootStackParamList, 'TaskDetails'>;
};

export const TaskDetailsScreen: React.FC<TaskDetailsScreenProps> = ({
  navigation,
  route,
}) => {
  const { taskId } = route.params;
  const dispatch = useAppDispatch();
  const { tasks } = useAppSelector((state) => state.tasks);

  const task = tasks.find((t) => t.id === taskId);

  if (!task) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.topBar}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={styles.backButton}
            activeOpacity={0.7}
          >
            <ArrowLeftIcon size={20} color="#0F172A" />
          </TouchableOpacity>
          <Text style={styles.topBarTitle}>Task Details</Text>
          <View style={{ width: 40 }} />
        </View>
        <View style={styles.notFoundContainer}>
          <Text style={styles.notFoundText}>Task has been deleted or not found.</Text>
          <CustomButton
            title="Return to Home"
            onPress={() => navigation.goBack()}
            style={{ marginTop: 20 }}
          />
        </View>
      </SafeAreaView>
    );
  }

  const isCompleted = task.status === 'completed' || task.completed;
  const isOverdue = !isCompleted && isDeadlinePassed(task.deadline);
  const relativeDeadline = getRelativeDeadlineString(task.deadline);
  const smartScore = calculateClientSmartScore(task);

  const handleToggleStatus = () => {
    const nextStatus = isCompleted ? 'pending' : 'completed';
    // 1. Instant optimistic update
    dispatch(optimisticToggleTask({ id: task.id, status: nextStatus }));
    // 2. Background sync
    dispatch(toggleTaskStatus({ id: task.id, status: nextStatus }));
  };

  const handleDelete = () => {
    Alert.alert(
      'Delete Task',
      `Are you sure you want to delete "${task.title}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            // 1. Instant optimistic deletion (0ms)
            dispatch(optimisticDeleteTask(task.id));
            // 2. Background sync
            dispatch(deleteTask(task.id));
            // 3. Immediately go back
            navigation.goBack();
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />

      {/* Top Bar with Clear Back Button */}
      <View style={styles.topBar}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backButton}
          activeOpacity={0.7}
        >
          <ArrowLeftIcon size={20} color="#0F172A" />
        </TouchableOpacity>
        <Text style={styles.topBarTitle}>Task Details</Text>
        <TouchableOpacity
          onPress={handleDelete}
          style={styles.deleteIconButton}
          activeOpacity={0.7}
        >
          <TrashIcon size={20} color="#EF4444" />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Badges Row */}
        <View style={styles.badgesRow}>
          <PriorityBadge priority={task.priority} size="medium" />
          <View
            style={[
              styles.statusPill,
              isCompleted
                ? styles.statusPillCompleted
                : styles.statusPillPending,
            ]}
          >
            <Text
              style={[
                styles.statusPillText,
                isCompleted
                  ? styles.statusPillTextCompleted
                  : styles.statusPillTextPending,
              ]}
            >
              {isCompleted ? '✓ COMPLETED' : '⏳ PENDING'}
            </Text>
          </View>
          {isOverdue && (
            <View style={styles.overduePill}>
              <Text style={styles.overduePillText}>⚠️ OVERDUE</Text>
            </View>
          )}
        </View>

        {/* Task Title */}
        <Text style={[styles.title, isCompleted && styles.titleCompleted]}>
          {task.title}
        </Text>

        {/* Smart Score Card */}
        <View style={styles.scoreCard}>
          <View style={styles.scoreCardHeader}>
            <Text style={styles.scoreCardTitle}>⚡ Smart Priority Score</Text>
            <Text style={styles.scoreValue}>{smartScore} pts</Text>
          </View>
          <Text style={styles.scoreCardDescription}>
            Calculated from {task.priority.toUpperCase()} priority + deadline urgency ({relativeDeadline}).
          </Text>
        </View>

        {/* Description Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>DESCRIPTION & DETAILS</Text>
          <View style={styles.descriptionCard}>
            <Text style={styles.descriptionText}>
              {task.description || 'No description provided.'}
            </Text>
          </View>
        </View>

        {/* Timeline Schedule Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>TIMELINE & SCHEDULE</Text>

          <View style={styles.timelineCard}>
            <View style={styles.timelineItem}>
              <ClockIcon size={20} color="#2563EB" />
              <View style={styles.timelineTextContainer}>
                <Text style={styles.timelineLabel}>Scheduled Date & Time</Text>
                <Text style={styles.timelineValue}>
                  {formatDateTime(task.dateTime)}
                </Text>
              </View>
            </View>

            <View style={styles.timelineDivider} />

            <View style={styles.timelineItem}>
              <ClockIcon size={20} color={isOverdue ? '#EF4444' : '#F59E0B'} />
              <View style={styles.timelineTextContainer}>
                <Text style={styles.timelineLabel}>Deadline (Due Date)</Text>
                <Text
                  style={[
                    styles.timelineValue,
                    isOverdue && styles.timelineValueOverdue,
                  ]}
                >
                  {formatDateTime(task.deadline)} ({relativeDeadline})
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* Action Buttons */}
        <View style={styles.actionsSection}>
          <CustomButton
            title={isCompleted ? 'Mark as Pending' : '✓ Mark as Completed'}
            variant={isCompleted ? 'secondary' : 'primary'}
            onPress={handleToggleStatus}
            size="large"
            style={styles.actionButton}
          />

          <CustomButton
            title="Edit Task Details"
            variant="outline"
            onPress={() => navigation.navigate('EditTask', { task })}
            size="medium"
            style={styles.actionButton}
          />

          <CustomButton
            title="Delete Task"
            variant="danger"
            onPress={handleDelete}
            size="medium"
            style={styles.actionButton}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F8FAFC',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  deleteIconButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FEF2F2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  topBarTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#0F172A',
  },
  scrollContent: {
    padding: 22,
    paddingBottom: 40,
  },
  notFoundContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  notFoundText: {
    ...Typography.body,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
  badgesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 16,
    flexWrap: 'wrap',
  },
  statusPill: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 20,
    borderWidth: 1,
  },
  statusPillPending: {
    backgroundColor: Colors.brandBlueLight,
    borderColor: '#BFDBFE',
  },
  statusPillCompleted: {
    backgroundColor: Colors.statusCompletedBg,
    borderColor: Colors.priorityLowBorder,
  },
  statusPillText: {
    ...Typography.badge,
    fontSize: 11,
  },
  statusPillTextPending: {
    color: Colors.brandBlue,
  },
  statusPillTextCompleted: {
    color: Colors.statusCompleted,
  },
  overduePill: {
    backgroundColor: Colors.statusOverdueBg,
    borderColor: Colors.priorityHighBorder,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
  },
  overduePillText: {
    ...Typography.badge,
    color: Colors.error,
    fontSize: 10,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    color: Colors.textPrimary,
    marginBottom: 16,
    letterSpacing: -0.4,
  },
  titleCompleted: {
    textDecorationLine: 'line-through',
    color: Colors.textMuted,
  },
  scoreCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginBottom: 24,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 1,
  },
  scoreCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  scoreCardTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.brandBlue,
  },
  scoreValue: {
    fontSize: 18,
    fontWeight: '800',
    color: Colors.brandBlue,
  },
  scoreCardDescription: {
    ...Typography.caption,
    color: Colors.textSecondary,
    lineHeight: 18,
  },
  section: {
    marginBottom: 22,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.textSecondary,
    letterSpacing: 0.8,
    marginBottom: 8,
  },
  descriptionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  descriptionText: {
    ...Typography.body,
    color: Colors.textPrimary,
    lineHeight: 22,
  },
  timelineCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  timelineItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  timelineTextContainer: {
    flex: 1,
  },
  timelineLabel: {
    ...Typography.caption,
    color: Colors.textSecondary,
    marginBottom: 2,
  },
  timelineValue: {
    ...Typography.body,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  timelineValueOverdue: {
    color: Colors.error,
    fontWeight: '700',
  },
  timelineDivider: {
    height: 1,
    backgroundColor: '#F1F5F9',
    marginVertical: 12,
  },
  actionsSection: {
    gap: 12,
    marginTop: 8,
  },
  actionButton: {
    width: '100%',
    borderRadius: 14,
  },
});
