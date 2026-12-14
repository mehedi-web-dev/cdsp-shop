import type {
  AuthResponse,
  LoginPayload,
  RegisterPayload,
  User,
} from "@/types/auth";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "";

export class AuthServiceError extends Error {
  statusCode?: number;
  fieldErrors?: Record<string, string>;

  constructor(
    message: string,
    statusCode?: number,
    fieldErrors?: Record<string, string>
  ) {
    super(message);
    this.name = "AuthServiceError";
    this.statusCode = statusCode;
    this.fieldErrors = fieldErrors;
  }
}

async function requestJson<T>(
  endpoint: string,
  options: RequestInit
): Promise<T> {
  const url = `${API_BASE_URL}${endpoint}`;

  let response: Response;
  try {
    response = await fetch(url, {
      ...options,
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
        ...(options.headers ?? {}),
      },
    });
  } catch {
    throw new AuthServiceError(
      "Unable to reach the authentication server. Please try again when the backend is connected."
    );
  }

  let data: Record<string, unknown> | null = null;
  try {
    data = (await response.json()) as Record<string, unknown>;
  } catch {
    data = null;
  }

  if (!response.ok) {
    const message =
      (typeof data?.message === "string" && data.message) ||
      `Request failed with status ${response.status}`;
    const fieldErrors =
      data?.fieldErrors && typeof data.fieldErrors === "object"
        ? (data.fieldErrors as Record<string, string>)
        : undefined;
    throw new AuthServiceError(message, response.status, fieldErrors);
  }

  return data as T;
}

export async function loginUser(payload: LoginPayload): Promise<AuthResponse> {
  return requestJson<AuthResponse>("/api/auth/login", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function registerUser(
  payload: RegisterPayload
): Promise<AuthResponse> {
  return requestJson<AuthResponse>("/api/auth/register", {
    method: "POST",
    body: JSON.stringify({
      fullName: payload.fullName,
      email: payload.email,
      phone: payload.phone,
      password: payload.password,
    }),
  });
}

export async function fetchCurrentUser(): Promise<User | null> {
  try {
    const data = await requestJson<{ user?: User } | User>("/api/auth/me", {
      method: "GET",
    });

    if (data && "user" in data && data.user) {
      return data.user;
    }
    if (data && "email" in data) {
      return data;
    }
    return null;
  } catch (error) {
    if (error instanceof AuthServiceError && error.statusCode === 401) {
      return null;
    }
    throw error;
  }
}
