import Link from "next/link";
import { PackageOpen, Upload } from "lucide-react";

import { Button } from "@/components/ui/button";

/**
 * Friendly placeholder shown on the homepage when no APKs have been uploaded
 * yet. Includes a CTA straight to the upload page.
 */
export function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card/50 px-6 py-20 text-center">
      <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
        <PackageOpen className="h-7 w-7" />
      </div>
      <h2 className="text-xl font-semibold tracking-tight">No builds yet</h2>
      <p className="mt-2 max-w-sm text-sm text-muted-foreground">
        Upload your first APK and it will appear here as the latest build,
        ready to download or scan.
      </p>
      <Button asChild className="mt-6">
        <Link href="/upload">
          <Upload className="mr-2 h-4 w-4" />
          Upload your first APK
        </Link>
      </Button>
    </div>
  );
}
