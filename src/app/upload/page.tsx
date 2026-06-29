import { db } from "@/lib/db";
import type { Apk } from "@/lib/types";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { UploadForm } from "@/components/upload-form";

// Always render fresh so the existing-builds list is accurate on every visit.
export const dynamic = "force-dynamic";

export default async function UploadPage() {
  const rows = await db.apk.findMany({ orderBy: { createdAt: "desc" } });
  const apks = rows as unknown as Apk[];

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />

      <main className="mx-auto w-full max-w-5xl flex-1 px-5 py-10 sm:px-8 sm:py-14">
        <UploadForm initialApks={apks} />
      </main>

      <SiteFooter />
    </div>
  );
}
