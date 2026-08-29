import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import DateTimePicker, {
  DateTimePickerEvent,
} from '@react-native-community/datetimepicker';
import { RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../types/navigation';
import { useAppDispatch, useAppSelector } from '../../redux/store';
import { updateTask } from '../../redux/slices/taskSlice';
import { TaskPriority, TaskStatus } from '../../types/task';
import { CustomInput } from '../../components/CustomInput';
import { CustomButton } from '../../components/CustomButton';
import { ArrowLeftIcon } from '../../components/Icons';
import { Colors } from '../../constants/colors';
import { Typography } from '../../constants/typography';
import { formatDateTime } from '../../utils/dateUtils';

type EditTaskScreenProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'EditTask'>;
  route: RouteProp<RootStackParamList, 'EditTask'>;
};

type PickerTarget = 'dateTime' | 'deadline';
type PickerMode = 'date' | 'time';

export const EditTaskScreen: React.FC<EditTaskScreenProps> = ({
  navigation,
  route,
}) => {
  const { task } = route.params;
  const dispatch = useAppDispatch();
  const { loading } = useAppSelector((state) => state.tasks);

  // Form State initialized from existing task
  const [title, setTitle] = useState(task.title);
  const [description, setDescription] = useState(task.description);
  const [scheduledDate, setScheduledDate] = useState<Date>(
    new Date(task.dateTime)
  );
  const [deadlineDate, setDeadlineDate] = useState<Date>(
    new Date(task.deadline)
  );
  const [priority, setPriority] = useState<TaskPriority>(task.priority);
  const [status, setStatus] = useState<TaskStatus>(task.status);

  // Validation Errors
  const [titleError, setTitleError] = useState<string | null>(null);
  const [descError, setDescError] = useState<string | null>(null);

  // DateTimePicker State
  const [showPicker, setShowPicker] = useState(false);
  const [pickerTarget, setPickerTarget] = useState<PickerTarget>('dateTime');
  const [pickerMode, setPickerMode] = useState<PickerMode>('date');

  const openPicker = (target: PickerTarget, mode: PickerMode) => {
    setPickerTarget(target);
    setPickerMode(mode);
    setShowPicker(true);
  };

  const handleDateChange = (
    event: DateTimePickerEvent,
    selectedDate?: Date
  ) => {
    if (Platform.OS === 'android') {
      setShowPicker(false);
    }

    if (event.type === 'dismissed' || !selectedDate) {
      return;
    }

    if (pickerTarget === 'dateTime') {
      setScheduledDate(selectedDate);
    } else {
      setDeadlineDate(selectedDate);
    }
  };

  const validateForm = (): boolean => {
    let isValid = true;
    setTitleError(null);
    setDescError(null);

    if (!title.trim()) {
      setTitleError('Task title is required.');
      isValid = false;
    }

    if (!description.trim()) {
      setDescError('Task description is required.');
      isValid = false;
    }

    if (deadlineDate.getTime() <= scheduledDate.getTime()) {
      Alert.alert(
        'Invalid Dates',
        'The deadline must be later than the scheduled date & time.'
      );
      isValid = false;
    }

    return isValid;
  };

  const handleSave = async () => {
    if (!validateForm()) return;

    try {
      await dispatch(
        updateTask({
          id: task.id,
          payload: {
            title: title.trim(),
            description: description.trim(),
            dateTime: scheduledDate.toISOString(),
            deadline: deadlineDate.toISOString(),
            priority,
            status,
          },
        })
      ).unwrap();

      Alert.alert('Success', 'Task updated successfully!', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (error: any) {
      Alert.alert('Error', error || 'Failed to update task.');
    }
  };

  const priorityOptions: {
    id: TaskPriority;
    label: string;
    color: string;
    bg: string;
  }[] = [
    {
      id: 'low',
      label: 'Low',
      color: Colors.priorityLow,
      bg: Colors.priorityLowBg,
    },
    {
      id: 'medium',
      label: 'Medium',
      color: Colors.priorityMedium,
      bg: Colors.priorityMediumBg,
    },
    {
      id: 'high',
      label: 'High',
      color: Colors.priorityHigh,
      bg: Colors.priorityHighBg,
    },
  ];

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      {/* Top Header Bar with Back Button */}
      <View style={styles.topBar}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backButton}
          activeOpacity={0.7}
        >
          <ArrowLeftIcon size={20} color="#0F172A" />
        </TouchableOpacity>
        <Text style={styles.topBarTitle}>Edit Task</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >

        {/* Title Input */}
        <CustomInput
          label="Task Title *"
          placeholder="e.g., Complete Mobile Assignment"
          value={title}
          onChangeText={(text) => {
            setTitle(text);
            if (titleError) setTitleError(null);
          }}
          error={titleError}
        />

        {/* Description Input */}
        <CustomInput
          label="Description *"
          placeholder="Enter complete task description, requirements, notes..."
          value={description}
          onChangeText={(text) => {
            setDescription(text);
            if (descError) setDescError(null);
          }}
          error={descError}
          multiline
          numberOfLines={4}
        />

        {/* Status Selector */}
        <View style={styles.fieldGroup}>
          <Text style={styles.fieldLabel}>Task Status</Text>
          <View style={styles.statusToggleRow}>
            <TouchableOpacity
              style={[
                styles.statusToggleButton,
                status === 'pending' && styles.statusToggleButtonActive,
              ]}
              onPress={() => setStatus('pending')}
              activeOpacity={0.7}
            >
              <Text
                style={[
                  styles.statusToggleText,
                  status === 'pending' && styles.statusToggleTextActive,
                ]}
              >
                ⏳ Pending
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.statusToggleButton,
                status === 'completed' && styles.statusToggleButtonCompletedActive,
              ]}
              onPress={() => setStatus('completed')}
              activeOpacity={0.7}
            >
              <Text
                style={[
                  styles.statusToggleText,
                  status === 'completed' && styles.statusToggleTextCompletedActive,
                ]}
              >
                ✓ Completed
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Priority Selection */}
        <View style={styles.fieldGroup}>
          <Text style={styles.fieldLabel}>Priority Level</Text>
          <View style={styles.prioritySelectorRow}>
            {priorityOptions.map((opt) => {
              const isSelected = priority === opt.id;
              return (
                <TouchableOpacity
                  key={opt.id}
                  activeOpacity={0.7}
                  onPress={() => setPriority(opt.id)}
                  style={[
                    styles.priorityOptionButton,
                    isSelected && {
                      backgroundColor: opt.bg,
                      borderColor: opt.color,
                    },
                  ]}
                >
                  <View
                    style={[
                      styles.priorityDot,
                      { backgroundColor: opt.color },
                    ]}
                  />
                  <Text
                    style={[
                      styles.priorityOptionText,
                      isSelected && {
                        color: opt.color,
                        fontWeight: '700',
                      },
                    ]}
                  >
                    {opt.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Date & Time Picker */}
        <View style={styles.fieldGroup}>
          <Text style={styles.fieldLabel}>Scheduled Date & Time *</Text>
          <View style={styles.pickerButtonsRow}>
            <TouchableOpacity
              style={styles.pickerButton}
              onPress={() => openPicker('dateTime', 'date')}
              activeOpacity={0.7}
            >
              <Text style={styles.pickerButtonIcon}>📅</Text>
              <Text style={styles.pickerButtonText}>
                {formatDateTime(scheduledDate)}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.pickerSmallButton}
              onPress={() => openPicker('dateTime', 'time')}
              activeOpacity={0.7}
            >
              <Text style={styles.pickerButtonIcon}>🕒 Time</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Deadline Picker */}
        <View style={styles.fieldGroup}>
          <Text style={styles.fieldLabel}>Deadline (Due Date) *</Text>
          <View style={styles.pickerButtonsRow}>
            <TouchableOpacity
              style={styles.pickerButton}
              onPress={() => openPicker('deadline', 'date')}
              activeOpacity={0.7}
            >
              <Text style={styles.pickerButtonIcon}>⏰</Text>
              <Text style={[styles.pickerButtonText, { color: Colors.primary }]}>
                {formatDateTime(deadlineDate)}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.pickerSmallButton}
              onPress={() => openPicker('deadline', 'time')}
              activeOpacity={0.7}
            >
              <Text style={styles.pickerButtonIcon}>🕒 Time</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* DateTimePicker Modal */}
        {showPicker && (
          <DateTimePicker
            value={pickerTarget === 'dateTime' ? scheduledDate : deadlineDate}
            mode={pickerMode}
            is24Hour={false}
            display={Platform.OS === 'ios' ? 'spinner' : 'default'}
            onChange={handleDateChange}
          />
        )}

        {/* Action Buttons */}
        <View style={styles.actionButtonsContainer}>
          <CustomButton
            title="Save Changes"
            onPress={handleSave}
            loading={loading}
            size="large"
          />
          <CustomButton
            title="Cancel"
            variant="ghost"
            onPress={() => navigation.goBack()}
            style={styles.cancelButton}
          />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 12,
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
  topBarTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#0F172A',
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  fieldGroup: {
    marginBottom: 20,
  },
  fieldLabel: {
    ...Typography.bodySmall,
    fontWeight: '600',
    color: Colors.textPrimary,
    marginBottom: 8,
  },
  statusToggleRow: {
    flexDirection: 'row',
    gap: 10,
  },
  statusToggleButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: Colors.card,
    borderWidth: 1.5,
    borderColor: Colors.border,
    alignItems: 'center',
  },
  statusToggleButtonActive: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primaryLight,
  },
  statusToggleButtonCompletedActive: {
    borderColor: Colors.statusCompleted,
    backgroundColor: Colors.statusCompletedBg,
  },
  statusToggleText: {
    ...Typography.bodySmall,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  statusToggleTextActive: {
    color: Colors.primary,
    fontWeight: '700',
  },
  statusToggleTextCompletedActive: {
    color: Colors.statusCompleted,
    fontWeight: '700',
  },
  prioritySelectorRow: {
    flexDirection: 'row',
    gap: 10,
  },
  priorityOptionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.card,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: Colors.border,
    paddingVertical: 12,
    paddingHorizontal: 8,
  },
  priorityDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 6,
  },
  priorityOptionText: {
    ...Typography.bodySmall,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  pickerButtonsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  pickerButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.card,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: Colors.border,
    paddingHorizontal: 14,
    paddingVertical: 14,
  },
  pickerSmallButton: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.card,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: Colors.border,
    paddingHorizontal: 14,
  },
  pickerButtonIcon: {
    fontSize: 16,
    marginRight: 8,
  },
  pickerButtonText: {
    ...Typography.body,
    fontWeight: '500',
    color: Colors.textPrimary,
  },
  actionButtonsContainer: {
    marginTop: 16,
  },
  cancelButton: {
    marginTop: 8,
  },
});
