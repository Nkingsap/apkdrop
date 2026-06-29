import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/sonner";
import { ThemeProvider } from "@/components/theme-provider";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "APKDrop — Personal APK Release Portal",
  description:
    "A minimal, personal APK distribution portal. Download the latest build instantly or scan the QR code to install on your phone.",
  keywords: [
    "APK",
    "APKDrop",
    "Android",
    "release",
    "distribution",
    "download",
  ],
  authors: [{ name: "APKDrop" }],
  openGraph: {
    title: "APKDrop — Personal APK Release Portal",
    description:
      "Download the latest APK build instantly. Scan the QR code to install on your phone.",
    type: "website",
  },
  twitter: {
    card: "summary",
    title: "APKDrop",
    description: "Personal APK release portal.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground min-h-screen flex flex-col`}
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          {children}
          <Toaster richColors closeButton position="bottom-right" />
        </ThemeProvider>
      </body>
    </html>
  );
}
