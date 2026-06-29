import Link from "next/link";

/**
 * Footer pinned to the bottom of the viewport on short pages (via the root
 * layout's `flex flex-col` + this element's `mt-auto`). Pushed down naturally
 * when content is taller than the screen.
 */
export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-border/60">
      <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-2 px-5 py-6 text-xs text-muted-foreground sm:flex-row sm:px-8">
        <p>
          <span className="font-medium text-foreground">APKDrop</span> — personal
          APK release portal
        </p>
        <nav className="flex items-center gap-4">
          <Link
            href="/"
            className="transition-colors hover:text-foreground"
          >
            Home
          </Link>
          <Link
            href="/upload"
            className="transition-colors hover:text-foreground"
          >
            Upload
          </Link>
        </nav>
      </div>
    </footer>
  );
}
