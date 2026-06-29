import { AlertTriangle, Database, Terminal } from "lucide-react";
import { Button } from "@/components/ui/button";

interface DatabaseErrorStateProps {
  error: any;
}

export function DatabaseErrorState({ error }: DatabaseErrorStateProps) {
  const isTableMissing =
    error?.code === "PGRST205" ||
    (error?.message && error.message.includes("relation \"apks\" does not exist")) ||
    (error?.message && error.message.includes("public.apks"));

  return (
    <div className="mx-auto max-w-2xl px-4 py-16 text-center">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-destructive/10 text-destructive">
        <Database className="h-7 w-7" />
      </div>
      <h2 className="mt-6 text-2xl font-bold tracking-tight text-foreground">
        Database Setup Required
      </h2>
      <p className="mt-2 text-sm text-muted-foreground">
        {isTableMissing
          ? "The database connection is working, but the 'apks' table was not found in your Supabase schema."
          : "Could not connect to the database. Verify your Supabase environment variables."}
      </p>

      {isTableMissing ? (
        <div className="mt-8 text-left">
          <div className="rounded-lg border border-border bg-muted p-4 font-mono text-xs text-muted-foreground">
            <div className="mb-2 flex items-center gap-1.5 font-sans font-medium text-foreground">
              <Terminal className="h-4 w-4 text-primary" />
              <span>SQL to run in Supabase SQL Editor</span>
            </div>
            <pre className="overflow-x-auto whitespace-pre rounded bg-background p-4 text-foreground border border-border">
{`CREATE TABLE IF NOT EXISTS apks (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  title TEXT NOT NULL,
  version TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  filename TEXT NOT NULL,
  storage_path TEXT NOT NULL,
  size INTEGER NOT NULL,
  mime_type TEXT NOT NULL DEFAULT 'application/vnd.android.package-archive',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_apks_created_at ON apks (created_at DESC);`}
            </pre>
          </div>
          <p className="mt-4 text-xs text-muted-foreground text-center">
            Go to your{" "}
            <a
              href="https://supabase.com"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-foreground underline hover:text-foreground/80"
            >
              Supabase Dashboard
            </a>
            , open the **SQL Editor**, paste the code above, and click **Run**. Then refresh this page.
          </p>
        </div>
      ) : (
        <div className="mt-6 rounded-lg border border-destructive/20 bg-destructive/5 p-4 text-left font-mono text-xs text-destructive">
          <div className="flex gap-2">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span>{error?.message || String(error)}</span>
          </div>
        </div>
      )}
    </div>
  );
}
