"use client";

import { use, useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  ArrowLeft,
  Save,
  Loader2,
  Plus,
  Trash2,
  Check,
  Lock,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { api, apiCall } from "@/lib/api";
import { usePlanGate } from "@/lib/usePlanGate";
import { ImageUpload } from "@/components/uploads";
import { UpgradeDialog } from "@/components/billing";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import type { Card as CardType, ProfileData, StyleData } from "@/types";

// ==== Schema ====
const editProfileSchema = z.object({
  displayName: z.string().min(1, "Display name is required").max(100),
  title: z.string().max(100).optional().or(z.literal("")),
  bio: z.string().max(1000).optional().or(z.literal("")),
  email: z.string().email("Valid email required"),
  phone: z.string().max(20).optional().or(z.literal("")),
  website: z.string().url("Enter a valid URL").optional().or(z.literal("")),
  location: z.string().max(100).optional().or(z.literal("")),
  company: z.string().max(100).optional().or(z.literal("")),
});

type EditProfileFormData = z.infer<typeof editProfileSchema>;

// Constants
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

export default function EditCardPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const queryClient = useQueryClient();
  const { isPro, promptUpgrade, upgradeReason, closeUpgradeDialog } =
    usePlanGate();

  const [profileImage, setProfileImage] = useState<string | undefined>();
  const [socialLinks, setSocialLinks] = useState<
    { platform: string; url: string }[]
  >([]);
  const [portfolioItems, setPortfolioItems] = useState<
    { title: string; description: string; url: string; image?: string }[]
  >([]);
  const [styleData, setStyleData] = useState<StyleData>({
    colorPalette: "default",
    fontFamily: "inter",
    spacingPreset: "comfortable",
  });
  const [slug, setSlug] = useState("");
  const [slugAvailable, setSlugAvailable] = useState<boolean | null>(null);
  const [slugChecking, setSlugChecking] = useState(false);
  const [originalSlug, setOriginalSlug] = useState("");

  // Fetch card
  const {
    data: card,
    isLoading,
    error,
  } = useQuery<CardType>({
    queryKey: ["cards", id],
    queryFn: () => apiCall(api.get(`/cards/${id}`)),
  });

  // Profile form
  const form = useForm<EditProfileFormData>({
    resolver: zodResolver(editProfileSchema),
    defaultValues: {
      displayName: "",
      title: "",
      bio: "",
      email: "",
      phone: "",
      website: "",
      location: "",
      company: "",
    },
  });

  // Populate form with card data
  useEffect(() => {
    if (card) {
      const profile = card.profileData as ProfileData;
      form.reset({
        displayName: profile.displayName || "",
        title: profile.title || "",
        bio: profile.bio || "",
        email: profile.email || "",
        phone: profile.phone || "",
        website: profile.website || "",
        location: profile.location || "",
        company: profile.company || "",
      });
      setSocialLinks(
        (profile.socialLinks || []).map((s) => ({
          platform: s.platform,
          url: s.url,
        })),
      );
      setPortfolioItems(
        (profile.portfolioItems || []).map((p) => ({
          title: p.title,
          description: p.description || "",
          url: p.url || "",
          image: p.image,
        })),
      );
      setProfileImage(profile.profileImage);
      if (card.styleData) {
        setStyleData(card.styleData);
      }
      setSlug(card.slug);
      setOriginalSlug(card.slug);
    }
  }, [card, form]);

  // Update mutation
  const updateMutation = useMutation({
    mutationFn: (data: Record<string, unknown>) =>
      apiCall(api.put(`/cards/${id}`, data)),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["cards"] });
      toast.success("Card updated successfully!");
      router.push(`/cards/${id}`);
    },
    onError: (err: Error) => toast.error(err.message),
  });

  // Check slug
  const checkSlug = async (value: string) => {
    if (value === originalSlug) {
      setSlugAvailable(true);
      return;
    }
    if (value.length < 3) {
      setSlugAvailable(null);
      return;
    }
    setSlugChecking(true);
    try {
      const result = await apiCall<{ available: boolean }>(
        api.get(`/cards/check-slug/${value}`),
      );
      setSlugAvailable(result.available);
    } catch {
      setSlugAvailable(null);
    } finally {
      setSlugChecking(false);
    }
  };

  // Handle save
  const handleSave = async () => {
    const valid = await form.trigger();
    if (!valid) {
      toast.error("Please fix the form errors before saving");
      return;
    }

    const profileValues = form.getValues();

    // Strip empty strings to undefined so server validation passes
    const profileData: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(profileValues)) {
      profileData[key] = value === "" ? undefined : value;
    }

    if (profileImage) profileData.profileImage = profileImage;
    profileData.socialLinks = socialLinks.filter((s) => s.platform && s.url);
    profileData.portfolioItems = portfolioItems
      .filter((p) => p.title)
      .map((p) => ({
        title: p.title,
        description: p.description || undefined,
        url: p.url || undefined,
        image: p.image || undefined,
      }));

    const payload: Record<string, unknown> = { profileData, styleData };
    if (slug !== originalSlug) {
      payload.slug = slug;
    }

    updateMutation.mutate(payload);
  };

  if (isLoading) {
    return (
      <div className="max-w-3xl mx-auto space-y-6">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (error || !card) {
    return (
      <div className="max-w-3xl mx-auto">
        <Card className="text-center py-12">
          <CardHeader>
            <CardTitle className="text-red-600">Card not found</CardTitle>
          </CardHeader>
          <CardContent>
            <Button onClick={() => router.push("/cards")}>
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Cards
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => router.push(`/cards/${id}`)}
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">
              Edit Card
            </h1>
            <p className="text-sm text-zinc-500">/p/{card.slug}</p>
          </div>
        </div>
        <Button onClick={handleSave} disabled={updateMutation.isPending}>
          {updateMutation.isPending ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <Save className="mr-2 h-4 w-4" />
          )}
          Save Changes
        </Button>
      </div>

      <Tabs defaultValue="profile" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="profile">Profile</TabsTrigger>
          <TabsTrigger value="style">Style</TabsTrigger>
          <TabsTrigger value="settings">Settings</TabsTrigger>
        </TabsList>

        {/* Profile Tab */}
        <TabsContent value="profile" className="space-y-6">
          {/* Profile Image */}
          <Card>
            <CardHeader>
              <CardTitle>Profile Photo</CardTitle>
            </CardHeader>
            <CardContent>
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
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Basic Information</CardTitle>
            </CardHeader>
            <CardContent>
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
                            <Input
                              placeholder="https://example.com"
                              {...field}
                            />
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
            </CardContent>
          </Card>

          {/* Social Links */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Social Links</CardTitle>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    setSocialLinks([...socialLinks, { platform: "", url: "" }])
                  }
                  disabled={socialLinks.length >= 10}
                >
                  <Plus className="mr-1 h-3 w-3" />
                  Add
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              {socialLinks.length === 0 && (
                <p className="text-sm text-zinc-500">No social links yet</p>
              )}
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
            </CardContent>
          </Card>

          {/* Portfolio Items */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Portfolio Items</CardTitle>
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
                  Add
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              {portfolioItems.length === 0 && (
                <p className="text-sm text-zinc-500">No portfolio items yet</p>
              )}
              {portfolioItems.map((item, i) => (
                <div key={i} className="p-3 border rounded-lg space-y-2">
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
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Style Tab */}
        <TabsContent value="style" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Color Palette</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-3 sm:grid-cols-3">
                {COLOR_PALETTES.map((palette) => {
                  const isLocked = palette.pro && !isPro;
                  return (
                    <div
                      key={palette.id}
                      className={cn(
                        "relative cursor-pointer p-4 rounded-lg border transition-all",
                        styleData.colorPalette === palette.id &&
                          "ring-2 ring-violet-600 border-violet-300",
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
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Font Family</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-3 sm:grid-cols-3">
                {FONT_FAMILIES.map((font) => {
                  const isLocked = font.pro && !isPro;
                  return (
                    <div
                      key={font.id}
                      className={cn(
                        "relative cursor-pointer p-4 rounded-lg border transition-all",
                        styleData.fontFamily === font.id &&
                          "ring-2 ring-violet-600 border-violet-300",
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
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Spacing</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-3 sm:grid-cols-3">
                {SPACING_PRESETS.map((s) => {
                  const isLocked = s.pro && !isPro;
                  return (
                    <div
                      key={s.id}
                      className={cn(
                        "relative cursor-pointer p-4 rounded-lg border transition-all",
                        styleData.spacingPreset === s.id &&
                          "ring-2 ring-violet-600 border-violet-300",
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
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Settings Tab */}
        <TabsContent value="settings" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Card URL</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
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
              {slugAvailable === true && slug !== originalSlug && (
                <p className="text-sm text-green-600 flex items-center gap-1">
                  <Check className="h-4 w-4" /> This slug is available!
                </p>
              )}
              {slugAvailable === false && (
                <p className="text-sm text-red-600">
                  This slug is already taken.
                </p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Card Info</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-zinc-500">Template</span>
                <span className="font-medium">
                  {card.template?.name || "Unknown"}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500">Status</span>
                <span className="font-medium">{card.status}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500">Created</span>
                <span className="font-medium">
                  {new Date(card.createdAt).toLocaleDateString()}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500">Last Updated</span>
                <span className="font-medium">
                  {new Date(card.updatedAt).toLocaleDateString()}
                </span>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Upgrade Dialog (overlay, no navigation) */}
      <UpgradeDialog
        open={!!upgradeReason}
        onClose={closeUpgradeDialog}
        reason={upgradeReason}
      />
    </div>
  );
}
