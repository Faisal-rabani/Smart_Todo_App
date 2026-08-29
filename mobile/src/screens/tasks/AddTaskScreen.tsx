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
  SafeAreaView,
} from 'react-native';
import DateTimePicker, {
  DateTimePickerEvent,
} from '@react-native-community/datetimepicker';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../types/navigation';
import { useAppDispatch } from '../../redux/store';
import { createTask, optimisticCreateTask } from '../../redux/slices/taskSlice';
import { TaskPriority } from '../../types/task';
import { CustomInput } from '../../components/CustomInput';
import { CustomButton } from '../../components/CustomButton';
import { ArrowLeftIcon } from '../../components/Icons';
import { Colors } from '../../constants/colors';
import { Typography } from '../../constants/typography';
import { formatDateTime } from '../../utils/dateUtils';

type AddTaskScreenProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'AddTask'>;
};

type PickerTarget = 'dateTime' | 'deadline';
type PickerMode = 'date' | 'time';

export const AddTaskScreen: React.FC<AddTaskScreenProps> = ({ navigation }) => {
  const dispatch = useAppDispatch();

  // Form State
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [taskType, setTaskType] = useState<'task' | 'meeting' | 'design'>('task');
  const [scheduledDate, setScheduledDate] = useState<Date>(new Date());
  const [deadlineDate, setDeadlineDate] = useState<Date>(
    new Date(Date.now() + 24 * 60 * 60 * 1000) // Default 24h ahead
  );
  const [priority, setPriority] = useState<TaskPriority>('medium');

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
      setTitleError('Title is required');
      isValid = false;
    }

    if (!description.trim()) {
      setDescError('Description is required');
      isValid = false;
    }

    return isValid;
  };

  const handleSubmit = () => {
    if (!validateForm()) return;

    const payload = {
      title: title.trim(),
      description: `[${taskType.toUpperCase()}] ${description.trim()}`,
      dateTime: scheduledDate.toISOString(),
      deadline: deadlineDate.toISOString(),
      priority,
    };

    // 1. Instant optimistic update in Redux (0ms latency!)
    const tempId = 'temp_' + Date.now();
    dispatch(optimisticCreateTask({ ...payload, tempId }));

    // 2. Background sync with backend
    dispatch(createTask(payload));

    // 3. Immediately go back without waiting
    navigation.goBack();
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
    <SafeAreaView style={styles.safeArea}>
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
          <Text style={styles.topBarTitle}>New Task</Text>
          <View style={{ width: 40 }} />
        </View>

        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Task Type Segment */}
          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>Category / Type</Text>
            <View style={styles.typeRow}>
              {[
                { id: 'task', label: '📋 Task' },
                { id: 'meeting', label: '📞 Meeting' },
                { id: 'design', label: '🎨 Design' },
              ].map((t) => {
                const isSelected = taskType === t.id;
                return (
                  <TouchableOpacity
                    key={t.id}
                    onPress={() => setTaskType(t.id as any)}
                    style={[
                      styles.typePill,
                      isSelected && styles.typePillActive,
                    ]}
                    activeOpacity={0.7}
                  >
                    <Text
                      style={[
                        styles.typeText,
                        isSelected && styles.typeTextActive,
                      ]}
                    >
                      {t.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          {/* Title Input */}
          <CustomInput
            label="Task / Meeting Title *"
            placeholder="e.g., Fintech App Sprint Meeting"
            value={title}
            onChangeText={(text) => {
              setTitle(text);
              if (titleError) setTitleError(null);
            }}
            error={titleError}
          />

          {/* Description Input */}
          <CustomInput
            label="Details / Notes *"
            placeholder="Enter complete task description, requirements, meeting agenda..."
            value={description}
            onChangeText={(text) => {
              setDescription(text);
              if (descError) setDescError(null);
            }}
            error={descError}
            multiline
            numberOfLines={3}
          />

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
                        borderWidth: 1.5,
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
            <Text style={styles.fieldLabel}>Scheduled Date & Start Time *</Text>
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
            <Text style={styles.fieldLabel}>Deadline / Due Date *</Text>
            <View style={styles.pickerButtonsRow}>
              <TouchableOpacity
                style={styles.pickerButton}
                onPress={() => openPicker('deadline', 'date')}
                activeOpacity={0.7}
              >
                <Text style={styles.pickerButtonIcon}>⏰</Text>
                <Text
                  style={[styles.pickerButtonText, { color: Colors.brandBlue }]}
                >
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

          {/* Native Picker Modal */}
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
              title="Create Task"
              variant="yellow"
              onPress={handleSubmit}
              size="large"
              style={styles.createButton}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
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
    padding: 24,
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
  typeRow: {
    flexDirection: 'row',
    gap: 10,
  },
  typePill: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 14,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    alignItems: 'center',
  },
  typePillActive: {
    backgroundColor: '#1E293B',
    borderColor: '#1E293B',
  },
  typeText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#64748B',
  },
  typeTextActive: {
    color: '#FFFFFF',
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
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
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
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    paddingHorizontal: 14,
    paddingVertical: 14,
  },
  pickerSmallButton: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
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
  createButton: {
    borderRadius: 16,
  },
});
