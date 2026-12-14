"use client";

import {
  AlertCircle,
  CheckCircle2,
  ImagePlus,
  Loader2,
  RefreshCw,
  Trash2,
} from "lucide-react";
import { useId, useRef, useState } from "react";
import {
  ALLOWED_IMAGE_MIME_TYPES,
  uploadAdminImage,
  validateImageFile,
} from "@/services/imageUploadService";

interface ImageUploadProps {
  label?: string;
  previewUrl?: string;
  onUploaded: (url: string) => void;
  onRemove?: () => void;
  disabled?: boolean;
  helperText?: string;
}

export function ImageUpload({
  label = "Upload image",
  previewUrl,
  onUploaded,
  onRemove,
  disabled = false,
  helperText = "JPEG, PNG, WebP, GIF, or BMP up to 32 MB.",
}: ImageUploadProps) {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement | null>(null);

  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const isBusy = disabled || isUploading;

  const processFile = async (file: File | undefined | null) => {
    if (!file || isBusy) return;

    setErrorMessage(null);
    setSuccessMessage(null);

    const validationError = validateImageFile(file);
    if (validationError) {
      setErrorMessage(validationError);
      return;
    }

    setIsUploading(true);
    try {
      const uploadedUrl = await uploadAdminImage(file);
      onUploaded(uploadedUrl);
      setSuccessMessage("Image uploaded successfully.");
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Failed to upload image."
      );
    } finally {
      setIsUploading(false);
      if (inputRef.current) {
        inputRef.current.value = "";
      }
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    void processFile(file);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    if (isBusy) return;
    const file = e.dataTransfer.files?.[0];
    void processFile(file);
  };

  const openPicker = () => {
    if (!isBusy) {
      inputRef.current?.click();
    }
  };

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between">
        <label
          htmlFor={inputId}
          className="block text-sm font-medium text-zinc-900 dark:text-zinc-100"
        >
          {label}
        </label>
        {previewUrl && onRemove && (
          <button
            type="button"
            disabled={isBusy}
            onClick={() => {
              setErrorMessage(null);
              setSuccessMessage(null);
              onRemove();
            }}
            className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600 hover:underline disabled:opacity-50 dark:text-rose-400"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Remove</span>
          </button>
        )}
      </div>

      <input
        ref={inputRef}
        id={inputId}
        type="file"
        accept={ALLOWED_IMAGE_MIME_TYPES.join(",")}
        disabled={isBusy}
        onChange={handleFileChange}
        className="sr-only"
      />

      {previewUrl ? (
        <div className="flex flex-col gap-3 rounded-2xl border border-zinc-200 bg-stone-50 p-3 sm:flex-row sm:items-center sm:justify-between dark:border-zinc-800 dark:bg-zinc-950">
          <div className="flex items-center gap-3">
            <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-zinc-200 bg-white dark:border-zinc-700 dark:bg-zinc-900">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={previewUrl}
                alt="Uploaded preview"
                className="h-full w-full object-cover"
              />
            </div>
            <p className="max-w-xs truncate font-mono text-xs text-zinc-600 dark:text-zinc-400">
              {previewUrl}
            </p>
          </div>

          <button
            type="button"
            disabled={isBusy}
            onClick={openPicker}
            className="inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-xl border border-zinc-300 bg-white px-3.5 text-xs font-semibold text-zinc-800 transition-colors hover:bg-zinc-100 disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
          >
            {isUploading ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                <span>Uploading...</span>
              </>
            ) : (
              <>
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Replace Image</span>
              </>
            )}
          </button>
        </div>
      ) : (
        <div
          role="button"
          tabIndex={isBusy ? -1 : 0}
          aria-disabled={isBusy}
          aria-label={`${label}. ${helperText}`}
          onClick={openPicker}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              openPicker();
            }
          }}
          onDragOver={(e) => {
            e.preventDefault();
            if (!isBusy) setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-4 py-6 text-center transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 ${
            isBusy
              ? "cursor-not-allowed border-zinc-200 bg-zinc-50 opacity-60 dark:border-zinc-800 dark:bg-zinc-950"
              : isDragging
                ? "border-emerald-500 bg-emerald-50/50 dark:bg-emerald-950/20"
                : "border-zinc-300 bg-stone-50/70 hover:border-zinc-400 hover:bg-stone-100/70 dark:border-zinc-700 dark:bg-zinc-950 dark:hover:border-zinc-600"
          }`}
        >
          {isUploading ? (
            <>
              <Loader2
                className="h-7 w-7 animate-spin text-emerald-600"
                aria-hidden="true"
              />
              <p className="mt-2 text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                Uploading image to ImgBB...
              </p>
            </>
          ) : (
            <>
              <ImagePlus
                className="h-7 w-7 text-zinc-400"
                aria-hidden="true"
              />
              <p className="mt-2 text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                Click to choose a file or drag and drop
              </p>
              <p className="mt-1 text-[11px] text-zinc-500 dark:text-zinc-400">
                {helperText}
              </p>
            </>
          )}
        </div>
      )}

      {errorMessage && (
        <p
          role="alert"
          className="flex items-center gap-1.5 text-xs font-medium text-rose-600 dark:text-rose-400"
        >
          <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{errorMessage}</span>
        </p>
      )}

      {successMessage && (
        <p
          role="status"
          className="flex items-center gap-1.5 text-xs font-medium text-emerald-600 dark:text-emerald-400"
        >
          <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{successMessage}</span>
        </p>
      )}
    </div>
  );
}
