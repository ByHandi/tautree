"use client";

import { toast } from "sonner";

import { Logo } from "@/components/logo";
import { Button } from "@/components/ui/button";
import Icon from "@/components/ui/icon";
import { useSharePage } from "@/hooks/use-share-page";
import { APP_DOMAIN } from "@/lib/site";

const QR_DARK = "#0f172a";

// Standalone SVG of the brand mark (the React <Logo> uses currentColor, which a
// canvas-drawn image can't resolve) so it can be rasterized for the download.
const LOGO_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" fill="none">
<path d="M16 27.5V6.5" stroke="${QR_DARK}" stroke-width="2.2" stroke-linecap="round"/>
<path d="M16 17C13 16 9.5 15 6.5 9.5" stroke="${QR_DARK}" stroke-width="2.2" stroke-linecap="round"/>
<path d="M16 17C19 16 22.5 15 25.5 9.5" stroke="${QR_DARK}" stroke-width="2.2" stroke-linecap="round"/>
<circle cx="16" cy="28" r="2.6" fill="${QR_DARK}"/>
<circle cx="16" cy="6" r="2.6" fill="${QR_DARK}"/>
<circle cx="6" cy="9" r="2.6" fill="${QR_DARK}"/>
<circle cx="26" cy="9" r="2.6" fill="${QR_DARK}"/>
</svg>`;
const LOGO_URI = `data:image/svg+xml;utf8,${encodeURIComponent(LOGO_SVG)}`;

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("image load failed"));
    img.src = src;
  });
}

/** Save the QR code as an image, with the logo in its center and the address below it. */
async function downloadQr({
  qr: dataUri,
  url,
  filename,
}: {
  qr: string;
  url: string;
  filename: string;
}) {
  try {
    const qrSize = 512;
    const pad = 24;
    const captionH = 72;
    const canvas = document.createElement("canvas");
    canvas.width = qrSize + pad * 2;
    canvas.height = qrSize + pad + captionH;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const [qr, logo] = await Promise.all([loadImage(dataUri), loadImage(LOGO_URI)]);
    ctx.drawImage(qr, pad, pad, qrSize, qrSize);

    // White rounded backing + centered logo (EC level H tolerates the punch-out).
    const box = 96;
    const bx = pad + (qrSize - box) / 2;
    const by = pad + (qrSize - box) / 2;
    ctx.fillStyle = "#ffffff";
    if (typeof ctx.roundRect === "function") {
      ctx.beginPath();
      ctx.roundRect(bx, by, box, box, 16);
      ctx.fill();
    } else {
      ctx.fillRect(bx, by, box, box);
    }
    const inset = 18;
    ctx.drawImage(logo, bx + inset, by + inset, box - inset * 2, box - inset * 2);

    // URL caption, shrunk to fit the canvas width.
    const maxWidth = canvas.width - pad * 2;
    let fontSize = 24;
    ctx.fillStyle = QR_DARK;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    do {
      ctx.font = `600 ${fontSize}px ui-sans-serif, system-ui, sans-serif`;
      fontSize -= 1;
    } while (ctx.measureText(url).width > maxWidth && fontSize > 10);
    ctx.fillText(url, canvas.width / 2, qrSize + pad + captionH / 2);

    const a = document.createElement("a");
    a.href = canvas.toDataURL("image/png");
    a.download = filename;
    a.click();
  } catch {
    toast.error("Couldn't create the image. Please try again.");
  }
}

type ShareCardProps = {
  /** The full address, for copying and sharing. */
  url: string;
  username: string;
  /** The QR code as a data URI, made with high error correction so the logo can sit on it. */
  qr: string;
};

/** A user's own page address with everything to hand it out: copy, share, and a QR code. */
export function ShareCard({ url, username, qr }: ShareCardProps) {
  const { copy, share } = useSharePage({ url, username });

  return (
    <section className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-4 rounded-lg border bg-card p-4 md:gap-x-6 md:p-5">
      <div className="flex flex-col gap-1">
        <h2 className="text-lg font-semibold tracking-tight wrap-anywhere">
          {APP_DOMAIN}/{/* Break here first when it doesn't fit. */}
          <wbr />
          {username}
        </h2>
        <p className="text-body text-pretty text-muted-foreground">
          Put this link in your bio. The QR code opens the same page, for print or in person.
        </p>
      </div>

      <div className="relative rounded-md border bg-white p-1.5 sm:row-span-2">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={qr} alt={`QR code for ${url}`} className="size-24 sm:size-32" />
        <span className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <span className="flex size-6 items-center justify-center rounded-sm bg-white sm:size-8">
            <Logo className="size-4 text-[#0f172a] sm:size-5.5" />
          </span>
        </span>
      </div>

      <div className="flex flex-wrap gap-2 self-end max-sm:col-span-2 max-sm:*:flex-auto">
        <Button variant="outline" onClick={copy}>
          <Icon name="copy" />
          Copy link
        </Button>
        <Button variant="outline" onClick={share}>
          <Icon name="share-2" />
          Share
        </Button>
        <Button
          variant="outline"
          onClick={() => downloadQr({ qr, url, filename: `tautree-${username}.png` })}
        >
          <Icon name="download" />
          Download QR
        </Button>
      </div>
    </section>
  );
}
