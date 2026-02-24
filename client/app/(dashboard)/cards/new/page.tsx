"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Image from "next/image";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Loader2,
  Lock,
  Plus,
  Trash2,
  Globe,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Skeleton } from "@/components/ui/skeleton";
import { api, apiCall } from "@/lib/api";
import { useAuthStore } from "@/stores";
import { usePlanGate } from "@/lib/usePlanGate";
import { ImageUpload } from "@/components/uploads";
import { UpgradeDialog } from "@/components/billing";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import type { Template } from "@/types";

// ==== Schemas ====
const profileFormSchema = z.object({
  displayName: z.string().min(1, "Display name is required").max(100),
  title: z.string().max(100).optional().or(z.literal("")),
  bio: z.string().max(1000).optional().or(z.literal("")),
  email: z.string().email("Valid email required"),
  phone: z.string().max(20).optional().or(z.literal("")),
  website: z.string().url("Enter a valid URL").optional().or(z.literal("")),
  location: z.string().max(100).optional().or(z.literal("")),
  company: z.string().max(100).optional().or(z.literal("")),
});

type ProfileFormData = z.infer<typeof profileFormSchema>;

// Constants
const STEPS = [
  { label: "Template", description: "Choose a template" },
  { label: "Profile", description: "Add your information" },
  { label: "Style", description: "Customize appearance" },
  { label: "Publish", description: "Set slug & publish" },
];

const SOCIAL_PLATFORMS = [
  "LinkedIn",
  "GitHub",
  "Twitter",
  "Instagram",
  "Facebook",
  "YouTube",
  "Dribbble",
  "Behance",
  "Medium",
  "Website",
];

const COLOR_PALETTES = [
  {
    id: "default",
    label: "Default",
    colors: ["#7c3aed", "#6366f1", "#06b6d4"],
    pro: false,
  },
  {
    id: "ocean",
    label: "Ocean",
    colors: ["#0ea5e9", "#3b82f6", "#6366f1"],
    pro: false,
  },
  {
    id: "sunset",
    label: "Sunset",
    colors: ["#f97316", "#ef4444", "#ec4899"],
    pro: false,
  },
  {
    id: "forest",
    label: "Forest",
    colors: ["#22c55e", "#10b981", "#14b8a6"],
    pro: true,
  },
  {
    id: "midnight",
    label: "Midnight",
    colors: ["#1e293b", "#334155", "#475569"],
    pro: true,
  },
  {
    id: "rose",
    label: "Rose",
    colors: ["#f43f5e", "#e11d48", "#be123c"],
    pro: true,
  },
];

const FONT_FAMILIES = [
  { id: "inter", label: "Inter", pro: false },
  { id: "poppins", label: "Poppins", pro: false },
  { id: "roboto", label: "Roboto", pro: false },
  { id: "playfair", label: "Playfair Display", pro: true },
  { id: "source-sans", label: "Source Sans Pro", pro: true },
  { id: "space-grotesk", label: "Space Grotesk", pro: true },
];

const SPACING_PRESETS = [
  { id: "compact", label: "Compact", pro: false },
  { id: "comfortable", label: "Comfortable", pro: false },
  { id: "spacious", label: "Spacious", pro: true },
];

export default function CreateCardPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user } = useAuthStore();
  const { canAccess, isPro, promptUpgrade, upgradeReason, closeUpgradeDialog } =
    usePlanGate();
  const [step, setStep] = useState(0);
  const [selectedTemplate, setSelectedTemplate] = useState<Template | null>(
    null,
  );
  const [profileImage, setProfileImage] = useState<string | undefined>();
  const [socialLinks, setSocialLinks] = useState<
    { platform: string; url: string }[]
  >([]);
  const [portfolioItems, setPortfolioItems] = useState<
    { title: string; description: string; url: string; image?: string }[]
  >([]);
  const [styleData, setStyleData] = useState({
    colorPalette: "default",
    fontFamily: "inter",
    spacingPreset: "comfortable",
  });
  const [slug, setSlug] = useState("");
  const [slugAvailable, setSlugAvailable] = useState<boolean | null>(null);
  const [slugChecking, setSlugChecking] = useState(false);

  // Pre-set template from query
  const preSelectedTemplateId = searchParams.get("template");

  // Fetch templates
  const { data: templates = [], isLoading: templatesLoading } = useQuery<
    Template[]
  >({
    queryKey: ["templates", "all"],
    queryFn: () => apiCall(api.get("/templates?limit=50")),
  });

  // Auto-select template from query param (supports both slug and id)
  useEffect(() => {
    if (preSelectedTemplateId && templates.length > 0 && !selectedTemplate) {
      const t = templates.find(
        (t) =>
          t.id === preSelectedTemplateId || t.slug === preSelectedTemplateId,
      );
      if (t && canAccess(t.planRequired)) {
        setSelectedTemplate(t);
        setStep(1);
      }
    }
  }, [preSelectedTemplateId, templates, selectedTemplate, canAccess]);

  // Profile form
  const form = useForm<ProfileFormData>({
    resolver: zodResolver(profileFormSchema),
    defaultValues: {
      displayName: user?.name || "",
      title: "",
      bio: "",
      email: user?.email || "",
      phone: "",
      website: "",
      location: "",
      company: "",
    },
  });

  // Create card mutation
  const createMutation = useMutation({
    mutationFn: (data: Record<string, unknown>) =>
      apiCall<{ id: string }>(api.post("/cards", data)),
    onSuccess: (card) => {
      toast.success("Card created successfully!");
      router.push(`/cards/${card.id}`);
    },
    onError: (err: Error) => toast.error(err.message),
  });

  // Check slug availability
  const checkSlug = async (value: string) => {
    if (value.length < 3) {
      setSlugAvailable(null);
      return;
    }
    setSlugChecking(true);
    try {
      const result = await apiCall<{
        available: boolean;
        suggestions?: string[];
      }>(api.get(`/cards/check-slug/${value}`));
      setSlugAvailable(result.available);
    } catch {
      setSlugAvailable(null);
    } finally {
      setSlugChecking(false);
    }
  };

  // Generate slug from display name
  const generateSlug = (name: string) => {
    return name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 50);
  };

  // Handle template selection
  const handleTemplateSelect = (template: Template) => {
    if (!canAccess(template.planRequired)) return;
    setSelectedTemplate(template);
  };

  // Handle next step
  const handleNext = async () => {
    if (step === 1) {
      // Validate profile form
      const valid = await form.trigger();
      if (!valid) return;
    }
    if (step === 3) {
      // Submit
      handleSubmit();
      return;
    }
    setStep((s) => Math.min(s + 1, STEPS.length - 1));
  };

  // Handle form submission
  const handleSubmit = () => {
    const profileValues = form.getValues();

    // Strip empty strings to undefined so server validation passes
    const cleanProfile: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(profileValues)) {
      cleanProfile[key] = value === "" ? undefined : value;
    }

    if (profileImage) cleanProfile.profileImage = profileImage;
    cleanProfile.socialLinks = socialLinks.filter((s) => s.platform && s.url);
    cleanProfile.portfolioItems = portfolioItems
      .filter((p) => p.title)
      .map((p) => ({
        title: p.title,
        description: p.description || undefined,
        url: p.url || undefined,
        image: p.image || undefined,
      }));

    createMutation.mutate({
      templateId: selectedTemplate!.id,
      slug: slug || undefined,
      profileData: cleanProfile,
      styleData,
    });
  };

  // Auto-generate slug when reaching step 3
  useEffect(() => {
    if (step === 3 && !slug) {
      const displayName = form.getValues("displayName");
      if (displayName) {
        const generated = generateSlug(displayName);
        setSlug(generated);
        checkSlug(generated);
      }
    }
  }, [step]); // eslint-disable-line react-hooks/exhaustive-deps

  const canProceed = () => {
    switch (step) {
      case 0:
        return !!selectedTemplate;
      case 1:
        return true; // Form validation on next
      case 2:
        return true; // Style always valid
      case 3:
        return slug.length >= 3 && slugAvailable !== false;
      default:
        return false;
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => router.push("/cards")}
        >
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div>
          <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">
            Create New Card
          </h1>
          <p className="text-sm text-zinc-500">
            Step {step + 1} of {STEPS.length}: {STEPS[step].description}
          </p>
        </div>
      </div>

      {/* Step Indicator */}
      <div className="flex items-center gap-2">
        {STEPS.map((s, i) => (
          <div key={i} className="flex items-center gap-2 flex-1">
            <div
              className={cn(
                "flex items-center justify-center h-8 w-8 rounded-full text-sm font-medium transition-colors shrink-0",
                i < step
                  ? "bg-violet-600 text-white"
                  : i === step
                    ? "bg-violet-100 text-violet-700 dark:bg-violet-900 dark:text-violet-200 ring-2 ring-violet-600"
                    : "bg-zinc-100 text-zinc-400 dark:bg-zinc-800",
              )}
            >
              {i < step ? <Check className="h-4 w-4" /> : i + 1}
            </div>
            <span
              className={cn(
                "text-sm hidden sm:inline",
                i === step
                  ? "font-medium text-zinc-900 dark:text-zinc-100"
                  : "text-zinc-400",
              )}
            >
              {s.label}
            </span>
            {i < STEPS.length - 1 && (
              <div
                className={cn(
                  "h-0.5 flex-1",
                  i < step ? "bg-violet-600" : "bg-zinc-200 dark:bg-zinc-800",
                )}
              />
            )}
          </div>
        ))}
      </div>

      {/* Step Content */}
      <div className="min-h-100">
        {/* Step 0: Template Selection */}
        {step === 0 && (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold">Choose a Template</h2>
            {templatesLoading ? (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {Array.from({ length: 6 }).map((_, i) => (
                  <Skeleton key={i} className="h-60 rounded-lg" />
                ))}
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {templates.map((template) => {
                  const locked = !canAccess(template.planRequired);
                  const selected = selectedTemplate?.id === template.id;
                  return (
                    <Card
                      key={template.id}
                      className={cn(
                        "relative cursor-pointer transition-all overflow-hidden",
                        selected && "ring-2 ring-violet-600",
                        locked && "opacity-60 cursor-not-allowed",
                      )}
                      onClick={() => handleTemplateSelect(template)}
                    >
                      <div className="relative h-36 bg-linear-to-br from-violet-100 to-indigo-100 dark:from-violet-950 dark:to-indigo-950">
                        {template.thumbnailUrl ? (
                          <Image
                            src={template.thumbnailUrl}
                            alt={template.name}
                            fill
                            className="object-cover"
                            unoptimized
                          />
                        ) : null}
                        {locked && (
                          <div className="absolute inset-0 flex items-center justify-center bg-black/30">
                            <Lock className="h-8 w-8 text-white" />
                          </div>
                        )}
                        {selected && (
                          <div className="absolute top-2 right-2 bg-violet-600 text-white rounded-full p-1">
                            <Check className="h-4 w-4" />
                          </div>
                        )}
                      </div>
                      <CardHeader className="pb-2 pt-3">
                        <div className="flex items-center justify-between">
                          <CardTitle className="text-sm">
                            {template.name}
                          </CardTitle>
                          {template.planRequired !== "BASIC" && (
                            <Badge
                              variant={locked ? "secondary" : "outline"}
                              className="text-xs"
                            >
                              {template.planRequired}
                            </Badge>
                          )}
                        </div>
                        {template.description && (
                          <CardDescription className="text-xs line-clamp-2">
                            {template.description}
                          </CardDescription>
                        )}
                      </CardHeader>
                    </Card>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Step 1: Profile Data */}
        {step === 1 && (
          <div className="space-y-6">
            <h2 className="text-lg font-semibold">Your Information</h2>

            {/* Profile Image */}
            <div className="space-y-2">
              <Label className="text-base font-semibold">Profile Photo</Label>
              <div className="flex items-start gap-4">
                <ImageUpload
                  value={profileImage}
                  onChange={setProfileImage}
                  type="profile"
                  maxSizeMB={isPro ? 10 : 2}
                  aspectRatio="square"
                  placeholder="Upload profile photo"
                  className="w-32"
                />
                <div className="text-sm text-zinc-500 pt-2">
                  <p>Recommended: Square image, at least 500×500px</p>
                  <p className="text-xs text-zinc-400 mt-1">
                    Max {isPro ? "10" : "2"}MB · JPEG, PNG, or WebP
                  </p>
                </div>
              </div>
            </div>

            <Separator />

            <Form {...form}>
              <form className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <FormField
                    control={form.control}
                    name="displayName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Display Name *</FormLabel>
                        <FormControl>
                          <Input placeholder="John Doe" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="title"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Professional Title</FormLabel>
                        <FormControl>
                          <Input placeholder="Software Engineer" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="bio"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Bio</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Tell visitors about yourself..."
                          className="min-h-25"
                          {...field}
                        />
                      </FormControl>
                      <FormDescription>
                        Brief description (max 1000 characters)
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <Separator />

                <div className="grid gap-4 sm:grid-cols-2">
                  <FormField
                    control={form.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Contact Email *</FormLabel>
                        <FormControl>
                          <Input type="email" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="phone"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Phone</FormLabel>
                        <FormControl>
                          <Input placeholder="+1 (555) 000-0000" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <FormField
                    control={form.control}
                    name="website"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Website</FormLabel>
                        <FormControl>
                          <Input placeholder="https://example.com" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="location"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Location</FormLabel>
                        <FormControl>
                          <Input placeholder="San Francisco, CA" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="company"
                  render={({ field }) => (
                    <FormItem className="max-w-sm">
                      <FormLabel>Company</FormLabel>
                      <FormControl>
                        <Input placeholder="Acme Inc." {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </form>
            </Form>

            <Separator />

            {/* Social Links */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label className="text-base font-semibold">Social Links</Label>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    setSocialLinks([...socialLinks, { platform: "", url: "" }])
                  }
                  disabled={socialLinks.length >= 10}
                >
                  <Plus className="mr-1 h-3 w-3" />
                  Add Link
                </Button>
              </div>
              {socialLinks.map((link, i) => (
                <div key={i} className="flex gap-2 items-start">
                  <Select
                    value={link.platform}
                    onValueChange={(val) => {
                      const updated = [...socialLinks];
                      updated[i] = { ...updated[i], platform: val };
                      setSocialLinks(updated);
                    }}
                  >
                    <SelectTrigger className="w-40">
                      <SelectValue placeholder="Platform" />
                    </SelectTrigger>
                    <SelectContent>
                      {SOCIAL_PLATFORMS.map((p) => (
                        <SelectItem key={p} value={p}>
                          {p}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Input
                    placeholder="https://..."
                    value={link.url}
                    onChange={(e) => {
                      const updated = [...socialLinks];
                      updated[i] = { ...updated[i], url: e.target.value };
                      setSocialLinks(updated);
                    }}
                    className="flex-1"
                  />
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() =>
                      setSocialLinks(socialLinks.filter((_, j) => j !== i))
                    }
                  >
                    <Trash2 className="h-4 w-4 text-red-500" />
                  </Button>
                </div>
              ))}
            </div>

            <Separator />

            {/* Portfolio Items */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label className="text-base font-semibold">
                  Portfolio Items
                </Label>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    setPortfolioItems([
                      ...portfolioItems,
                      { title: "", description: "", url: "", image: undefined },
                    ])
                  }
                  disabled={portfolioItems.length >= 20}
                >
                  <Plus className="mr-1 h-3 w-3" />
                  Add Item
                </Button>
              </div>
              {portfolioItems.map((item, i) => (
                <Card key={i} className="p-4">
                  <div className="space-y-3">
                    <div className="flex gap-2">
                      <Input
                        placeholder="Project title"
                        value={item.title}
                        onChange={(e) => {
                          const updated = [...portfolioItems];
                          updated[i] = { ...updated[i], title: e.target.value };
                          setPortfolioItems(updated);
                        }}
                        className="flex-1"
                      />
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() =>
                          setPortfolioItems(
                            portfolioItems.filter((_, j) => j !== i),
                          )
                        }
                      >
                        <Trash2 className="h-4 w-4 text-red-500" />
                      </Button>
                    </div>
                    <Input
                      placeholder="Description (optional)"
                      value={item.description}
                      onChange={(e) => {
                        const updated = [...portfolioItems];
                        updated[i] = {
                          ...updated[i],
                          description: e.target.value,
                        };
                        setPortfolioItems(updated);
                      }}
                    />
                    <Input
                      placeholder="URL (optional)"
                      value={item.url}
                      onChange={(e) => {
                        const updated = [...portfolioItems];
                        updated[i] = { ...updated[i], url: e.target.value };
                        setPortfolioItems(updated);
                      }}
                    />
                    <ImageUpload
                      value={item.image}
                      onChange={(url) => {
                        const updated = [...portfolioItems];
                        updated[i] = { ...updated[i], image: url };
                        setPortfolioItems(updated);
                      }}
                      type="portfolio"
                      maxSizeMB={isPro ? 10 : 2}
                      aspectRatio="video"
                      placeholder="Add project image (optional)"
                    />
                  </div>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* Step 2: Style Customization */}
        {step === 2 && (
          <div className="space-y-6">
            <h2 className="text-lg font-semibold">Customize Style</h2>

            {/* Color Palette */}
            <div className="space-y-3">
              <Label className="text-base font-semibold">Color Palette</Label>
              <div className="grid gap-3 sm:grid-cols-3">
                {COLOR_PALETTES.map((palette) => {
                  const isLocked = palette.pro && !isPro;
                  return (
                    <Card
                      key={palette.id}
                      className={cn(
                        "relative cursor-pointer p-4 transition-all",
                        styleData.colorPalette === palette.id &&
                          "ring-2 ring-violet-600",
                        isLocked && "opacity-60 cursor-not-allowed",
                      )}
                      onClick={() => {
                        if (isLocked) {
                          promptUpgrade("Unlock premium color palettes");
                          return;
                        }
                        setStyleData({
                          ...styleData,
                          colorPalette: palette.id,
                        });
                      }}
                    >
                      <div className="flex items-center gap-2 mb-2">
                        {palette.colors.map((c, i) => (
                          <div
                            key={i}
                            className="h-6 w-6 rounded-full"
                            style={{ backgroundColor: c }}
                          />
                        ))}
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium">
                          {palette.label}
                        </span>
                        {palette.pro && (
                          <Badge
                            variant="secondary"
                            className="text-[10px] px-1.5 py-0"
                          >
                            PRO
                          </Badge>
                        )}
                      </div>
                      {isLocked && (
                        <Lock className="absolute top-2 right-2 h-3.5 w-3.5 text-zinc-400" />
                      )}
                    </Card>
                  );
                })}
              </div>
            </div>

            <Separator />

            {/* Font Family */}
            <div className="space-y-3">
              <Label className="text-base font-semibold">Font Family</Label>
              <div className="grid gap-3 sm:grid-cols-3">
                {FONT_FAMILIES.map((font) => {
                  const isLocked = font.pro && !isPro;
                  return (
                    <Card
                      key={font.id}
                      className={cn(
                        "relative cursor-pointer p-4 transition-all",
                        styleData.fontFamily === font.id &&
                          "ring-2 ring-violet-600",
                        isLocked && "opacity-60 cursor-not-allowed",
                      )}
                      onClick={() => {
                        if (isLocked) {
                          promptUpgrade("Unlock premium fonts");
                          return;
                        }
                        setStyleData({ ...styleData, fontFamily: font.id });
                      }}
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium">
                          {font.label}
                        </span>
                        {font.pro && (
                          <Badge
                            variant="secondary"
                            className="text-[10px] px-1.5 py-0"
                          >
                            PRO
                          </Badge>
                        )}
                      </div>
                      {isLocked && (
                        <Lock className="absolute top-2 right-2 h-3.5 w-3.5 text-zinc-400" />
                      )}
                    </Card>
                  );
                })}
              </div>
            </div>

            <Separator />

            {/* Spacing */}
            <div className="space-y-3">
              <Label className="text-base font-semibold">Spacing</Label>
              <div className="grid gap-3 sm:grid-cols-3">
                {SPACING_PRESETS.map((s) => {
                  const isLocked = s.pro && !isPro;
                  return (
                    <Card
                      key={s.id}
                      className={cn(
                        "relative cursor-pointer p-4 transition-all",
                        styleData.spacingPreset === s.id &&
                          "ring-2 ring-violet-600",
                        isLocked && "opacity-60 cursor-not-allowed",
                      )}
                      onClick={() => {
                        if (isLocked) {
                          promptUpgrade("Unlock premium spacing options");
                          return;
                        }
                        setStyleData({ ...styleData, spacingPreset: s.id });
                      }}
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium">{s.label}</span>
                        {s.pro && (
                          <Badge
                            variant="secondary"
                            className="text-[10px] px-1.5 py-0"
                          >
                            PRO
                          </Badge>
                        )}
                      </div>
                      {isLocked && (
                        <Lock className="absolute top-2 right-2 h-3.5 w-3.5 text-zinc-400" />
                      )}
                    </Card>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Step 3: Slug & Publish */}
        {step === 3 && (
          <div className="space-y-6">
            <h2 className="text-lg font-semibold">Choose Your URL & Publish</h2>

            <Card className="p-6">
              <div className="space-y-4">
                <div>
                  <Label className="text-base font-semibold">Card URL</Label>
                  <p className="text-sm text-zinc-500 mt-1">
                    This is the public URL where people can view your card
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sm text-zinc-500 whitespace-nowrap">
                    lumitab.com/p/
                  </span>
                  <div className="relative flex-1">
                    <Input
                      value={slug}
                      onChange={(e) => {
                        const val = e.target.value
                          .toLowerCase()
                          .replace(/[^a-z0-9-]/g, "");
                        setSlug(val);
                        setSlugAvailable(null);
                      }}
                      onBlur={() => slug && checkSlug(slug)}
                      placeholder="your-name"
                      className={cn(
                        slugAvailable === true && "border-green-500",
                        slugAvailable === false && "border-red-500",
                      )}
                    />
                    {slugChecking && (
                      <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 animate-spin text-zinc-400" />
                    )}
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => checkSlug(slug)}
                    disabled={slug.length < 3 || slugChecking}
                  >
                    Check
                  </Button>
                </div>
                {slugAvailable === true && (
                  <p className="text-sm text-green-600 flex items-center gap-1">
                    <Check className="h-4 w-4" /> This slug is available!
                  </p>
                )}
                {slugAvailable === false && (
                  <p className="text-sm text-red-600">
                    This slug is already taken. Try another one.
                  </p>
                )}
              </div>
            </Card>

            {/* Summary */}
            <Card className="p-6">
              <h3 className="font-semibold mb-4">Summary</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-zinc-500">Template</span>
                  <span className="font-medium">{selectedTemplate?.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-zinc-500">Display Name</span>
                  <span className="font-medium">
                    {form.getValues("displayName")}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-zinc-500">Title</span>
                  <span className="font-medium">
                    {form.getValues("title") || "—"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-zinc-500">Color Palette</span>
                  <span className="font-medium capitalize">
                    {styleData.colorPalette}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-zinc-500">Social Links</span>
                  <span className="font-medium">
                    {socialLinks.filter((s) => s.platform && s.url).length}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-zinc-500">Portfolio Items</span>
                  <span className="font-medium">
                    {portfolioItems.filter((p) => p.title).length}
                  </span>
                </div>
              </div>
            </Card>
          </div>
        )}
      </div>

      {/* Navigation Buttons */}
      <div className="flex items-center justify-between pt-4 border-t">
        <Button
          variant="outline"
          onClick={() => setStep((s) => Math.max(s - 1, 0))}
          disabled={step === 0}
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back
        </Button>
        <Button
          onClick={handleNext}
          disabled={!canProceed() || createMutation.isPending}
        >
          {createMutation.isPending ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Creating...
            </>
          ) : step === STEPS.length - 1 ? (
            <>
              <Globe className="mr-2 h-4 w-4" />
              Create Card
            </>
          ) : (
            <>
              Next
              <ArrowRight className="ml-2 h-4 w-4" />
            </>
          )}
        </Button>
      </div>

      {/* Upgrade Dialog (overlay, no navigation) */}
      <UpgradeDialog
        open={!!upgradeReason}
        onClose={closeUpgradeDialog}
        reason={upgradeReason}
      />
    </div>
  );
}
