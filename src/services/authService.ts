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
      "NEXT_PUBLIC_API_URL is not configured in .env.local."
    );
  }
  return baseUrl.replace(/\/+$/, "");
}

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
  const url = `${getApiBaseUrl()}${endpoint}`;

  let response: Response;
  try {
    response = await fetch(url, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...(options.headers ?? {}),
      },
    });
  } catch {
    throw new AuthServiceError(
      "Unable to reach the authentication server. Ensure the backend is running on http://localhost:5000."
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

    const fieldErrors: Record<string, string> = {};
    if (Array.isArray(data?.errors)) {
      for (const issue of data.errors as BackendValidationIssue[]) {
        if (issue?.path && issue?.message) {
          fieldErrors[issue.path] = issue.message;
        }
      }
    }

    throw new AuthServiceError(
      message,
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

export async function fetchCurrentUser(token: string): Promise<User> {
  const res = await requestJson<MeResponse>("/auth/me", {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return res.data.user;
}

/**
 * Clears the client-side session.
 * Note: The current backend does not issue HttpOnly cookies or expose a /auth/logout endpoint.
 */
export async function logoutUser(): Promise<void> {
  return Promise.resolve();
}
