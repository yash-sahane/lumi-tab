"use client";

import { useState, useCallback, useRef } from "react";
import Image from "next/image";
import { Upload, X, Loader2, ImageIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface ImageUploadProps {
  value?: string;
  onChange: (url: string | undefined) => void;
  type?: "profile" | "portfolio" | "attachment";
  maxSizeMB?: number;
  className?: string;
  aspectRatio?: "square" | "video" | "auto";
  placeholder?: string;
  disabled?: boolean;
}

const ALLOWED_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/svg+xml",
];

export function ImageUpload({
  value,
  onChange,
  type = "profile",
  maxSizeMB = 2,
  className,
  aspectRatio = "square",
  placeholder = "Click or drag to upload",
  disabled = false,
}: ImageUploadProps) {
  const [isUploading, setIsUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const validateFile = (file: File): string | null => {
    if (!ALLOWED_TYPES.includes(file.type)) {
      return "Invalid file type. Allowed: JPEG, PNG, WebP, GIF, SVG";
    }
    if (file.size > maxSizeMB * 1024 * 1024) {
      return `File too large. Max: ${maxSizeMB}MB`;
    }
    return null;
  };

  const handleUpload = useCallback(
    async (file: File) => {
      const error = validateFile(file);
      if (error) {
        toast.error(error);
        return;
      }

      setIsUploading(true);
      setProgress(0);

      try {
        const formData = new FormData();
        formData.append("image", file);
        formData.append("type", type);

        const response = await api.post("/uploads/image", formData, {
          headers: { "Content-Type": "multipart/form-data" },
          onUploadProgress: (event) => {
            if (event.total) {
              setProgress(Math.round((event.loaded * 100) / event.total));
            }
          },
        });

        const imageUrl = response.data.data.secureUrl;
        onChange(imageUrl);
        toast.success("Image uploaded");
      } catch (err: unknown) {
        const msg =
          err && typeof err === "object" && "response" in err
            ? (
                err as {
                  response?: { data?: { error?: { message?: string } } };
                }
              ).response?.data?.error?.message || "Upload failed"
            : "Upload failed";
        toast.error(msg);
      } finally {
        setIsUploading(false);
        setProgress(0);
      }
    },
    [onChange, type, maxSizeMB],
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      if (disabled || isUploading) return;
      const file = e.dataTransfer.files[0];
      if (file) handleUpload(file);
    },
    [handleUpload, disabled, isUploading],
  );

  const handleDragOver = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      if (!disabled && !isUploading) setIsDragging(true);
    },
    [disabled, isUploading],
  );

  const handleDragLeave = useCallback(() => {
    setIsDragging(false);
  }, []);

  const handleFileSelect = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) handleUpload(file);
      // Reset input so same file can be re-selected
      e.target.value = "";
    },
    [handleUpload],
  );

  const handleRemove = useCallback(() => {
    onChange(undefined);
  }, [onChange]);

  const aspectClass =
    aspectRatio === "square"
      ? "aspect-square"
      : aspectRatio === "video"
        ? "aspect-video"
        : "min-h-32";

  return (
    <div className={cn("relative", className)}>
      {value ? (
        // Preview
        <div
          className={cn(
            "relative group rounded-lg overflow-hidden border",
            aspectClass,
          )}
        >
          <Image
            src={value}
            alt="Upload preview"
            fill
            className="object-cover"
            sizes="(max-width: 200px) 100vw, 200px"
          />
          {!disabled && (
            <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => inputRef.current?.click()}
                disabled={isUploading}
              >
                Replace
              </Button>
              <Button
                variant="destructive"
                size="sm"
                onClick={handleRemove}
                disabled={isUploading}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          )}
        </div>
      ) : (
        // Upload zone
        <div
          className={cn(
            "flex flex-col items-center justify-center rounded-lg border-2 border-dashed cursor-pointer transition-colors",
            aspectClass,
            isDragging
              ? "border-violet-500 bg-violet-50 dark:bg-violet-950/20"
              : "border-zinc-300 dark:border-zinc-700 hover:border-violet-400 dark:hover:border-violet-600",
            (disabled || isUploading) && "opacity-50 cursor-not-allowed",
          )}
          onClick={() => !disabled && !isUploading && inputRef.current?.click()}
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
        >
          {isUploading ? (
            <div className="flex flex-col items-center gap-2 p-4">
              <Loader2 className="h-8 w-8 animate-spin text-violet-500" />
              <p className="text-sm text-zinc-500">{progress}%</p>
              <div className="w-full max-w-30 h-1.5 bg-zinc-200 dark:bg-zinc-700 rounded-full overflow-hidden">
                <div
                  className="h-full bg-violet-500 rounded-full transition-all"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-2 p-4">
              {type === "profile" ? (
                <ImageIcon className="h-8 w-8 text-zinc-400" />
              ) : (
                <Upload className="h-8 w-8 text-zinc-400" />
              )}
              <p className="text-sm text-zinc-500 text-center">{placeholder}</p>
              <p className="text-xs text-zinc-400">
                JPEG, PNG, WebP, GIF · Max {maxSizeMB}MB
              </p>
            </div>
          )}
        </div>
      )}

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif,image/svg+xml"
        onChange={handleFileSelect}
        className="hidden"
        disabled={disabled || isUploading}
      />
    </div>
  );
}
