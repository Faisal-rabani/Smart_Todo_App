import React, { useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  TouchableOpacity,
  StatusBar,
  SafeAreaView,
  Modal,
} from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../types/navigation';
import { useAppDispatch, useAppSelector } from '../../redux/store';
import {
  fetchTasks,
  toggleTaskStatus,
  optimisticToggleTask,
  setSearchQuery,
  setSelectedFilter,
  setSortBy,
  resetTaskState,
} from '../../redux/slices/taskSlice';
import { logoutUser } from '../../redux/slices/authSlice';
import { FilterOption, SortOption, Task } from '../../types/task';
import { FeaturedPriorityCard } from '../../components/FeaturedPriorityCard';
import { FloatingNavBar, NavTab } from '../../components/FloatingNavBar';
import { EmptyState } from '../../components/EmptyState';
import {
  MessageIcon,
  CrownIcon,
  SearchIcon,
  MicIcon,
  ArrowLeftIcon,
  CheckIcon,
  ChevronRightIcon,
  LogOutIcon,
  CalendarIcon,
} from '../../components/Icons';
import { Colors } from '../../constants/colors';
import { formatDateTime } from '../../utils/dateUtils';
import { sortTasksSmartly } from '../../utils/smartScore';

type HomeScreenProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'Home'>;
};

const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

export const HomeScreen: React.FC<HomeScreenProps> = ({ navigation }) => {
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((state) => state.auth);
  const {
    tasks,
    stats,
    refreshing,
    searchQuery,
    selectedFilter,
    sortBy,
  } = useAppSelector((state) => state.tasks);

  const [activeTab, setActiveTab] = useState<NavTab>('home');
  const [scheduleViewMode, setScheduleViewMode] = useState<'calendar' | 'activity'>('calendar');
  const [isSortModalVisible, setIsSortModalVisible] = useState(false);

  // Dynamic Calendar Navigation State
  const currentDate = new Date();
  const [calendarYear, setCalendarYear] = useState<number>(currentDate.getFullYear());
  const [calendarMonth, setCalendarMonth] = useState<number>(currentDate.getMonth()); // 0-11
  const [selectedDayNumber, setSelectedDayNumber] = useState<number | null>(null);

  useEffect(() => {
    dispatch(fetchTasks());
  }, [dispatch]);

  const handleRefresh = () => {
    dispatch(fetchTasks({ isRefresh: true }));
  };

  const handleToggleTaskStatus = (task: Task) => {
    const nextStatus =
      task.status === 'completed' || task.completed ? 'pending' : 'completed';
    // 1. Instant optimistic update
    dispatch(optimisticToggleTask({ id: task.id, status: nextStatus }));
    // 2. Sync with server
    dispatch(toggleTaskStatus({ id: task.id, status: nextStatus }));
  };

  const handleLogout = async () => {
    await dispatch(logoutUser()).unwrap();
    dispatch(resetTaskState());
    navigation.replace('Login');
  };

  // Clean user display name without dummy suffix
  const displayName = useMemo(() => {
    if (!user?.email) return 'Guest';
    const namePart = user.email.split('@')[0];
    // Remove numbers and clean
    const cleaned = namePart.replace(/[0-9]/g, '');
    if (cleaned.length >= 2) {
      return cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
    }
    return namePart.charAt(0).toUpperCase() + namePart.slice(1);
  }, [user]);

  // Next & Prev Month Handlers
  const handlePrevMonth = () => {
    setSelectedDayNumber(null);
    if (calendarMonth === 0) {
      setCalendarMonth(11);
      setCalendarYear((y) => y - 1);
    } else {
      setCalendarMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    setSelectedDayNumber(null);
    if (calendarMonth === 11) {
      setCalendarMonth(0);
      setCalendarYear((y) => y + 1);
    } else {
      setCalendarMonth((m) => m + 1);
    }
  };

  // Generate dynamic days array for the selected month and year
  const calendarDays = useMemo(() => {
    const firstDayIndex = new Date(calendarYear, calendarMonth, 1).getDay(); // 0 is Sunday
    // Convert so Monday is 0, Sunday is 6
    const startingDay = firstDayIndex === 0 ? 6 : firstDayIndex - 1;
    const daysInMonth = new Date(calendarYear, calendarMonth + 1, 0).getDate();
    const daysInPrevMonth = new Date(calendarYear, calendarMonth, 0).getDate();

    const days: { day: number; isCurrentMonth: boolean; hasTask?: boolean; taskColor?: string; taskLabel?: string }[] = [];

    // Previous month filler days
    for (let i = startingDay - 1; i >= 0; i--) {
      days.push({ day: daysInPrevMonth - i, isCurrentMonth: false });
    }

    // Current month days
    for (let d = 1; d <= daysInMonth; d++) {
      // Check if any tasks match this day/month/year
      const matchingTask = tasks.find((t) => {
        const taskDate = new Date(t.dateTime);
        return (
          taskDate.getDate() === d &&
          taskDate.getMonth() === calendarMonth &&
          taskDate.getFullYear() === calendarYear
        );
      });

      days.push({
        day: d,
        isCurrentMonth: true,
        hasTask: Boolean(matchingTask),
        taskColor:
          matchingTask?.priority === 'high'
            ? '#FEE2E2'
            : matchingTask?.priority === 'medium'
            ? '#FEF3C7'
            : matchingTask
            ? '#D1FAE5'
            : undefined,
        taskLabel: matchingTask ? matchingTask.title.slice(0, 7) : undefined,
      });
    }

    return days;
  }, [calendarYear, calendarMonth, tasks]);

  // Filter & Search & Sort pipeline
  const filteredTasks = useMemo(() => {
    let result = [...tasks];

    // If day selected in calendar
    if (activeTab === 'schedule' && selectedDayNumber !== null) {
      result = result.filter((t) => {
        const taskDate = new Date(t.dateTime);
        return (
          taskDate.getDate() === selectedDayNumber &&
          taskDate.getMonth() === calendarMonth &&
          taskDate.getFullYear() === calendarYear
        );
      });
    }

    if (searchQuery.trim().length > 0) {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter(
        (t) =>
          t.title.toLowerCase().includes(q) ||
          t.description?.toLowerCase().includes(q)
      );
    }

    if (selectedFilter === 'pending') {
      result = result.filter((t) => t.status === 'pending' && !t.completed);
    } else if (selectedFilter === 'completed') {
      result = result.filter((t) => t.status === 'completed' || t.completed);
    } else if (
      selectedFilter === 'high' ||
      selectedFilter === 'medium' ||
      selectedFilter === 'low'
    ) {
      result = result.filter((t) => t.priority === selectedFilter);
    }

    if (sortBy === 'deadline') {
      result.sort(
        (a, b) => new Date(a.deadline).getTime() - new Date(b.deadline).getTime()
      );
    } else if (sortBy === 'dateTime') {
      result.sort(
        (a, b) => new Date(a.dateTime).getTime() - new Date(b.dateTime).getTime()
      );
    } else if (sortBy === 'priority') {
      const priorityMap = { high: 3, medium: 2, low: 1 };
      result.sort((a, b) => priorityMap[b.priority] - priorityMap[a.priority]);
    } else {
      result = sortTasksSmartly(result);
    }

    return result;
  }, [tasks, searchQuery, selectedFilter, sortBy, activeTab, selectedDayNumber, calendarMonth, calendarYear]);

  // Featured Priority Tasks for Carousel
  const featuredTasks = useMemo(() => {
    return tasks.slice(0, 5);
  }, [tasks]);

  const filterTabs: { id: FilterOption; label: string }[] = [
    { id: 'all', label: `All (${tasks.length})` },
    { id: 'pending', label: `Pending (${stats.pending})` },
    { id: 'completed', label: `Completed (${stats.completed})` },
    { id: 'high', label: '🔥 High' },
    { id: 'medium', label: '⚡ Medium' },
    { id: 'low', label: '🌱 Low' },
  ];

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor="#F8FAFC" />

      {activeTab === 'schedule' ? (
        /* ================= SCHEDULE & CALENDAR VIEW ================= */
        <ScrollView
          contentContainerStyle={styles.scheduleContainer}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              colors={[Colors.brandBlue]}
            />
          }
        >
          {/* Top Bar with Back Arrow */}
          <View style={styles.scheduleTopBar}>
            <TouchableOpacity
              onPress={() => setActiveTab('home')}
              style={styles.backButton}
              activeOpacity={0.7}
            >
              <ArrowLeftIcon size={20} color="#0F172A" />
            </TouchableOpacity>
            <Text style={styles.scheduleTitle}>Schedule</Text>
            <TouchableOpacity style={styles.topIconCircle} activeOpacity={0.7}>
              <MessageIcon size={18} color="#0F172A" />
            </TouchableOpacity>
          </View>

          {/* Segmented Control */}
          <View style={styles.segmentedControl}>
            <TouchableOpacity
              style={[
                styles.segmentTab,
                scheduleViewMode === 'calendar' && styles.segmentTabActive,
              ]}
              onPress={() => setScheduleViewMode('calendar')}
              activeOpacity={0.7}
            >
              <Text
                style={[
                  styles.segmentText,
                  scheduleViewMode === 'calendar' && styles.segmentTextActive,
                ]}
              >
                Calendar
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.segmentTab,
                scheduleViewMode === 'activity' && styles.segmentTabActive,
              ]}
              onPress={() => setScheduleViewMode('activity')}
              activeOpacity={0.7}
            >
              <Text
                style={[
                  styles.segmentText,
                  scheduleViewMode === 'activity' && styles.segmentTextActive,
                ]}
              >
                Activity
              </Text>
            </TouchableOpacity>
          </View>

          {/* Dynamic Month Header with Prev & Next Arrows */}
          <View style={styles.trackHeadingRow}>
            <View>
              <Text style={styles.trackTitle}>Track Your</Text>
              <Text style={styles.trackSubtitle}>Schedule</Text>
            </View>

            <View style={styles.monthControls}>
              <TouchableOpacity
                onPress={handlePrevMonth}
                style={styles.monthArrowBtn}
                activeOpacity={0.7}
              >
                <Text style={styles.arrowText}>‹</Text>
              </TouchableOpacity>
              <View style={styles.monthBadge}>
                <Text style={styles.monthText}>
                  {MONTH_NAMES[calendarMonth].slice(0, 3)}, {calendarYear}
                </Text>
              </View>
              <TouchableOpacity
                onPress={handleNextMonth}
                style={styles.monthArrowBtn}
                activeOpacity={0.7}
              >
                <Text style={styles.arrowText}>›</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Dynamic Calendar Card */}
          <View style={styles.calendarCard}>
            <View style={styles.weekDaysRow}>
              {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d, i) => (
                <Text
                  key={d}
                  style={[
                    styles.weekDayText,
                    (i === 5 || i === 6) && { color: Colors.featuredYellow },
                  ]}
                >
                  {d}
                </Text>
              ))}
            </View>

            {/* Dynamic Days Grid */}
            <View style={styles.daysGrid}>
              {calendarDays.map((cell, idx) => {
                const isSelected =
                  cell.isCurrentMonth && selectedDayNumber === cell.day;
                return (
                  <TouchableOpacity
                    key={idx}
                    disabled={!cell.isCurrentMonth}
                    onPress={() =>
                      setSelectedDayNumber(
                        selectedDayNumber === cell.day ? null : cell.day
                      )
                    }
                    activeOpacity={0.7}
                    style={[
                      styles.dayCell,
                      !cell.isCurrentMonth && styles.dayCellPrev,
                      cell.taskColor
                        ? {
                            backgroundColor: cell.taskColor,
                            borderWidth: 1,
                            borderColor: '#E2E8F0',
                          }
                        : undefined,
                      isSelected && styles.dayCellSelected,
                    ]}
                  >
                    <Text
                      style={[
                        styles.dayNumber,
                        !cell.isCurrentMonth && { color: '#CBD5E1' },
                        isSelected && { color: '#FFFFFF', fontWeight: '800' },
                      ]}
                    >
                      {cell.day}
                    </Text>
                    {cell.taskLabel && !isSelected && (
                      <Text style={styles.dayCellLabel} numberOfLines={1}>
                        {cell.taskLabel}
                      </Text>
                    )}
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          {/* Action Row */}
          <View style={styles.scheduleTaskListHeader}>
            <TouchableOpacity
              style={styles.addSmallButton}
              onPress={() => navigation.navigate('AddTask')}
              activeOpacity={0.8}
            >
              <Text style={styles.addSmallButtonText}>+ Add task</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.filterDropdownPill}
              onPress={() => setIsSortModalVisible(true)}
              activeOpacity={0.7}
            >
              <Text style={styles.filterDropdownText}>Sort: {sortBy} ▾</Text>
            </TouchableOpacity>
          </View>

          {/* Selected Date Notice */}
          {selectedDayNumber && (
            <View style={styles.selectedDayBanner}>
              <Text style={styles.selectedDayText}>
                Showing tasks for {MONTH_NAMES[calendarMonth]} {selectedDayNumber}, {calendarYear}
              </Text>
              <TouchableOpacity onPress={() => setSelectedDayNumber(null)}>
                <Text style={styles.clearDayText}>Show All</Text>
              </TouchableOpacity>
            </View>
          )}

          {/* Tasks in Schedule */}
          {filteredTasks.length === 0 ? (
            <EmptyState
              title="No Tasks for this Date"
              description="No tasks are scheduled for this selected date. Click + Add task to schedule one!"
              actionText="+ Schedule Task"
              onAction={() => navigation.navigate('AddTask')}
            />
          ) : (
            filteredTasks.map((t) => (
              <TouchableOpacity
                key={t.id}
                style={styles.myCardItem}
                activeOpacity={0.7}
                onPress={() => navigation.navigate('TaskDetails', { taskId: t.id })}
              >
                <View style={styles.myCardLeft}>
                  <View
                    style={[
                      styles.myCardIconCircle,
                      {
                        backgroundColor:
                          t.priority === 'high'
                            ? Colors.priorityHighBg
                            : t.priority === 'medium'
                            ? Colors.priorityMediumBg
                            : Colors.priorityLowBg,
                      },
                    ]}
                  >
                    <Text style={styles.myCardEmoji}>
                      {t.priority === 'high' ? '🔴' : t.priority === 'medium' ? '🟠' : '🟢'}
                    </Text>
                  </View>
                  <View style={styles.myCardContent}>
                    <Text
                      style={[
                        styles.myCardTitle,
                        (t.status === 'completed' || t.completed) && styles.myCardTitleCompleted,
                      ]}
                      numberOfLines={1}
                    >
                      {t.title}
                    </Text>
                    <Text style={styles.myCardTime}>
                      {formatDateTime(t.dateTime)}
                    </Text>
                  </View>
                </View>
                <ChevronRightIcon size={18} color="#CBD5E1" />
              </TouchableOpacity>
            ))
          )}
          <View style={{ height: 110 }} />
        </ScrollView>
      ) : activeTab === 'profile' ? (
        /* ================= PROFILE VIEW WITH CLEAN LOGOUT ================= */
        <ScrollView contentContainerStyle={styles.profileContainer}>
          <View style={styles.profileAvatarLarge}>
            <Text style={styles.profileAvatarEmoji}>👨‍💻</Text>
          </View>
          <Text style={styles.profileName}>{displayName}</Text>
          <Text style={styles.profileEmail}>{user?.email}</Text>

          <View style={styles.profileStatsCard}>
            <View style={styles.profileStatItem}>
              <Text style={styles.profileStatNum}>{stats.total}</Text>
              <Text style={styles.profileStatLabel}>Total Tasks</Text>
            </View>
            <View style={styles.profileStatDivider} />
            <View style={styles.profileStatItem}>
              <Text style={[styles.profileStatNum, { color: Colors.featuredYellow }]}>
                {stats.pending}
              </Text>
              <Text style={styles.profileStatLabel}>Pending</Text>
            </View>
            <View style={styles.profileStatDivider} />
            <View style={styles.profileStatItem}>
              <Text style={[styles.profileStatNum, { color: Colors.statusCompleted }]}>
                {stats.completed}
              </Text>
              <Text style={styles.profileStatLabel}>Completed</Text>
            </View>
          </View>

          <TouchableOpacity
            style={styles.profileLogoutButton}
            onPress={handleLogout}
            activeOpacity={0.8}
          >
            <LogOutIcon size={20} color="#EF4444" style={{ marginRight: 8 }} />
            <Text style={styles.profileLogoutText}>Log Out Account</Text>
          </TouchableOpacity>
        </ScrollView>
      ) : (
        /* ================= HOME SCREEN (Matching Screenshot 1) ================= */
        <ScrollView
          contentContainerStyle={styles.homeScrollContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              colors={[Colors.brandBlue]}
            />
          }
        >
          {/* Header Row: User Avatar Greeting + Message / Crown Badges */}
          <View style={styles.homeHeader}>
            <View style={styles.userGreetingRow}>
              <View style={styles.avatarCircle}>
                <Text style={styles.avatarEmoji}>👨‍💻</Text>
              </View>
              <View style={styles.greetingTextContainer}>
                <Text style={styles.heyText}>Hey, 👋</Text>
                <Text style={styles.usernameText}>{displayName}</Text>
              </View>
            </View>

            <View style={styles.headerIconsRow}>
              <TouchableOpacity
                style={styles.topIconCircle}
                onPress={() => setActiveTab('schedule')}
                activeOpacity={0.7}
              >
                <MessageIcon size={18} color="#0F172A" />
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.topIconCircle}
                onPress={() => setIsSortModalVisible(true)}
                activeOpacity={0.7}
              >
                <CrownIcon size={18} color="#F59E0B" />
              </TouchableOpacity>
            </View>
          </View>

          {/* Hero Headline */}
          <View style={styles.heroSection}>
            <Text style={styles.heroTitle}>Smart Todo</Text>
            <Text style={styles.heroSubtitle}>Design & Development</Text>
          </View>

          {/* Search Bar with Vector Search & Mic */}
          <View style={styles.searchBar}>
            <SearchIcon size={18} color="#94A3B8" style={{ marginRight: 8 }} />
            <input
              type="text"
              placeholder="Type Something..."
              value={searchQuery}
              onChange={(e) => dispatch(setSearchQuery((e.target as HTMLInputElement).value))}
              style={{
                flex: 1,
                border: 'none',
                outline: 'none',
                fontSize: '15px',
                fontFamily: 'inherit',
                backgroundColor: 'transparent',
                color: '#0F172A',
                padding: '8px 4px',
              }}
            />
            {searchQuery ? (
              <TouchableOpacity onPress={() => dispatch(setSearchQuery(''))}>
                <Text style={styles.clearIcon}>✕</Text>
              </TouchableOpacity>
            ) : (
              <MicIcon size={18} color="#F59E0B" />
            )}
          </View>

          {/* Filter Pills */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.filterPillsRow}
          >
            {filterTabs.map((tab) => {
              const isSelected = selectedFilter === tab.id;
              return (
                <TouchableOpacity
                  key={tab.id}
                  activeOpacity={0.75}
                  onPress={() => dispatch(setSelectedFilter(tab.id))}
                  style={[
                    styles.pillButton,
                    isSelected ? styles.pillButtonActive : styles.pillButtonInactive,
                  ]}
                >
                  <Text
                    style={[
                      styles.pillText,
                      isSelected ? styles.pillTextActive : styles.pillTextInactive,
                    ]}
                  >
                    {tab.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          {/* Featured Priority Cards Carousel */}
          {featuredTasks.length > 0 && (
            <View style={styles.featuredSection}>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.featuredScrollContent}
              >
                {featuredTasks.map((t, idx) => (
                  <FeaturedPriorityCard
                    key={t.id}
                    task={t}
                    theme={idx % 2 === 0 ? 'yellow' : 'green'}
                    onPress={(selected) =>
                      navigation.navigate('TaskDetails', { taskId: selected.id })
                    }
                  />
                ))}
              </ScrollView>
            </View>
          )}

          {/* My Cards / All Tasks Section */}
          <View style={styles.myCardsHeader}>
            <Text style={styles.myCardsTitle}>My Cards</Text>
            <TouchableOpacity
              onPress={() => dispatch(setSelectedFilter('all'))}
              activeOpacity={0.7}
            >
              <Text style={styles.seeAllText}>See All</Text>
            </TouchableOpacity>
          </View>

          {/* Tasks List with Instant Toggle */}
          {filteredTasks.length === 0 ? (
            <EmptyState
              title={searchQuery ? 'No Results' : 'No Tasks Yet'}
              description={
                searchQuery
                  ? `No tasks found matching "${searchQuery}".`
                  : 'Start adding tasks to populate your cards!'
              }
              actionText="+ Create Task"
              onAction={() => navigation.navigate('AddTask')}
            />
          ) : (
            filteredTasks.map((t) => {
              const isCompleted = t.status === 'completed' || t.completed;
              return (
                <TouchableOpacity
                  key={t.id}
                  style={[styles.myCardItem, isCompleted && styles.myCardItemCompleted]}
                  activeOpacity={0.75}
                  onPress={() => navigation.navigate('TaskDetails', { taskId: t.id })}
                >
                  <View style={styles.myCardLeft}>
                    <TouchableOpacity
                      onPress={() => handleToggleTaskStatus(t)}
                      style={[
                        styles.taskCheckCircle,
                        isCompleted && styles.taskCheckCircleCompleted,
                      ]}
                      activeOpacity={0.7}
                    >
                      {isCompleted ? (
                        <CheckIcon size={14} color="#FFFFFF" />
                      ) : (
                        <View
                          style={[
                            styles.prioritySmallDot,
                            {
                              backgroundColor:
                                t.priority === 'high'
                                  ? Colors.priorityHigh
                                  : t.priority === 'medium'
                                  ? Colors.priorityMedium
                                  : Colors.priorityLow,
                            },
                          ]}
                        />
                      )}
                    </TouchableOpacity>

                    <View style={styles.myCardContent}>
                      <Text
                        style={[
                          styles.myCardTitle,
                          isCompleted && styles.myCardTitleCompleted,
                        ]}
                        numberOfLines={1}
                      >
                        {t.title}
                      </Text>
                      <Text style={styles.myCardTime}>
                        {formatDateTime(t.dateTime)}
                      </Text>
                    </View>
                  </View>

                  <ChevronRightIcon size={18} color="#CBD5E1" />
                </TouchableOpacity>
              );
            })
          )}

          {/* Extra Padding for floating bottom bar */}
          <View style={{ height: 110 }} />
        </ScrollView>
      )}

      {/* Floating Bottom Navigation Bar */}
      <FloatingNavBar
        activeTab={activeTab}
        onTabSelect={(tab) => {
          if (tab === 'filters') {
            setIsSortModalVisible(true);
          } else {
            setActiveTab(tab);
          }
        }}
        onAddTask={() => navigation.navigate('AddTask')}
      />

      {/* Sort / Filters Modal */}
      <Modal
        visible={isSortModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setIsSortModalVisible(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setIsSortModalVisible(false)}
        >
          <View style={styles.modalSheet}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Sort & Filter Tasks</Text>
              <TouchableOpacity
                onPress={() => setIsSortModalVisible(false)}
                style={styles.modalCloseButton}
              >
                <Text style={styles.modalCloseText}>✕</Text>
              </TouchableOpacity>
            </View>

            {[
              { id: 'smart' as SortOption, label: 'Smart Score (Urgency + Priority)', icon: '⚡' },
              { id: 'deadline' as SortOption, label: 'Earliest Deadline', icon: '⏰' },
              { id: 'dateTime' as SortOption, label: 'Scheduled Date & Time', icon: '📅' },
              { id: 'priority' as SortOption, label: 'Highest Priority', icon: '🔥' },
            ].map((opt) => {
              const isSelected = sortBy === opt.id;
              return (
                <TouchableOpacity
                  key={opt.id}
                  style={[
                    styles.sortOptionItem,
                    isSelected && styles.sortOptionItemSelected,
                  ]}
                  onPress={() => {
                    dispatch(setSortBy(opt.id));
                    setIsSortModalVisible(false);
                  }}
                  activeOpacity={0.7}
                >
                  <Text style={styles.sortOptionIcon}>{opt.icon}</Text>
                  <Text
                    style={[
                      styles.sortOptionLabel,
                      isSelected && styles.sortOptionLabelSelected,
                    ]}
                  >
                    {opt.label}
                  </Text>
                  {isSelected && <Text style={styles.sortSelectedCheck}>✓</Text>}
                </TouchableOpacity>
              );
            })}
          </View>
        </TouchableOpacity>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  homeScrollContent: {
    paddingHorizontal: 20,
    paddingTop: 16,
  },
  homeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  userGreetingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  avatarCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#FEF3C7',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#F59E0B',
  },
  avatarEmoji: {
    fontSize: 24,
  },
  greetingTextContainer: {},
  heyText: {
    fontSize: 13,
    color: '#64748B',
    fontWeight: '500',
  },
  usernameText: {
    fontSize: 18,
    fontWeight: '800',
    color: '#0F172A',
    letterSpacing: -0.3,
  },
  headerIconsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  topIconCircle: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  heroSection: {
    marginBottom: 20,
  },
  heroTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: '#0F172A',
    letterSpacing: -0.5,
  },
  heroSubtitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#94A3B8',
    marginTop: 2,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    paddingHorizontal: 16,
    paddingVertical: 6,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 1,
  },
  clearIcon: {
    fontSize: 14,
    color: '#94A3B8',
    padding: 4,
    fontWeight: '700',
  },
  filterPillsRow: {
    gap: 10,
    paddingBottom: 20,
  },
  pillButton: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pillButtonActive: {
    backgroundColor: Colors.featuredYellow,
    shadowColor: Colors.featuredYellow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 3,
  },
  pillButtonInactive: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  pillText: {
    fontSize: 14,
    fontWeight: '700',
  },
  pillTextActive: {
    color: '#0F172A',
  },
  pillTextInactive: {
    color: '#64748B',
  },
  featuredSection: {
    marginBottom: 24,
  },
  featuredScrollContent: {
    paddingRight: 10,
  },
  myCardsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  myCardsTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#0F172A',
  },
  seeAllText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#64748B',
  },
  myCardItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 16,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 1,
  },
  myCardItemCompleted: {
    backgroundColor: '#F8FAFC',
    opacity: 0.75,
  },
  myCardLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  taskCheckCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  taskCheckCircleCompleted: {
    backgroundColor: Colors.statusCompleted,
  },
  prioritySmallDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  myCardContent: {
    flex: 1,
  },
  myCardTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 2,
  },
  myCardTitleCompleted: {
    textDecorationLine: 'line-through',
    color: '#94A3B8',
  },
  myCardTime: {
    fontSize: 12,
    color: '#64748B',
  },
  // Schedule View styles
  scheduleContainer: {
    paddingHorizontal: 20,
    paddingTop: 16,
  },
  scheduleTopBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 18,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  scheduleTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#0F172A',
  },
  segmentedControl: {
    flexDirection: 'row',
    backgroundColor: '#E2E8F0',
    borderRadius: 24,
    padding: 4,
    marginBottom: 20,
  },
  segmentTab: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: 20,
  },
  segmentTabActive: {
    backgroundColor: '#0F172A',
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  segmentText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#64748B',
  },
  segmentTextActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  trackHeadingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  trackTitle: {
    fontSize: 26,
    fontWeight: '800',
    color: '#0F172A',
    letterSpacing: -0.5,
  },
  trackSubtitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#94A3B8',
  },
  monthControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  monthArrowBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  arrowText: {
    fontSize: 20,
    fontWeight: '700',
    color: '#0F172A',
    lineHeight: 22,
  },
  monthBadge: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  monthText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0F172A',
  },
  calendarCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 16,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.04,
    shadowRadius: 10,
    elevation: 2,
  },
  weekDaysRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
    paddingHorizontal: 6,
  },
  weekDayText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#94A3B8',
    width: 38,
    textAlign: 'center',
  },
  daysGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  dayCell: {
    width: '12.5%',
    height: 48,
    borderRadius: 14,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 2,
  },
  dayCellPrev: {
    opacity: 0.35,
  },
  dayCellSelected: {
    backgroundColor: Colors.brandPrimary,
    borderColor: Colors.brandPrimary,
  },
  dayNumber: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0F172A',
  },
  dayCellLabel: {
    fontSize: 8,
    fontWeight: '800',
    color: '#0F172A',
  },
  scheduleTaskListHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  addSmallButton: {
    backgroundColor: Colors.featuredYellow,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    shadowColor: Colors.featuredYellow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 2,
  },
  addSmallButtonText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0F172A',
  },
  filterDropdownPill: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  filterDropdownText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#64748B',
  },
  selectedDayBanner: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: Colors.brandBlueLight,
    borderWidth: 1,
    borderColor: '#BFDBFE',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 14,
    marginBottom: 12,
  },
  selectedDayText: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.brandBlue,
  },
  clearDayText: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.brandBlue,
    textDecorationLine: 'underline',
  },
  myCardIconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  myCardEmoji: {
    fontSize: 14,
  },
  // Profile styles
  profileContainer: {
    alignItems: 'center',
    padding: 30,
    paddingTop: 60,
  },
  profileAvatarLarge: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: '#FEF3C7',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: Colors.featuredYellow,
    marginBottom: 16,
  },
  profileAvatarEmoji: {
    fontSize: 48,
  },
  profileName: {
    fontSize: 24,
    fontWeight: '800',
    color: '#0F172A',
  },
  profileEmail: {
    fontSize: 14,
    color: '#64748B',
    marginTop: 4,
    marginBottom: 28,
  },
  profileStatsCard: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 20,
    width: '100%',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginBottom: 30,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
  },
  profileStatItem: {
    alignItems: 'center',
    flex: 1,
  },
  profileStatDivider: {
    width: 1,
    backgroundColor: '#F1F5F9',
  },
  profileStatNum: {
    fontSize: 22,
    fontWeight: '800',
    color: '#0F172A',
  },
  profileStatLabel: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 4,
  },
  profileLogoutButton: {
    flexDirection: 'row',
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    paddingVertical: 14,
    paddingHorizontal: 32,
    borderRadius: 16,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileLogoutText: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.error,
  },
  // Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 22,
    paddingTop: 20,
    paddingBottom: 40,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#0F172A',
  },
  modalCloseButton: {
    padding: 4,
  },
  modalCloseText: {
    fontSize: 18,
    color: '#64748B',
  },
  sortOptionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 14,
    borderRadius: 14,
    marginBottom: 8,
  },
  sortOptionItemSelected: {
    backgroundColor: '#EFF6FF',
  },
  sortOptionIcon: {
    fontSize: 18,
    marginRight: 12,
  },
  sortOptionLabel: {
    flex: 1,
    fontSize: 15,
    color: '#0F172A',
    fontWeight: '500',
  },
  sortOptionLabelSelected: {
    color: Colors.brandBlue,
    fontWeight: '700',
  },
  sortSelectedCheck: {
    fontSize: 16,
    color: Colors.brandBlue,
    fontWeight: '700',
  },
});
