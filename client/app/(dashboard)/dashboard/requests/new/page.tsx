"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, Upload, X, Loader2, Paperclip, Send } from "lucide-react";
import { toast } from "sonner";

import { api, apiCall } from "@/lib/api";
import {
  customRequestSchema,
  type CustomRequestFormData,
} from "@/lib/validations";
import { ProtectedRoute } from "@/components/auth";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { CustomRequest } from "@/types";

interface Attachment {
  url: string;
  filename: string;
}

function NewRequestFormContent() {
  const router = useRouter();
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [isUploading, setIsUploading] = useState(false);

  const form = useForm<CustomRequestFormData>({
    resolver: zodResolver(customRequestSchema),
    defaultValues: {
      description: "",
      desiredDueDate: "",
      budget: "",
      notes: "",
    },
  });

  const submitMutation = useMutation({
    mutationFn: (data: CustomRequestFormData) => {
      const payload = {
        description: data.description,
        ...(data.desiredDueDate
          ? { desiredDueDate: new Date(data.desiredDueDate).toISOString() }
          : {}),
        ...(data.budget ? { budget: data.budget } : {}),
        ...(data.notes ? { notes: data.notes } : {}),
        ...(attachments.length > 0 ? { attachments } : {}),
      };
      return apiCall<CustomRequest>(api.post("/requests", payload));
    },
    onSuccess: () => {
      toast.success("Custom design request submitted successfully!");
      router.push("/dashboard/requests");
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to submit request");
    },
  });

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    if (attachments.length + files.length > 5) {
      toast.error("You can attach a maximum of 5 files");
      return;
    }

    setIsUploading(true);
    try {
      for (const file of Array.from(files)) {
        // Validate file size (max 10MB)
        if (file.size > 10 * 1024 * 1024) {
          toast.error(`${file.name} is too large. Maximum size is 10MB.`);
          continue;
        }

        const formData = new FormData();
        formData.append("image", file);

        const response = await api.post("/uploads/image", formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });

        if (response.data.success && response.data.data) {
          setAttachments((prev) => [
            ...prev,
            {
              url: response.data.data.url,
              filename: file.name,
            },
          ]);
        }
      }
    } catch {
      toast.error("Failed to upload file. Please try again.");
    } finally {
      setIsUploading(false);
      // Reset the input
      e.target.value = "";
    }
  };

  const removeAttachment = (index: number) => {
    setAttachments((prev) => prev.filter((_, i) => i !== index));
  };

  const onSubmit = (data: CustomRequestFormData) => {
    submitMutation.mutate(data);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => router.push("/dashboard/requests")}
        >
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            New Design Request
          </h1>
          <p className="text-muted-foreground">
            Describe your custom card design and our team will bring it to life
          </p>
        </div>
      </div>

      {/* Form */}
      <Card>
        <CardHeader>
          <CardTitle>Request Details</CardTitle>
          <CardDescription>
            Provide as much detail as possible about the design you want.
            Include brand colors, style preferences, and any reference images.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              {/* Description */}
              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Description *</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Describe the card design you want. Include details about the look, feel, colors, layout, sections needed, and any specific branding elements..."
                        className="min-h-37.5 resize-y"
                        {...field}
                      />
                    </FormControl>
                    <FormDescription>
                      {field.value?.length || 0}/2000 characters
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Budget */}
              <FormField
                control={form.control}
                name="budget"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Budget (optional)</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., ₹500 - ₹2000" {...field} />
                    </FormControl>
                    <FormDescription>
                      Your budget range for this custom design
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Desired Due Date */}
              <FormField
                control={form.control}
                name="desiredDueDate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Desired Due Date (optional)</FormLabel>
                    <FormControl>
                      <Input type="date" {...field} />
                    </FormControl>
                    <FormDescription>
                      When would you ideally need this by?
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Notes */}
              <FormField
                control={form.control}
                name="notes"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Additional Notes (optional)</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Any extra notes, brand guidelines URLs, or reference links..."
                        className="min-h-20 resize-y"
                        {...field}
                      />
                    </FormControl>
                    <FormDescription>
                      {field.value?.length || 0}/1000 characters
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Attachments */}
              <div className="space-y-3">
                <div>
                  <label className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                    Attachments (optional)
                  </label>
                  <p className="text-sm text-muted-foreground mt-1">
                    Upload reference images, brand assets, or mockups (max 5
                    files, 10MB each)
                  </p>
                </div>

                {/* Uploaded files */}
                {attachments.length > 0 && (
                  <div className="space-y-2">
                    {attachments.map((attachment, index) => (
                      <div
                        key={index}
                        className="flex items-center gap-3 rounded-md border p-3"
                      >
                        <Paperclip className="h-4 w-4 text-muted-foreground shrink-0" />
                        <span className="text-sm flex-1 truncate">
                          {attachment.filename}
                        </span>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="h-6 w-6"
                          onClick={() => removeAttachment(index)}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                )}

                {/* Upload button */}
                {attachments.length < 5 && (
                  <div>
                    <label className="cursor-pointer">
                      <input
                        type="file"
                        className="hidden"
                        accept="image/*,.pdf,.doc,.docx"
                        multiple
                        onChange={handleFileUpload}
                        disabled={isUploading}
                      />
                      <div className="flex items-center gap-2 rounded-md border border-dashed p-4 hover:border-violet-400 hover:bg-violet-50/50 dark:hover:bg-violet-950/20 transition-colors">
                        {isUploading ? (
                          <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
                        ) : (
                          <Upload className="h-5 w-5 text-muted-foreground" />
                        )}
                        <span className="text-sm text-muted-foreground">
                          {isUploading
                            ? "Uploading..."
                            : "Click to upload files"}
                        </span>
                      </div>
                    </label>
                  </div>
                )}
              </div>

              {/* Submit */}
              <div className="flex items-center gap-3 pt-4">
                <Button
                  type="submit"
                  disabled={submitMutation.isPending || isUploading}
                  className="min-w-40"
                >
                  {submitMutation.isPending ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Submitting...
                    </>
                  ) : (
                    <>
                      <Send className="mr-2 h-4 w-4" />
                      Submit Request
                    </>
                  )}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => router.push("/dashboard/requests")}
                >
                  Cancel
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}

export default function NewRequestPage() {
  return (
    <ProtectedRoute>
      <NewRequestFormContent />
    </ProtectedRoute>
  );
}
