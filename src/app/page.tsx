/**
 * @file app/page.tsx
 * @description Main homepage — async Next.js Server Component.
 *
 *   Data flow:
 *   1. `fetchEditors()` runs on the server at request time (no client JS).
 *   2. It calls Supabase with a single joined query fetching editors,
 *      their category, and all supported models via the M2M join table.
 *   3. The raw Supabase response is normalised into `AiCodeEditorWithDetails[]`
 *      by `normaliseEditorRows()` before being passed to UI components.
 *   4. If the fetch errors → full-page error UI.
 *   5. If the result is empty → friendly empty state with a CTA.
 *
 *   To see real data, make sure:
 *   - `.env.local` contains valid NEXT_PUBLIC_SUPABASE_URL and ANON_KEY.
 *   - RLS SELECT policy is enabled on `ai_code_editors`.
 *   - At least one row exists in the table.
 */

import { Search, Sparkles, Star, Zap, GitBranch, AlertCircle, DatabaseZap, ArrowRight } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ToolCard } from "@/components/ui/ToolCard";
import { getSupabaseServerClient } from "@/lib/supabase/client";
import { normaliseEditorRows } from "@/lib/supabase/normalise";
import type { AiCodeEditorWithDetails, SupabaseEditorRow } from "@/types/database.types";

// =============================================================================
// Data fetching (runs exclusively on the server)
// =============================================================================

/**
 * Return type for the data-fetching helper.
 * Using a discriminated union makes the caller handle both branches at the
 * type level, preventing accidental use of `data` when there's an error.
 */
type FetchResult =
  | { success: true; editors: AiCodeEditorWithDetails[] }
  | { success: false; error: string };

/**
 * Fetches all AI Code Editors from Supabase with their related category and
 * supported models embedded in a single round-trip.
 *
 * Query breakdown:
 *  `*`                             → all scalar columns on ai_code_editors
 *  `categories(*)`                 → embed the related category row
 *  `editor_supported_models(*,     → embed each join-table row …
 *    ai_models(*))`                →   … with its related ai_models row
 *
 * Ordering: alphabetically by editor name for a consistent render order.
 */
async function fetchEditors(): Promise<FetchResult> {
  try {
    const supabase = getSupabaseServerClient();

    const { data, error } = await supabase
      .from("ai_code_editors")
      .select("*, categories(*), editor_supported_models(*, ai_models(*))")
      .order("name", { ascending: true });

    // Supabase surfaces DB + network errors via the `error` field.
    if (error) {
      console.error("[fetchEditors] Supabase error:", error);
      return {
        success: false,
        error: error.message ?? "An unknown database error occurred.",
      };
    }

    // `data` is typed as `unknown[]` without a generic — cast it to our raw
    // response shape and then normalise into the clean UI type.
    const editors = normaliseEditorRows(
      (data ?? []) as unknown as SupabaseEditorRow[]
    );

    return { success: true, editors };
  } catch (err) {
    // Catches network failures, env-var errors, etc.
    const message =
      err instanceof Error ? err.message : "Unexpected error fetching data.";
    console.error("[fetchEditors] Caught exception:", message);
    return { success: false, error: message };
  }
}

// =============================================================================
// Static UI helpers
// =============================================================================

const HERO_STATS = [
  { icon: Zap, value: "∞", label: "AI Editors" },
  { icon: Star, value: "∞", label: "AI Models" },
  { icon: GitBranch, value: "100%", label: "Open Source Tracked" },
] as const;

const FILTER_OPTIONS = [
  "All",
  "VS Code Fork",
  "VS Code Plugin",
  "CLI Tool",
  "JetBrains",
  "Neovim",
] as const;

// =============================================================================
// Sub-components (inline, server-safe — no hooks)
// =============================================================================

/** Displayed when the Supabase query returns an error. */
function ErrorState({ message }: { message: string }) {
  return (
    <section
      aria-live="assertive"
      className="mx-auto flex max-w-lg flex-col items-center gap-6 px-4 py-32 text-center"
    >
      <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-destructive/10 ring-1 ring-destructive/30">
        <AlertCircle className="h-8 w-8 text-destructive" aria-hidden />
      </span>
      <div className="space-y-2">
        <h2 className="text-xl font-bold text-foreground">
          Failed to Load Editors
        </h2>
        <p className="text-sm text-muted-foreground leading-relaxed">
          The database returned an error. Please check your Supabase
          configuration and try again.
        </p>
        {/* Show the raw error only in development */}
        {process.env.NODE_ENV === "development" && (
          <pre className="mt-4 rounded-lg border border-destructive/20 bg-destructive/5 px-4 py-3 text-left text-xs text-destructive/80 whitespace-pre-wrap break-all">
            {message}
          </pre>
        )}
      </div>
      <Button asChild variant="outline" size="sm">
        <Link href="/">Try Again</Link>
      </Button>
    </section>
  );
}

/** Displayed when the fetch succeeds but the table has no rows yet. */
function EmptyState() {
  return (
    <section
      aria-live="polite"
      className="mx-auto flex max-w-lg flex-col items-center gap-6 px-4 py-32 text-center"
    >
      <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 ring-1 ring-primary/30">
        <DatabaseZap className="h-8 w-8 text-primary" aria-hidden />
      </span>
      <div className="space-y-2">
        <h2 className="text-xl font-bold text-foreground">No Editors Yet</h2>
        <p className="text-sm text-muted-foreground leading-relaxed">
          The{" "}
          <code className="rounded bg-muted px-1.5 py-0.5 text-xs font-mono text-foreground">
            ai_code_editors
          </code>{" "}
          table is empty. Seed it in your Supabase dashboard to see editors
          appear here automatically.
        </p>
      </div>
      <Button asChild size="sm" className="gap-2">
        <a
          href="https://supabase.com/dashboard"
          target="_blank"
          rel="noopener noreferrer"
        >
          Open Supabase Dashboard
          <ArrowRight className="h-4 w-4" aria-hidden />
        </a>
      </Button>
    </section>
  );
}

// =============================================================================
// Page component  (async → runs on the server at every request)
// =============================================================================
export default async function HomePage() {
  // ── Fetch data ──────────────────────────────────────────────────────────────
  const result = await fetchEditors();

  // ── Render: hero is always shown; grid/error/empty depends on result ────────
  return (
    <div className="relative">
      {/* =====================================================================
          Hero Section
      ===================================================================== */}
      <section
        aria-labelledby="hero-heading"
        className="relative overflow-hidden hero-gradient dot-grid"
      >
        {/* Decorative blurred orbs */}
        <div
          aria-hidden
          className="pointer-events-none absolute -top-32 -left-32 h-96 w-96 rounded-full bg-primary/10 blur-3xl"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-violet-500/10 blur-3xl"
        />

        <div className="relative mx-auto max-w-7xl px-4 py-28 sm:px-6 lg:px-8 lg:py-36">
          {/* Eyebrow badge */}
          <div className="mb-6 flex justify-center">
            <Badge
              variant="outline"
              className="gap-1.5 border-primary/40 bg-primary/10 text-primary px-3 py-1 text-xs font-medium tracking-wide"
            >
              <Sparkles className="h-3 w-3" aria-hidden />
              Curated AI Developer Tools
            </Badge>
          </div>

          {/* Headline */}
          <h1
            id="hero-heading"
            className="mx-auto max-w-4xl text-center text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl"
          >
            Find the Best{" "}
            <span className="gradient-text">AI Code Editor</span>
            <br className="hidden sm:block" />
            for Your Workflow
          </h1>

          {/* Sub-headline */}
          <p className="mx-auto mt-6 max-w-2xl text-center text-lg text-muted-foreground leading-relaxed">
            Compare AI-powered editors, discover supported models, and pick the
            tool that fits your stack — all in one place.
          </p>

          {/* Search bar */}
          <div className="mx-auto mt-10 flex max-w-xl flex-col items-center gap-4 sm:flex-row">
            <div className="relative flex-1 w-full">
              <Search
                className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground pointer-events-none"
                aria-hidden
              />
              <input
                type="search"
                placeholder="Search editors, models, features…"
                className="w-full rounded-lg border border-border bg-card/60 pl-10 pr-4 py-3 text-sm placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 focus:ring-primary/50 transition"
                aria-label="Search AI tools"
              />
            </div>
            <Button className="w-full sm:w-auto gap-2 bg-primary text-primary-foreground hover:bg-primary/90 px-6 py-3 h-auto">
              <Sparkles className="h-4 w-4" aria-hidden />
              Explore
            </Button>
          </div>

          {/* Stats row — live counts when data is available */}
          <dl className="mx-auto mt-16 grid max-w-lg grid-cols-3 gap-8 text-center">
            {HERO_STATS.map(({ icon: Icon, value, label }, i) => {
              // Override the placeholder value with real counts from the DB
              const displayValue =
                result.success && i === 0
                  ? String(result.editors.length)
                  : value;
              return (
                <div key={label} className="flex flex-col items-center gap-1">
                  <Icon className="mb-1 h-5 w-5 text-primary" aria-hidden />
                  <dt className="text-2xl font-bold text-foreground">
                    {displayValue}
                  </dt>
                  <dd className="text-xs text-muted-foreground">{label}</dd>
                </div>
              );
            })}
          </dl>
        </div>
      </section>

      {/* =====================================================================
          Filters Bar (static — no client-side state yet)
      ===================================================================== */}
      <section
        aria-label="Filter tools"
        className="sticky top-16 z-40 border-b border-border/50 bg-background/80 backdrop-blur-md"
      >
        <div className="mx-auto flex max-w-7xl items-center gap-3 overflow-x-auto px-4 py-3 sm:px-6 lg:px-8">
          <span className="shrink-0 text-xs font-medium text-muted-foreground">
            Filter:
          </span>
          {FILTER_OPTIONS.map((filter) => (
            <button
              key={filter}
              className={`shrink-0 rounded-full border px-3 py-1 text-xs font-medium transition-colors
                ${filter === "All"
                  ? "border-primary/50 bg-primary/10 text-primary"
                  : "border-border/60 text-muted-foreground hover:border-primary/40 hover:text-foreground"
                }`}
              aria-pressed={filter === "All"}
            >
              {filter}
            </button>
          ))}
        </div>
      </section>

      {/* =====================================================================
          Editor Grid — error state / empty state / data grid
      ===================================================================== */}
      <section
        aria-labelledby="editors-heading"
        className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8"
      >
        {/* Section header (always shown) */}
        <div className="mb-10 flex flex-col gap-1">
          <h2
            id="editors-heading"
            className="text-2xl font-bold tracking-tight"
          >
            AI Code Editors
          </h2>
          <p className="text-sm text-muted-foreground">
            {result.success
              ? `${result.editors.length} tool${result.editors.length !== 1 ? "s" : ""} indexed · Updated in real-time`
              : "Live data from Supabase"}
          </p>
        </div>

        {/* Conditional content */}
        {!result.success ? (
          /* ── Error state ─────────────────────────────────────────────── */
          <ErrorState message={result.error} />
        ) : result.editors.length === 0 ? (
          /* ── Empty state ─────────────────────────────────────────────── */
          <EmptyState />
        ) : (
          /* ── Responsive card grid ─────────────────────────────────────── */
          <div
            className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3"
            role="list"
            aria-label="AI Code Editors"
          >
            {result.editors.map((editor) => (
              <div key={editor.id} role="listitem">
                <ToolCard editor={editor} />
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
