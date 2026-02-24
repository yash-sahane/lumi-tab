"use client";

import { useState, useCallback, useRef } from "react";
import Image from "next/image";
import { Upload, X, Loader2, Plus, GripVertical } from "lucide-react";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface GalleryImage {
  url: string;
  publicId?: string;
}

interface ImageGalleryProps {
  images: GalleryImage[];
  onChange: (images: GalleryImage[]) => void;
  maxImages?: number;
  maxSizeMB?: number;
  className?: string;
  disabled?: boolean;
}

const ALLOWED_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/svg+xml",
];

export function ImageGallery({
  images,
  onChange,
  maxImages = 20,
  maxSizeMB = 10,
  className,
  disabled = false,
}: ImageGalleryProps) {
  const [uploadingCount, setUploadingCount] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const validateFile = (file: File): string | null => {
    if (!ALLOWED_TYPES.includes(file.type)) {
      return `${file.name}: Invalid file type`;
    }
    if (file.size > maxSizeMB * 1024 * 1024) {
      return `${file.name}: File too large (max ${maxSizeMB}MB)`;
    }
    return null;
  };

  const handleUpload = useCallback(
    async (files: File[]) => {
      const remaining = maxImages - images.length;
      if (remaining <= 0) {
        toast.error(`Maximum ${maxImages} images allowed`);
        return;
      }

      const filesToUpload = files.slice(0, remaining);
      if (filesToUpload.length < files.length) {
        toast.warning(
          `Only uploading ${filesToUpload.length} of ${files.length} files (limit: ${maxImages})`,
        );
      }

      // Validate all files
      for (const file of filesToUpload) {
        const error = validateFile(file);
        if (error) {
          toast.error(error);
          return;
        }
      }

      setUploadingCount(filesToUpload.length);

      try {
        if (filesToUpload.length === 1) {
          // Single upload
          const formData = new FormData();
          formData.append("image", filesToUpload[0]);
          formData.append("type", "portfolio");

          const response = await api.post("/uploads/image", formData, {
            headers: { "Content-Type": "multipart/form-data" },
          });

          const data = response.data.data;
          onChange([
            ...images,
            { url: data.secureUrl, publicId: data.publicId },
          ]);
          toast.success("Image uploaded");
        } else {
          // Multiple upload
          const formData = new FormData();
          for (const file of filesToUpload) {
            formData.append("images", file);
          }
          formData.append("type", "portfolio");

          const response = await api.post("/uploads/images", formData, {
            headers: { "Content-Type": "multipart/form-data" },
          });

          const uploaded = (
            response.data.data as Array<{ secureUrl: string; publicId: string }>
          ).map((d) => ({
            url: d.secureUrl,
            publicId: d.publicId,
          }));

          onChange([...images, ...uploaded]);
          toast.success(`${uploaded.length} image(s) uploaded`);
        }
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
        setUploadingCount(0);
      }
    },
    [images, onChange, maxImages, maxSizeMB],
  );

  const handleRemove = useCallback(
    async (index: number) => {
      const image = images[index];

      // Try to delete from Cloudinary
      if (image.publicId) {
        try {
          await api.delete("/uploads/image", {
            data: { publicId: image.publicId },
          });
        } catch {
          // Best effort — still remove from gallery
        }
      }

      const updated = images.filter((_, i) => i !== index);
      onChange(updated);
    },
    [images, onChange],
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      if (disabled || uploadingCount > 0) return;
      const files = Array.from(e.dataTransfer.files).filter((f) =>
        f.type.startsWith("image/"),
      );
      if (files.length > 0) handleUpload(files);
    },
    [handleUpload, disabled, uploadingCount],
  );

  const handleDragOver = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      if (!disabled && uploadingCount === 0) setIsDragging(true);
    },
    [disabled, uploadingCount],
  );

  const handleDragLeave = useCallback(() => {
    setIsDragging(false);
  }, []);

  const handleFileSelect = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const files = Array.from(e.target.files || []);
      if (files.length > 0) handleUpload(files);
      e.target.value = "";
    },
    [handleUpload],
  );

  const isUploading = uploadingCount > 0;
  const canAdd = images.length < maxImages && !disabled;

  return (
    <div className={cn("space-y-3", className)}>
      {/* Image Grid */}
      {images.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
          {images.map((image, i) => (
            <div
              key={i}
              className="relative group aspect-video rounded-lg overflow-hidden border bg-zinc-50 dark:bg-zinc-900"
            >
              <Image
                src={image.url}
                alt={`Gallery image ${i + 1}`}
                fill
                className="object-cover"
                sizes="(max-width: 768px) 50vw, 25vw"
              />
              {!disabled && (
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <Button
                    variant="destructive"
                    size="icon"
                    className="h-7 w-7"
                    onClick={() => handleRemove(i)}
                  >
                    <X className="h-3.5 w-3.5" />
                  </Button>
                </div>
              )}
              <div className="absolute top-1 left-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <GripVertical className="h-4 w-4 text-white drop-shadow-md" />
              </div>
            </div>
          ))}

          {/* Add more button (inline) */}
          {canAdd && !isUploading && (
            <div
              className="flex flex-col items-center justify-center aspect-video rounded-lg border-2 border-dashed border-zinc-300 dark:border-zinc-700 hover:border-violet-400 dark:hover:border-violet-600 cursor-pointer transition-colors"
              onClick={() => inputRef.current?.click()}
            >
              <Plus className="h-6 w-6 text-zinc-400" />
              <p className="text-xs text-zinc-400 mt-1">Add more</p>
            </div>
          )}
        </div>
      )}

      {/* Drop zone (shown when no images or for adding) */}
      {images.length === 0 && (
        <div
          className={cn(
            "flex flex-col items-center justify-center rounded-lg border-2 border-dashed p-8 cursor-pointer transition-colors",
            isDragging
              ? "border-violet-500 bg-violet-50 dark:bg-violet-950/20"
              : "border-zinc-300 dark:border-zinc-700 hover:border-violet-400 dark:hover:border-violet-600",
            (disabled || isUploading) && "opacity-50 cursor-not-allowed",
          )}
          onClick={() => canAdd && !isUploading && inputRef.current?.click()}
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
        >
          {isUploading ? (
            <div className="flex flex-col items-center gap-2">
              <Loader2 className="h-8 w-8 animate-spin text-violet-500" />
              <p className="text-sm text-zinc-500">
                Uploading {uploadingCount} image(s)...
              </p>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-2">
              <Upload className="h-8 w-8 text-zinc-400" />
              <p className="text-sm text-zinc-500">
                Drop images here or click to browse
              </p>
              <p className="text-xs text-zinc-400">
                JPEG, PNG, WebP, GIF · Max {maxSizeMB}MB each · {maxImages} max
              </p>
            </div>
          )}
        </div>
      )}

      {/* Counter */}
      <p className="text-xs text-zinc-400 text-right">
        {images.length}/{maxImages} images
      </p>

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif,image/svg+xml"
        multiple
        onChange={handleFileSelect}
        className="hidden"
        disabled={disabled || isUploading}
      />
    </div>
  );
}
