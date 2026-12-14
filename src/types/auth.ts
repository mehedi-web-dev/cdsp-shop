export interface User {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  createdAt?: string;
}

export interface LoginPayload {
  email: string;
  password: string;
  rememberMe?: boolean;
}

export interface RegisterPayload {
  fullName: string;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
}

export interface AuthResponse {
  success: boolean;
  message?: string;
  user?: User;
}

export interface AuthErrorResponse {
  message: string;
  fieldErrors?: Record<string, string>;
  statusCode?: number;
}
