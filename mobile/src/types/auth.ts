/**
 * Authenticated User Profile
 */
export interface User {
  id: string;
  email: string;
  createdAt?: string;
  updatedAt?: string;
}

/**
 * Authentication Response from API
 */
export interface AuthResponse {
  success: boolean;
  message?: string;
  user?: User;
  token?: string;
  error?: string;
}

/**
 * Auth State stored in Redux
 */
export interface AuthState {
  user: User | null;
  token: string | null;
  loading: boolean;
  error: string | null;
  isAuthenticated: boolean;
}
