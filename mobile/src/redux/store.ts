import { configureStore } from '@reduxjs/toolkit';
import { TypedUseSelectorHook, useDispatch, useSelector } from 'react-redux';
import authReducer from './slices/authSlice';
import taskReducer from './slices/taskSlice';

/**
 * Configure Centralized Redux Store
 */
export const store = configureStore({
  reducer: {
    auth: authReducer,
    tasks: taskReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false,
    }),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

/**
 * Typed Redux Dispatch Hook
 */
export const useAppDispatch = () => useDispatch<AppDispatch>();

/**
 * Typed Redux Selector Hook
 */
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;
