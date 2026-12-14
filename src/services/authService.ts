import type {
  AuthResponse,
  BackendValidationIssue,
  LoginPayload,
  MeResponse,
  RegisterPayload,
  User,
} from "@/types/auth";

function getApiBaseUrl(): string {
  const baseUrl = process.env.NEXT_PUBLIC_API_URL;
  if (!baseUrl) {
    throw new AuthServiceError(
      "NEXT_PUBLIC_API_URL is not configured in .env.local.",
      "CONFIG_ERROR"
    );
  }
  return baseUrl.replace(/\/+$/, "");
}

export type AuthErrorKind =
  | "AUTH_ERROR"
  | "VALIDATION_ERROR"
  | "NETWORK_ERROR"
  | "CONFIG_ERROR"
  | "API_ERROR";

export class AuthServiceError extends Error {
  kind: AuthErrorKind;
  statusCode?: number;
  fieldErrors?: Record<string, string>;

  constructor(
    message: string,
    kind: AuthErrorKind = "API_ERROR",
    statusCode?: number,
    fieldErrors?: Record<string, string>
  ) {
    super(message);
    this.name = "AuthServiceError";
    this.kind = kind;
    this.statusCode = statusCode;
    this.fieldErrors = fieldErrors;
  }
}

const REQUEST_TIMEOUT_MS = 10000;

async function requestJson<T>(
  endpoint: string,
  options: RequestInit
): Promise<T> {
  const url = `${getApiBaseUrl()}${endpoint}`;
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  let response: Response;
  try {
    response = await fetch(url, {
      ...options,
      credentials: "include",
      signal: options.signal ?? controller.signal,
      headers: {
        "Content-Type": "application/json",
        ...(options.headers ?? {}),
      },
    });
  } catch (err) {
    if (err instanceof Error && err.name === "AbortError") {
      throw new AuthServiceError(
        "Authentication request timed out. Please check if the backend server is running.",
        "NETWORK_ERROR"
      );
    }
    throw new AuthServiceError(
      "Unable to reach the authentication server. Please check your connection.",
      "NETWORK_ERROR"
    );
  } finally {
    clearTimeout(timeoutId);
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

    const fieldErrors: Record<string, string> = {};
    if (Array.isArray(data?.errors)) {
      for (const issue of data.errors as BackendValidationIssue[]) {
        if (issue?.path && issue?.message) {
          fieldErrors[issue.path] = issue.message;
        }
      }
    }

    const kind: AuthErrorKind =
      response.status === 401 || response.status === 403
        ? "AUTH_ERROR"
        : response.status === 400
          ? "VALIDATION_ERROR"
          : "API_ERROR";

    throw new AuthServiceError(
      message,
      kind,
      response.status,
      Object.keys(fieldErrors).length > 0 ? fieldErrors : undefined
    );
  }

  return data as T;
}

export async function registerUser(
  payload: RegisterPayload
): Promise<AuthResponse> {
  return requestJson<AuthResponse>("/auth/register", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function loginUser(payload: LoginPayload): Promise<AuthResponse> {
  return requestJson<AuthResponse>("/auth/login", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function fetchCurrentUser(): Promise<User | null> {
  try {
    const res = await requestJson<MeResponse>("/auth/me", {
      method: "GET",
    });
    return res.data.user;
  } catch (error) {
    if (error instanceof AuthServiceError && error.statusCode === 401) {
      return null;
    }
    throw error;
  }
}

export async function logoutUser(): Promise<void> {
  await requestJson<{ success: boolean; message?: string }>("/auth/logout", {
    method: "POST",
  });
}
