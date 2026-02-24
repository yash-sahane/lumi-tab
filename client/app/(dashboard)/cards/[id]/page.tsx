"use client";

import { use } from "react";
import { useRouter } from "next/navigation";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  ArrowLeft,
  Pencil,
  Globe,
  GlobeLock,
  Copy,
  Trash2,
  ExternalLink,
  Loader2,
  Mail,
  Phone,
  MapPin,
  Building2,
  LinkIcon,
  BarChart3,
  QrCode,
} from "lucide-react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { api, apiCall } from "@/lib/api";
import { toast } from "sonner";
import { useState } from "react";
import type { Card as CardType, CardStatus, ProfileData } from "@/types";
import { QRPreview } from "@/components/qr";

export default function CardDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const queryClient = useQueryClient();
  const [showDelete, setShowDelete] = useState(false);

  // Fetch card
  const {
    data: card,
    isLoading,
    error,
  } = useQuery<CardType>({
    queryKey: ["cards", id],
    queryFn: () => apiCall(api.get(`/cards/${id}`)),
  });

  // Publish
  const publishMutation = useMutation({
    mutationFn: () => apiCall(api.post(`/cards/${id}/publish`)),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["cards"] });
      toast.success("Card published!");
    },
    onError: (err: Error) => toast.error(err.message),
  });

  // Unpublish
  const unpublishMutation = useMutation({
    mutationFn: () => apiCall(api.post(`/cards/${id}/unpublish`)),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["cards"] });
      toast.success("Card unpublished");
    },
    onError: (err: Error) => toast.error(err.message),
  });

  // Clone
  const cloneMutation = useMutation({
    mutationFn: () => apiCall(api.post(`/cards/${id}/clone`)),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["cards"] });
      toast.success("Card cloned!");
      router.push("/cards");
    },
    onError: (err: Error) => toast.error(err.message),
  });

  // Delete
  const deleteMutation = useMutation({
    mutationFn: () => apiCall(api.delete(`/cards/${id}`)),
    onSuccess: () => {
      toast.success("Card deleted");
      router.push("/cards");
    },
    onError: (err: Error) => toast.error(err.message),
  });

  if (isLoading) {
    return (
      <div className="max-w-3xl mx-auto space-y-6">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-64 w-full" />
        <Skeleton className="h-40 w-full" />
      </div>
    );
  }

  if (error || !card) {
    return (
      <div className="max-w-3xl mx-auto">
        <Card className="text-center py-12">
          <CardHeader>
            <CardTitle className="text-red-600">Card not found</CardTitle>
            <CardDescription>
              {(error as Error)?.message || "This card does not exist"}
            </CardDescription>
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

  const profile = card.profileData as ProfileData;

  const getStatusBadge = (status: CardStatus) => {
    switch (status) {
      case "PUBLISHED":
        return (
          <Badge className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400">
            Published
          </Badge>
        );
      case "DRAFT":
        return <Badge variant="secondary">Draft</Badge>;
      case "UNPUBLISHED":
        return <Badge variant="outline">Unpublished</Badge>;
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => router.push("/cards")}
        >
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">
              {profile.displayName || "Untitled Card"}
            </h1>
            {getStatusBadge(card.status)}
          </div>
          <p className="text-sm text-zinc-500 mt-1">
            /p/{card.slug} · Created{" "}
            {new Date(card.createdAt).toLocaleDateString()}
          </p>
        </div>
      </div>

      {/* Actions Bar */}
      <div className="flex flex-wrap gap-2">
        <Button onClick={() => router.push(`/cards/${id}/edit`)}>
          <Pencil className="mr-2 h-4 w-4" />
          Edit
        </Button>
        {card.status === "PUBLISHED" ? (
          <>
            <Button
              variant="outline"
              onClick={() => unpublishMutation.mutate()}
              disabled={unpublishMutation.isPending}
            >
              <GlobeLock className="mr-2 h-4 w-4" />
              Unpublish
            </Button>
            <Button variant="outline" asChild>
              <a
                href={`/p/${card.slug}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                <ExternalLink className="mr-2 h-4 w-4" />
                View Live
              </a>
            </Button>
          </>
        ) : (
          <Button
            variant="outline"
            onClick={() => publishMutation.mutate()}
            disabled={publishMutation.isPending}
          >
            <Globe className="mr-2 h-4 w-4" />
            Publish
          </Button>
        )}
        <Button
          variant="outline"
          onClick={() => router.push(`/dashboard/analytics/${id}`)}
        >
          <BarChart3 className="mr-2 h-4 w-4" />
          Analytics
        </Button>
        <Button
          variant="outline"
          onClick={() => cloneMutation.mutate()}
          disabled={cloneMutation.isPending}
        >
          <Copy className="mr-2 h-4 w-4" />
          Clone
        </Button>
        <Button
          variant="outline"
          className="text-red-600 hover:text-red-700"
          onClick={() => setShowDelete(true)}
        >
          <Trash2 className="mr-2 h-4 w-4" />
          Delete
        </Button>
      </div>

      {/* QR Code Section */}
      {card.status === "PUBLISHED" ? (
        <QRPreview
          cardId={card.id}
          slug={card.slug}
          qrCodeUrl={card.qrCodeUrl}
          logoUrl={profile.profileImage}
        />
      ) : (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <QrCode className="h-5 w-5" />
              QR Code
            </CardTitle>
            <CardDescription>
              Publish your card to generate a QR code
            </CardDescription>
          </CardHeader>
        </Card>
      )}

      {/* Profile Information */}
      <Card>
        <CardHeader>
          <CardTitle>Profile Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {profile.profileImage && (
            <div className="flex items-center gap-4">
              <div className="relative h-20 w-20 rounded-full overflow-hidden border">
                <Image
                  src={profile.profileImage}
                  alt={profile.displayName}
                  fill
                  className="object-cover"
                  sizes="80px"
                />
              </div>
            </div>
          )}
          {profile.title && (
            <div>
              <span className="text-sm text-zinc-500">Title</span>
              <p className="font-medium">{profile.title}</p>
            </div>
          )}
          {profile.bio && (
            <div>
              <span className="text-sm text-zinc-500">Bio</span>
              <p className="text-sm mt-1">{profile.bio}</p>
            </div>
          )}

          <Separator />

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="flex items-center gap-2 text-sm">
              <Mail className="h-4 w-4 text-zinc-400" />
              <span>{profile.email}</span>
            </div>
            {profile.phone && (
              <div className="flex items-center gap-2 text-sm">
                <Phone className="h-4 w-4 text-zinc-400" />
                <span>{profile.phone}</span>
              </div>
            )}
            {profile.location && (
              <div className="flex items-center gap-2 text-sm">
                <MapPin className="h-4 w-4 text-zinc-400" />
                <span>{profile.location}</span>
              </div>
            )}
            {profile.company && (
              <div className="flex items-center gap-2 text-sm">
                <Building2 className="h-4 w-4 text-zinc-400" />
                <span>{profile.company}</span>
              </div>
            )}
            {profile.website && (
              <div className="flex items-center gap-2 text-sm">
                <LinkIcon className="h-4 w-4 text-zinc-400" />
                <a
                  href={profile.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-violet-600 hover:underline"
                >
                  {profile.website}
                </a>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Social Links */}
      {profile.socialLinks && profile.socialLinks.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Social Links</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-2 sm:grid-cols-2">
              {profile.socialLinks.map((link, i) => (
                <a
                  key={i}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 text-sm p-2 rounded-md hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
                >
                  <Badge variant="secondary" className="text-xs">
                    {link.platform}
                  </Badge>
                  <span className="truncate text-violet-600">{link.url}</span>
                </a>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Portfolio Items */}
      {profile.portfolioItems && profile.portfolioItems.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Portfolio</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {profile.portfolioItems.map((item, i) => (
                <div key={i} className="p-3 border rounded-lg">
                  {item.image && (
                    <div className="relative aspect-video w-full rounded-md overflow-hidden mb-2">
                      <Image
                        src={item.image}
                        alt={item.title}
                        fill
                        className="object-cover"
                        sizes="(max-width: 768px) 100vw, 50vw"
                      />
                    </div>
                  )}
                  <h4 className="font-medium">{item.title}</h4>
                  {item.description && (
                    <p className="text-sm text-zinc-500 mt-1">
                      {item.description}
                    </p>
                  )}
                  {item.url && (
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm text-violet-600 hover:underline mt-1 inline-block"
                    >
                      View project →
                    </a>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Style & Template Info */}
      <Card>
        <CardHeader>
          <CardTitle>Template & Style</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-zinc-500">Template</span>
            <span className="font-medium">
              {card.template?.name || "Unknown"}
            </span>
          </div>
          {card.styleData && (
            <>
              <div className="flex justify-between">
                <span className="text-zinc-500">Color Palette</span>
                <span className="font-medium capitalize">
                  {card.styleData.colorPalette}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500">Font Family</span>
                <span className="font-medium capitalize">
                  {card.styleData.fontFamily}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500">Spacing</span>
                <span className="font-medium capitalize">
                  {card.styleData.spacingPreset}
                </span>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* Delete Dialog */}
      <Dialog open={showDelete} onOpenChange={setShowDelete}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Card</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete &quot;{profile.displayName}&quot;?
              This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDelete(false)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={() => deleteMutation.mutate()}
              disabled={deleteMutation.isPending}
            >
              {deleteMutation.isPending && (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              )}
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
