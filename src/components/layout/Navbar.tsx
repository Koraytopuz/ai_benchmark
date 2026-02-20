/**
 * @file components/layout/Navbar.tsx
 * @description Glassmorphism top navigation bar.
 *   - Sticky at the top of the viewport.
 *   - Shows the site logo/brand on the left.
 *   - Shows navigation links in the centre (hidden on mobile).
 *   - Shows a GitHub link & theme toggle on the right.
 *
 *   This is a Server Component — no interactivity needed at this level.
 *   Sub-components that require client-side behaviour (e.g., mobile menu)
 *   would be split out into separate "use client" files.
 */

import Link from "next/link";
import { Cpu, Github, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";

/** Navigation link definition */
const NAV_LINKS = [
    { href: "/", label: "Home" },
    { href: "/editors", label: "Code Editors" },
    { href: "/models", label: "AI Models" },
    { href: "/compare", label: "Compare" },
] as const;

export function Navbar() {
    return (
        /*
         * `glass` & sticky positioning: the bar overlays the hero gradient
         * without fully hiding it. `z-50` keeps it above cards / modals.
         */
        <header className="sticky top-0 z-50 glass border-b border-border/60">
            <nav
                className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8"
                aria-label="Main navigation"
            >
                {/* ── Brand / Logo ─────────────────────────────────────────── */}
                <Link
                    href="/"
                    className="flex items-center gap-2.5 text-foreground hover:opacity-90 transition-opacity"
                >
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/20 ring-1 ring-primary/40">
                        <Cpu className="h-4 w-4 text-primary" aria-hidden />
                    </span>
                    <span className="text-base font-semibold tracking-tight">
                        AI<span className="text-primary">Tools</span>
                    </span>
                </Link>

                {/* ── Desktop nav links ─────────────────────────────────────── */}
                <ul className="hidden items-center gap-6 md:flex" role="list">
                    {NAV_LINKS.map(({ href, label }) => (
                        <li key={href}>
                            <Link
                                href={href}
                                className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
                            >
                                {label}
                            </Link>
                        </li>
                    ))}
                </ul>

                {/* ── Right actions ─────────────────────────────────────────── */}
                <div className="flex items-center gap-3">
                    {/* GitHub link */}
                    <a
                        href="https://github.com"
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="View on GitHub"
                        className="text-muted-foreground hover:text-foreground transition-colors"
                    >
                        <Github className="h-5 w-5" aria-hidden />
                    </a>

                    {/* CTA button */}
                    <Button
                        asChild
                        size="sm"
                        className="hidden sm:flex items-center gap-1.5 bg-primary text-primary-foreground hover:bg-primary/90"
                    >
                        <Link href="/editors">
                            <Zap className="h-3.5 w-3.5" aria-hidden />
                            Explore Tools
                        </Link>
                    </Button>
                </div>
            </nav>
        </header>
    );
}
