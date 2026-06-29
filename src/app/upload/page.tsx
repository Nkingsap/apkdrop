import { getAllApks } from "@/lib/db";
import { rowToApk } from "@/lib/mappers";
import type { Apk } from "@/lib/types";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { UploadForm } from "@/components/upload-form";
import { DatabaseErrorState } from "@/components/db-error-state";

// Always render fresh so the existing-builds list is accurate on every visit.
export const dynamic = "force-dynamic";

export default async function UploadPage() {
  let apks: Apk[] = [];
  let dbError: any = null;

  try {
    const rows = await getAllApks();
    apks = rows.map((r) => rowToApk(r));
  } catch (err) {
    dbError = err;
  }

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />

      <main className="mx-auto w-full max-w-5xl flex-1 px-5 py-10 sm:px-8 sm:py-14">
        {dbError ? (
          <DatabaseErrorState error={dbError} />
        ) : (
          <UploadForm initialApks={apks} />
        )}
      </main>

      <SiteFooter />
    </div>
  );
}
