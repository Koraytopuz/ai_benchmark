/**
 * @file app/layout.tsx
 * @description Root layout for the entire Next.js App Router application.
 *
 *   Responsibilities:
 *   - Sets the dark-mode class on <html> (via `next-themes` ThemeProvider).
 *   - Loads the Geist font family from `next/font/google`.
 *   - Renders the global top navigation bar.
 *   - Provides global SEO metadata defaults.
 */

import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/providers/ThemeProvider";
import { Navbar } from "@/components/layout/Navbar";

// ---------------------------------------------------------------------------
// Fonts
// ---------------------------------------------------------------------------
const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

// ---------------------------------------------------------------------------
// SEO / Metadata defaults (overridable per-page with `export const metadata`)
// ---------------------------------------------------------------------------
export const metadata: Metadata = {
  title: {
    default: "AI Tools Directory — Find the Best AI Code Editors & Models",
    template: "%s | AI Tools Directory",
  },
  description:
    "Discover, compare, and choose the best AI-powered code editors and language models. Curated, up-to-date, and free.",
  keywords: [
    "AI code editor",
    "AI models",
    "Cursor",
    "GitHub Copilot",
    "GPT-4",
    "Claude",
    "Gemini",
    "developer tools",
  ],
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: "AI Tools Directory",
  },
  twitter: {
    card: "summary_large_image",
  },
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"
  ),
};

// ---------------------------------------------------------------------------
// Layout
// ---------------------------------------------------------------------------
export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    /*
     * `suppressHydrationWarning` is required by next-themes because it
     * programmatically sets the `class` attribute on <html> on the client,
     * which differs from what the server renders.
     */
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable}`}
      suppressHydrationWarning
    >
      <body className="min-h-screen bg-background font-sans antialiased">
        {/* next-themes ThemeProvider forces dark mode by default */}
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem={false}
          disableTransitionOnChange
        >
          {/* ----------------------------------------------------------------
              Site chrome
          ---------------------------------------------------------------- */}
          <Navbar />

          {/* ----------------------------------------------------------------
              Main content
          ---------------------------------------------------------------- */}
          <main className="flex-1">{children}</main>

          {/* ----------------------------------------------------------------
              Footer (minimal)
          ---------------------------------------------------------------- */}
          <footer className="mt-24 border-t border-border/50 py-10 text-center text-sm text-muted-foreground">
            <p>
              © {new Date().getFullYear()}{" "}
              <span className="text-foreground font-medium">
                AI Tools Directory
              </span>
              . Built to help developers ship faster.
            </p>
          </footer>
        </ThemeProvider>
      </body>
    </html>
  );
}
