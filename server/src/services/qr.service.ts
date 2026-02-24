import QRCode from "qrcode";
import sharp from "sharp";
import { cloudinary } from "../config";
import { env } from "../config";
import { prisma } from "../config";
import { logger } from "../utils";

// ─── Types ───────────────────────────────────────────────────────────────────

export interface QROptions {
  /** Foreground colour (hex). Default: #000000 */
  darkColor?: string;
  /** Background colour (hex). Default: #ffffff */
  lightColor?: string;
  /** Width in pixels. Default: 400 */
  width?: number;
  /** Quiet-zone size in modules. Default: 2 */
  margin?: number;
  /** Output format. Default: png */
  format?: "png" | "svg";
  /** Optional logo/branding image URL or Buffer to overlay on centre of QR */
  logoUrl?: string;
  /** Logo size as a fraction of QR width (0.15–0.30). Default: 0.22 */
  logoScale?: number;
}

const DEFAULT_OPTIONS: Required<Omit<QROptions, "logoUrl">> & {
  logoUrl?: string;
} = {
  darkColor: "#000000",
  lightColor: "#ffffff",
  width: 400,
  margin: 2,
  format: "png",
  logoScale: 0.22,
};

// ─── Service ─────────────────────────────────────────────────────────────────

class QRService {
  /**
   * Build the canonical portfolio URL for a card slug.
   */
  portfolioUrl(slug: string): string {
    return `${env.clientUrl}/p/${slug}`;
  }

  /**
   * Fetch a logo image (from URL or local path) and return it as a Buffer.
   */
  private async fetchLogo(logoUrl: string): Promise<Buffer> {
    if (logoUrl.startsWith("http://") || logoUrl.startsWith("https://")) {
      const res = await fetch(logoUrl);
      if (!res.ok) throw new Error(`Failed to fetch logo: ${res.statusText}`);
      return Buffer.from(await res.arrayBuffer());
    }
    // Assume local file path / buffer
    return Buffer.from(logoUrl, "base64");
  }

  /**
   * Overlay a logo image at the centre of a QR PNG.
   * QR codes have ~30 % error correction at level H, so a logo covering
   * ≤ 22 % of the area is safe.
   */
  private async overlayLogo(
    qrBuffer: Buffer,
    logoBuffer: Buffer,
    qrWidth: number,
    logoScale: number,
  ): Promise<Buffer> {
    const logoSize = Math.round(qrWidth * logoScale);
    const borderRadius = Math.round(logoSize * 0.15);

    // Resize logo and round its corners
    const resizedLogo = await sharp(logoBuffer)
      .resize(logoSize, logoSize, { fit: "cover" })
      .composite([
        {
          input: Buffer.from(
            `<svg><rect x="0" y="0" width="${logoSize}" height="${logoSize}" rx="${borderRadius}" ry="${borderRadius}" fill="#fff"/></svg>`,
          ),
          blend: "dest-in",
        },
      ])
      .png()
      .toBuffer();

    // Create a white background circle/rounded-rect behind the logo for contrast
    const padding = Math.round(logoSize * 0.12);
    const bgSize = logoSize + padding * 2;
    const bgRadius = Math.round(bgSize * 0.15);
    const bgBuffer = await sharp({
      create: {
        width: bgSize,
        height: bgSize,
        channels: 4,
        background: { r: 255, g: 255, b: 255, alpha: 255 },
      },
    })
      .composite([
        {
          input: Buffer.from(
            `<svg><rect x="0" y="0" width="${bgSize}" height="${bgSize}" rx="${bgRadius}" ry="${bgRadius}" fill="#fff"/></svg>`,
          ),
          blend: "dest-in",
        },
      ])
      .png()
      .toBuffer();

    // Composite: QR ← whiteBg ← logo
    const offset = Math.round((qrWidth - bgSize) / 2);
    const logoOffset = offset + padding;

    return sharp(qrBuffer)
      .composite([
        { input: bgBuffer, top: offset, left: offset },
        { input: resizedLogo, top: logoOffset, left: logoOffset },
      ])
      .png()
      .toBuffer();
  }

  /**
   * Generate a QR code as a Buffer (PNG) or string (SVG).
   * When `logoUrl` is provided and format is PNG, the logo is
   * composited at the centre of the QR code.
   */
  async generate(
    url: string,
    opts: QROptions = {},
  ): Promise<{ data: Buffer | string; contentType: string }> {
    const o = { ...DEFAULT_OPTIONS, ...opts };

    if (o.format === "svg") {
      const svg = await QRCode.toString(url, {
        type: "svg",
        width: o.width,
        margin: o.margin,
        color: { dark: o.darkColor, light: o.lightColor },
      });
      return { data: svg, contentType: "image/svg+xml" };
    }

    // Use error correction level H when logo is present (30 % recovery)
    const errorCorrectionLevel = o.logoUrl ? "H" : "M";

    const pngBuffer = await QRCode.toBuffer(url, {
      type: "png",
      width: o.width,
      margin: o.margin,
      color: { dark: o.darkColor, light: o.lightColor },
      errorCorrectionLevel,
    });

    // Overlay logo if provided
    if (o.logoUrl) {
      try {
        const logoBuffer = await this.fetchLogo(o.logoUrl);
        const composited = await this.overlayLogo(
          pngBuffer,
          logoBuffer,
          o.width,
          o.logoScale ?? 0.22,
        );
        return { data: composited, contentType: "image/png" };
      } catch (err) {
        logger.warn("Failed to overlay logo on QR, returning plain QR", err);
        // Graceful fallback: return QR without logo
      }
    }

    return { data: pngBuffer, contentType: "image/png" };
  }

  /**
   * Generate a QR PNG (with optional logo) and upload it to Cloudinary.
   * Returns the secure URL of the persisted image.
   */
  async generateAndUpload(
    slug: string,
    cardId: string,
    opts: QROptions = {},
  ): Promise<string> {
    const url = this.portfolioUrl(slug);
    // Force PNG for Cloudinary upload, delegate to generate() which handles logo
    const { data } = await this.generate(url, {
      ...opts,
      format: "png",
    });

    const pngBuffer = data as Buffer;

    // Upload to Cloudinary
    const result = await new Promise<{ secure_url: string }>(
      (resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
          {
            folder: `lumitab/qr/${cardId}`,
            public_id: "qr",
            resource_type: "image",
            overwrite: true,
            format: "png",
          },
          (error, result) => {
            if (error) reject(error);
            else resolve(result as { secure_url: string });
          },
        );
        stream.end(pngBuffer);
      },
    );

    logger.info(`QR uploaded for card ${cardId}: ${result.secure_url}`);
    return result.secure_url;
  }

  /**
   * Generate a QR, upload to Cloudinary, and persist the URL on the Card row.
   */
  async generateAndPersist(
    slug: string,
    cardId: string,
    opts: QROptions = {},
  ): Promise<string> {
    const secureUrl = await this.generateAndUpload(slug, cardId, opts);

    await prisma.card.update({
      where: { id: cardId },
      data: { qrCodeUrl: secureUrl },
    });

    return secureUrl;
  }
}

export default new QRService();
