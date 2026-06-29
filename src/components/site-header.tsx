"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Smartphone, Upload } from "lucide-react";

import { cn } from "@/lib/utils";
import { ThemeToggle } from "@/components/theme-toggle";

/**
 * Slim, sticky top bar. Contains the APKDrop wordmark, a tiny two-item nav and
 * the theme toggle. Kept intentionally minimal — the homepage is the star.
 */
export function SiteHeader() {
  const pathname = usePathname();

  const navItems = [
    { href: "/", label: "Home", icon: Smartphone },
    { href: "/upload", label: "Upload", icon: Upload },
  ];

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border/60 bg-background/80 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-5 sm:px-8">
        <Link
          href="/"
          className="group flex items-center gap-2 font-semibold tracking-tight"
        >
          <span
            className="flex h-7 w-7 items-center justify-center rounded-lg bg-foreground text-background"
            aria-hidden
          >
            <Smartphone className="h-4 w-4" />
          </span>
          <span className="text-[15px]">APKDrop</span>
        </Link>

        <nav className="flex items-center gap-1">
          {navItems.map(({ href, label, icon: Icon }) => {
            const active = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition-colors",
                  active
                    ? "bg-muted text-foreground"
                    : "text-muted-foreground hover:bg-muted/60 hover:text-foreground",
                )}
              >
                <Icon className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">{label}</span>
              </Link>
            );
          })}
          <ThemeToggle />
        </nav>
      </div>
    </header>
  );
}
