import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * Android Emulator loops back to host machine at 10.0.2.2, while iOS simulator uses localhost.
 * On physical devices, replace with your local machine's IP (e.g., http://192.168.1.X:5000/api).
 */
const DEFAULT_BASE_URL =
  Platform.OS === 'android'
    ? 'http://10.0.2.2:5000/api'
    : 'http://localhost:5000/api';

export const API_BASE_URL = DEFAULT_BASE_URL;

/**
 * Centralized Axios instance
 */
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

/**
 * Storage keys
 */
export const STORAGE_KEYS = {
  AUTH_TOKEN: '@smart_todo_auth_token',
  USER_DATA: '@smart_todo_user_data',
};

/**
 * Request Interceptor: Automatically inject Bearer JWT from AsyncStorage
 */
api.interceptors.request.use(
  async (config: InternalAxiosRequestConfig) => {
    try {
      const token = await AsyncStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);
      if (token && config.headers) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (error) {
      console.warn('[API Interceptor] Failed to retrieve token from storage', error);
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

/**
 * Callback handler for 401 Unauthorized token expiration
 */
let unauthorizedHandler: (() => void) | null = null;

export const setUnauthorizedHandler = (handler: () => void) => {
  unauthorizedHandler = handler;
};

/**
 * Response Interceptor: Uniform error formatting & 401 token invalidation
 */
api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError<any>) => {
    if (error.response) {
      // The request was made and the server responded with a status code
      if (error.response.status === 401) {
        console.warn('[API Interceptor] 401 Unauthorized - clearing session');
        try {
          await AsyncStorage.removeItem(STORAGE_KEYS.AUTH_TOKEN);
          await AsyncStorage.removeItem(STORAGE_KEYS.USER_DATA);
        } catch (e) {
          console.error('[API Interceptor] Error clearing storage', e);
        }

        if (unauthorizedHandler) {
          unauthorizedHandler();
        }
      }

      const serverMessage =
        error.response.data?.message ||
        error.response.data?.error ||
        `Server error (${error.response.status})`;

      return Promise.reject(new Error(serverMessage));
    } else if (error.request) {
      // Network error (no response received)
      return Promise.reject(
        new Error('Unable to connect to server. Please check your internet connection or backend server.')
      );
    } else {
      return Promise.reject(new Error(error.message || 'An unexpected error occurred.'));
    }
  }
);

export default api;
