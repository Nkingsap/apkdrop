/**
 * Small formatting helpers shared between the homepage and upload page.
 */

/** Format a byte count as a human readable string, e.g. `12.4 MB`. */
export function formatFileSize(bytes: number): string {
  if (!bytes || bytes < 0) return "0 B";
  const units = ["B", "KB", "MB", "GB"];
  const i = Math.min(
    units.length - 1,
    Math.floor(Math.log(bytes) / Math.log(1024)),
  );
  const value = bytes / Math.pow(1024, i);
  // Bytes are shown as an integer, larger units get one decimal place.
  return `${i === 0 ? value : value.toFixed(1)} ${units[i]}`;
}

/**
 * Format an ISO date string as `Apr 12, 2025`.
 * Uses `Intl` so we don't pull in extra deps just for this.
 */
export function formatUploadDate(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return d.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

/** Format an ISO date string with time, e.g. `Apr 12, 2025, 14:30`. */
export function formatUploadDateTime(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return d.toLocaleString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

/** Relative "time ago" string, e.g. `3 hours ago`, `2 days ago`. */
export function timeAgo(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  const seconds = Math.floor((Date.now() - d.getTime()) / 1000);
  const intervals: [number, string][] = [
    [31536000, "year"],
    [2592000, "month"],
    [604800, "week"],
    [86400, "day"],
    [3600, "hour"],
    [60, "minute"],
  ];
  for (const [secs, label] of intervals) {
    const count = Math.floor(seconds / secs);
    if (count >= 1) {
      return `${count} ${label}${count > 1 ? "s" : ""} ago`;
    }
  }
  return "just now";
}

/** Very small APK-file validation helper. */
export function isApkFile(file: File): boolean {
  const nameOk = file.name.toLowerCase().endsWith(".apk");
  const typeOk =
    file.type === "application/vnd.android.package-archive" ||
    file.type === "application/octet-stream" ||
    file.type === "";
  return nameOk && typeOk;
}
