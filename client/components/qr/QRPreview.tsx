"use client";

import { useState, useCallback } from "react";
import { Download, Loader2, Palette, Image as ImageIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Badge } from "@/components/ui/badge";
import { api } from "@/lib/api";
import { toast } from "sonner";

interface QRPreviewProps {
  cardId: string;
  slug: string;
  /** Persisted Cloudinary URL (may be null for older cards) */
  qrCodeUrl?: string | null;
  /** Optional profile image URL to use as logo overlay */
  logoUrl?: string | null;
}

const PRESET_COLORS = [
  { label: "Classic", dark: "#000000", light: "#ffffff" },
  { label: "Violet", dark: "#7c3aed", light: "#f5f3ff" },
  { label: "Indigo", dark: "#4f46e5", light: "#eef2ff" },
  { label: "Blue", dark: "#2563eb", light: "#eff6ff" },
  { label: "Emerald", dark: "#059669", light: "#ecfdf5" },
  { label: "Rose", dark: "#e11d48", light: "#fff1f2" },
];

export function QRPreview({
  cardId,
  slug,
  qrCodeUrl,
  logoUrl,
}: QRPreviewProps) {
  const [darkColor, setDarkColor] = useState("#000000");
  const [lightColor, setLightColor] = useState("#ffffff");
  const [withLogo, setWithLogo] = useState(false);
  const [downloading, setDownloading] = useState<"png" | "svg" | null>(null);
  const [previewSrc, setPreviewSrc] = useState<string | null>(null);
  const [loadingPreview, setLoadingPreview] = useState(false);

  // Build QR endpoint URL with colour params
  const buildUrl = useCallback(
    (format: "png" | "svg") => {
      const params = new URLSearchParams({ format });
      if (darkColor !== "#000000") params.set("color", darkColor);
      if (lightColor !== "#ffffff") params.set("bg", lightColor);
      params.set("size", "400");
      if (withLogo && logoUrl) params.set("logo", logoUrl);
      return `/cards/${cardId}/qr?${params.toString()}`;
    },
    [cardId, darkColor, lightColor, withLogo, logoUrl],
  );

  // Refresh the inline preview
  const refreshPreview = useCallback(async () => {
    setLoadingPreview(true);
    try {
      const res = await api.get(buildUrl("png"), {
        responseType: "arraybuffer",
      });
      const blob = new Blob([res.data], { type: "image/png" });
      const url = URL.createObjectURL(blob);
      setPreviewSrc((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return url;
      });
    } catch {
      toast.error("Failed to generate QR preview");
    } finally {
      setLoadingPreview(false);
    }
  }, [buildUrl]);

  // Download handler
  const handleDownload = async (format: "png" | "svg") => {
    setDownloading(format);
    try {
      const res = await api.get(buildUrl(format), {
        responseType: "arraybuffer",
      });
      const mime = format === "svg" ? "image/svg+xml" : "image/png";
      const blob = new Blob([res.data], { type: mime });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${slug}-qr.${format}`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      toast.success(`QR downloaded as ${format.toUpperCase()}`);
    } catch {
      toast.error("Failed to download QR code");
    } finally {
      setDownloading(null);
    }
  };

  // Apply a preset
  const applyPreset = (dark: string, light: string) => {
    setDarkColor(dark);
    setLightColor(light);
    // Clear preview so user regenerates
    setPreviewSrc(null);
  };

  // Display source — prefer live preview, fall back to persisted URL, else placeholder
  const displaySrc = previewSrc || (qrCodeUrl ? qrCodeUrl : null);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          QR Code
          <Badge variant="secondary" className="text-xs font-normal">
            /p/{slug}
          </Badge>
        </CardTitle>
        <CardDescription>
          Download or customise the QR code for your portfolio
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* Preview */}
        <div className="flex justify-center">
          <div
            className="relative flex items-center justify-center rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-700 dark:bg-zinc-900"
            style={{ width: 220, height: 220 }}
          >
            {displaySrc ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={displaySrc}
                alt={`QR code for /p/${slug}`}
                className="h-full w-full object-contain"
              />
            ) : (
              <div className="flex flex-col items-center gap-2 text-zinc-400">
                <div className="grid grid-cols-3 gap-1">
                  {[...Array(9)].map((_, i) => (
                    <div
                      key={i}
                      className="h-4 w-4 rounded-sm bg-zinc-200 dark:bg-zinc-700"
                    />
                  ))}
                </div>
                <span className="text-xs">Click Preview</span>
              </div>
            )}
            {loadingPreview && (
              <div className="absolute inset-0 flex items-center justify-center rounded-xl bg-white/80 dark:bg-zinc-900/80">
                <Loader2 className="h-6 w-6 animate-spin text-violet-600" />
              </div>
            )}
          </div>
        </div>

        {/* Colour customisation */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
              Customise Colours
            </span>
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="ghost" size="sm" className="gap-1 text-xs">
                  <Palette className="h-3.5 w-3.5" />
                  Presets
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-48 p-2" align="end">
                <div className="space-y-1">
                  {PRESET_COLORS.map((p) => (
                    <button
                      key={p.label}
                      onClick={() => applyPreset(p.dark, p.light)}
                      className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-sm hover:bg-zinc-100 dark:hover:bg-zinc-800"
                    >
                      <span
                        className="inline-block h-4 w-4 rounded-full border"
                        style={{ backgroundColor: p.dark }}
                      />
                      <span
                        className="inline-block h-4 w-4 rounded-full border"
                        style={{ backgroundColor: p.light }}
                      />
                      <span>{p.label}</span>
                    </button>
                  ))}
                </div>
              </PopoverContent>
            </Popover>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="qr-dark" className="text-xs">
                Foreground
              </Label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  id="qr-dark"
                  value={darkColor}
                  onChange={(e) => setDarkColor(e.target.value)}
                  className="h-8 w-8 cursor-pointer rounded border p-0.5"
                />
                <Input
                  value={darkColor}
                  onChange={(e) => setDarkColor(e.target.value)}
                  className="h-8 font-mono text-xs"
                  maxLength={7}
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="qr-light" className="text-xs">
                Background
              </Label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  id="qr-light"
                  value={lightColor}
                  onChange={(e) => setLightColor(e.target.value)}
                  className="h-8 w-8 cursor-pointer rounded border p-0.5"
                />
                <Input
                  value={lightColor}
                  onChange={(e) => setLightColor(e.target.value)}
                  className="h-8 font-mono text-xs"
                  maxLength={7}
                />
              </div>
            </div>
          </div>

          {/* Logo branding toggle */}
          {logoUrl && (
            <div className="flex items-center justify-between rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 dark:border-zinc-700 dark:bg-zinc-800/50">
              <div className="flex items-center gap-2">
                <ImageIcon className="h-4 w-4 text-zinc-500" />
                <span className="text-sm text-zinc-700 dark:text-zinc-300">
                  Add logo to QR
                </span>
              </div>
              <Switch
                checked={withLogo}
                onCheckedChange={(checked) => {
                  setWithLogo(checked);
                  setPreviewSrc(null);
                }}
              />
            </div>
          )}

          <Button
            variant="outline"
            size="sm"
            className="w-full"
            onClick={refreshPreview}
            disabled={loadingPreview}
          >
            {loadingPreview ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : null}
            Preview QR
          </Button>
        </div>

        {/* Download buttons */}
        <div className="flex gap-3">
          <Button
            className="flex-1 gap-2"
            onClick={() => handleDownload("png")}
            disabled={downloading !== null}
          >
            {downloading === "png" ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Download className="h-4 w-4" />
            )}
            PNG
          </Button>
          <Button
            variant="outline"
            className="flex-1 gap-2"
            onClick={() => handleDownload("svg")}
            disabled={downloading !== null}
          >
            {downloading === "svg" ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Download className="h-4 w-4" />
            )}
            SVG
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
