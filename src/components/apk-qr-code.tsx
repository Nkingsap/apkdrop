"use client";

import * as React from "react";
import { QRCodeSVG } from "qrcode.react";

import { cn } from "@/lib/utils";

interface ApkQrCodeProps {
  /** APK id — encoded as `${origin}/api/apks/${id}/download`. */
  apkId: string;
  /** Optional className for the wrapper. */
  className?: string;
  /** Pixel size of the rendered QR. Defaults to 160. */
  size?: number;
}

/**
 * Renders a QR code that points at the universal download route for an APK.
 *
 * We deliberately encode `/api/apks/[id]/download` rather than a Supabase
 * signed URL, because signed URLs expire. The download route is stable, works
 * for both the local and Supabase backends, and the QR stays valid forever.
 */
export function ApkQrCode({ apkId, className, size = 160 }: ApkQrCodeProps) {
  const [origin, setOrigin] = React.useState<string>("");

  // Build the absolute URL on the client only — `window` isn't available
  // during SSR and we want the real, reachable origin for the phone to scan.
  React.useEffect(() => {
    if (typeof window !== "undefined") {
      setOrigin(window.location.origin);
    }
  }, []);

  const value = `${origin}/api/apks/${apkId}/download`;

  return (
    <div
      className={cn(
        "inline-flex flex-col items-center gap-2 rounded-xl border border-border bg-white p-3 shadow-sm",
        className,
      )}
    >
      <div className="rounded-md bg-white">
        {origin ? (
          <QRCodeSVG
            value={value}
            size={size}
            level="M"
            includeMargin={false}
            bgColor="#ffffff"
            fgColor="#0a0a0a"
          />
        ) : (
          // Placeholder with the exact dimensions to avoid layout shift.
          <div style={{ width: size, height: size }} className="bg-white" />
        )}
      </div>
      <span className="text-[10px] font-medium uppercase tracking-wider text-neutral-400">
        Scan to download
      </span>
    </div>
  );
}
