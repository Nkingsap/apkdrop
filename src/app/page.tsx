import { Download, History } from "lucide-react";

import { db } from "@/lib/db";
import type { Apk } from "@/lib/types";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { LatestApkCard } from "@/components/latest-apk-card";
import { PreviousBuildCard } from "@/components/previous-build-card";
import { EmptyState } from "@/components/empty-state";

// Always render fresh so a newly uploaded build shows up immediately.
export const dynamic = "force-dynamic";

export default async function HomePage() {
  // Newest first — the first row is the "latest build".
  const rows = await db.apk.findMany({ orderBy: { createdAt: "desc" } });

  // Cast to the shared client type (API would attach downloadUrl, but the
  // homepage uses the universal /api/apks/[id]/download route so we don't
  // need signed URLs here).
  const apks = rows as unknown as Apk[];

  const [latest, ...previous] = apks;

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />

      <main className="mx-auto w-full max-w-5xl flex-1 px-5 py-10 sm:px-8 sm:py-14">
        {/* Eyebrow */}
        <div className="mb-6 flex items-center gap-2 text-sm text-muted-foreground">
          <Download className="h-4 w-4" />
          <span>Latest release</span>
        </div>

        {apks.length === 0 ? (
          <EmptyState />
        ) : (
          <>
            <LatestApkCard apk={latest} />

            {previous.length > 0 && (
              <section className="mt-14">
                <div className="mb-5 flex items-center gap-2">
                  <History className="h-4 w-4 text-muted-foreground" />
                  <h2 className="text-lg font-semibold tracking-tight">
                    Previous builds
                  </h2>
                  <span className="ml-1 rounded-full bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">
                    {previous.length}
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {previous.map((apk, i) => (
                    <PreviousBuildCard key={apk.id} apk={apk} index={i + 1} />
                  ))}
                </div>
              </section>
            )}
          </>
        )}
      </main>

      <SiteFooter />
    </div>
  );
}
