import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import {
  CreateTaskPayload,
  FilterOption,
  SortOption,
  Task,
  TaskState,
  UpdateTaskPayload,
} from '../../types/task';
import { taskService } from '../../services/taskService';
import { calculateClientSmartScore, sortTasksSmartly } from '../../utils/smartScore';

const initialState: TaskState = {
  tasks: [],
  stats: {
    total: 0,
    completed: 0,
    pending: 0,
  },
  loading: false,
  refreshing: false,
  error: null,
  searchQuery: '',
  selectedFilter: 'all',
  sortBy: 'smart',
};

const computeStats = (tasks: Task[]) => {
  const total = tasks.length;
  const completed = tasks.filter(
    (t) => t.status === 'completed' || t.completed === true
  ).length;
  const pending = total - completed;
  return { total, completed, pending };
};

/**
 * Fetch Tasks Thunk
 */
export const fetchTasks = createAsyncThunk(
  'tasks/fetchTasks',
  async (
    params:
      | {
          status?: string;
          priority?: string;
          sort?: string;
          search?: string;
          isRefresh?: boolean;
        }
      | undefined,
    { rejectWithValue }
  ) => {
    try {
      const response = await taskService.getTasks({
        status: params?.status,
        priority: params?.priority,
        sort: params?.sort,
        search: params?.search,
      });
      return { response, isRefresh: params?.isRefresh || false };
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to load tasks');
    }
  }
);

/**
 * Create Task Thunk with optimistic background sync
 */
export const createTask = createAsyncThunk(
  'tasks/createTask',
  async (payload: CreateTaskPayload, { rejectWithValue }) => {
    try {
      const task = await taskService.createTask(payload);
      return task;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to create task');
    }
  }
);

/**
 * Update Task Details Thunk
 */
export const updateTask = createAsyncThunk(
  'tasks/updateTask',
  async (
    { id, payload }: { id: string; payload: UpdateTaskPayload },
    { rejectWithValue }
  ) => {
    try {
      const updatedTask = await taskService.updateTask(id, payload);
      return updatedTask;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to update task');
    }
  }
);

/**
 * Toggle/Update Task Status Thunk
 */
export const toggleTaskStatus = createAsyncThunk(
  'tasks/toggleTaskStatus',
  async (
    { id, status }: { id: string; status: 'pending' | 'completed' },
    { rejectWithValue }
  ) => {
    try {
      const updatedTask = await taskService.updateTaskStatus(id, status);
      return updatedTask;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to update task status');
    }
  }
);

/**
 * Delete Task Thunk
 */
export const deleteTask = createAsyncThunk(
  'tasks/deleteTask',
  async (id: string, { rejectWithValue }) => {
    try {
      await taskService.deleteTask(id);
      return id;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to delete task');
    }
  }
);

const taskSlice = createSlice({
  name: 'tasks',
  initialState,
  reducers: {
    // Instant Optimistic Create
    optimisticCreateTask: (state, action: PayloadAction<CreateTaskPayload & { tempId: string }>) => {
      const now = new Date().toISOString();
      const newTask: Task = {
        id: action.payload.tempId,
        userId: 'temp',
        title: action.payload.title,
        description: action.payload.description,
        dateTime: action.payload.dateTime,
        deadline: action.payload.deadline,
        priority: action.payload.priority,
        status: 'pending',
        completed: false,
        smartScore: calculateClientSmartScore(action.payload),
        isOverdue: new Date(action.payload.deadline).getTime() < Date.now(),
        createdAt: now,
        updatedAt: now,
      };
      state.tasks.unshift(newTask);
      state.tasks = sortTasksSmartly(state.tasks);
      state.stats = computeStats(state.tasks);
    },
    // Instant Optimistic Delete
    optimisticDeleteTask: (state, action: PayloadAction<string>) => {
      state.tasks = state.tasks.filter((t) => t.id !== action.payload);
      state.stats = computeStats(state.tasks);
    },
    // Instant Optimistic Toggle
    optimisticToggleTask: (state, action: PayloadAction<{ id: string; status: 'pending' | 'completed' }>) => {
      const task = state.tasks.find((t) => t.id === action.payload.id);
      if (task) {
        task.status = action.payload.status;
        task.completed = action.payload.status === 'completed';
        state.tasks = sortTasksSmartly(state.tasks);
        state.stats = computeStats(state.tasks);
      }
    },
    setSearchQuery: (state, action: PayloadAction<string>) => {
      state.searchQuery = action.payload;
    },
    setSelectedFilter: (state, action: PayloadAction<FilterOption>) => {
      state.selectedFilter = action.payload;
    },
    setSortBy: (state, action: PayloadAction<SortOption>) => {
      state.sortBy = action.payload;
    },
    clearTaskError: (state) => {
      state.error = null;
    },
    resetTaskState: () => initialState,
  },
  extraReducers: (builder) => {
    // Fetch Tasks
    builder.addCase(fetchTasks.pending, (state, action) => {
      if (action.meta.arg?.isRefresh) {
        state.refreshing = true;
      } else if (state.tasks.length === 0) {
        state.loading = true;
      }
      state.error = null;
    });
    builder.addCase(fetchTasks.fulfilled, (state, action) => {
      state.loading = false;
      state.refreshing = false;
      state.tasks = action.payload.response.tasks || [];
      state.stats = action.payload.response.stats || computeStats(state.tasks);
      state.error = null;
    });
    builder.addCase(fetchTasks.rejected, (state, action) => {
      state.loading = false;
      state.refreshing = false;
      state.error = action.payload as string;
    });

    // Create Task (replaces temp id with real server task)
    builder.addCase(createTask.fulfilled, (state, action) => {
      const existingIdx = state.tasks.findIndex(
        (t) => t.id === action.payload.id || (t.id.startsWith('temp_') && t.title === action.payload.title)
      );
      if (existingIdx !== -1) {
        state.tasks[existingIdx] = action.payload;
      } else {
        state.tasks.unshift(action.payload);
      }
      state.tasks = sortTasksSmartly(state.tasks);
      state.stats = computeStats(state.tasks);
      state.loading = false;
    });
    builder.addCase(createTask.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload as string;
    });

    // Update Task
    builder.addCase(updateTask.fulfilled, (state, action) => {
      state.loading = false;
      const index = state.tasks.findIndex((t) => t.id === action.payload.id);
      if (index !== -1) {
        state.tasks[index] = action.payload;
      }
      state.tasks = sortTasksSmartly(state.tasks);
      state.stats = computeStats(state.tasks);
      state.error = null;
    });
    builder.addCase(updateTask.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload as string;
    });

    // Toggle Task Status
    builder.addCase(toggleTaskStatus.fulfilled, (state, action) => {
      const index = state.tasks.findIndex((t) => t.id === action.payload.id);
      if (index !== -1) {
        state.tasks[index] = action.payload;
      }
      state.tasks = sortTasksSmartly(state.tasks);
      state.stats = computeStats(state.tasks);
    });

    // Delete Task
    builder.addCase(deleteTask.fulfilled, (state, action) => {
      state.loading = false;
      state.tasks = state.tasks.filter((t) => t.id !== action.payload);
      state.stats = computeStats(state.tasks);
      state.error = null;
    });
  },
});

export const {
  optimisticCreateTask,
  optimisticDeleteTask,
  optimisticToggleTask,
  setSearchQuery,
  setSelectedFilter,
  setSortBy,
  clearTaskError,
  resetTaskState,
} = taskSlice.actions;

export default taskSlice.reducer;
