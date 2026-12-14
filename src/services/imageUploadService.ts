import { AuthServiceError, type AuthErrorKind } from "@/services/authService";

export const MAX_IMAGE_SIZE_BYTES = 32 * 1024 * 1024; // 32 MB

export const ALLOWED_IMAGE_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/bmp",
] as const;

export function validateImageFile(file: File): string | null {
  if (
    !ALLOWED_IMAGE_MIME_TYPES.includes(
      file.type as (typeof ALLOWED_IMAGE_MIME_TYPES)[number]
    )
  ) {
    return "Unsupported image format. Please choose a JPEG, PNG, WebP, GIF, or BMP file.";
  }

  if (file.size <= 0) {
    return "Selected file is empty.";
  }

  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    return "Image exceeds the 32 MB maximum size limit.";
  }

  return null;
}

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

interface UploadImageResponse {
  success: boolean;
  message?: string;
  data?: {
    url?: string;
    displayUrl?: string;
    imageName?: string;
  };
}

export async function uploadAdminImage(file: File): Promise<string> {
  const validationError = validateImageFile(file);
  if (validationError) {
    throw new AuthServiceError(validationError, "VALIDATION_ERROR", 400);
  }

  const formData = new FormData();
  formData.append("image", file);

  const url = `${getApiBaseUrl()}/admin/upload-image`;

  let response: Response;
  try {
    response = await fetch(url, {
      method: "POST",
      credentials: "include",
      body: formData,
    });
  } catch {
    throw new AuthServiceError(
      "Unable to reach the image upload service. Please check your connection.",
      "NETWORK_ERROR"
    );
  }

  let payload: UploadImageResponse | Record<string, unknown> | null = null;
  try {
    payload = (await response.json()) as UploadImageResponse;
  } catch {
    payload = null;
  }

  if (!response.ok) {
    let fallbackMessage = `Image upload failed with status ${response.status}.`;
    if (response.status === 401) {
      fallbackMessage = "Your session has expired. Please sign in again.";
    } else if (response.status === 403) {
      fallbackMessage = "Administrator permissions are required to upload images.";
    } else if (response.status === 413) {
      fallbackMessage = "Image file is too large (maximum 32 MB).";
    } else if (response.status === 502 || response.status === 504) {
      fallbackMessage =
        "Image hosting provider error. Please try again shortly.";
    }

    const message =
      (typeof payload?.message === "string" && payload.message) ||
      fallbackMessage;

    const kind: AuthErrorKind =
      response.status === 401 || response.status === 403
        ? "AUTH_ERROR"
        : response.status === 400 || response.status === 413
          ? "VALIDATION_ERROR"
          : "API_ERROR";

    throw new AuthServiceError(message, kind, response.status);
  }

  const uploadedUrl = (payload as UploadImageResponse | null)?.data?.url;
  if (!uploadedUrl) {
    throw new AuthServiceError(
      "Upload succeeded but no image URL was returned by the server.",
      "API_ERROR",
      502
    );
  }

  return uploadedUrl;
}
