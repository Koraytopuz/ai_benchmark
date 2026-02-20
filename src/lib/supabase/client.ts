/**
 * @file lib/supabase/client.ts
 * @description Initializes and exports Supabase client instances for use
 *   throughout the Next.js App Router application.
 *
 *   Two clients are provided:
 *   - `supabaseBrowser`       → singleton for Client Components ('use client')
 *   - `getSupabaseServerClient()` → factory for Server Components / Route Handlers
 *
 *   Environment Variables required in `.env.local`:
 *   ```
 *   NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
 *   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
 *   ```
 */

import { createClient } from "@supabase/supabase-js";

// ---------------------------------------------------------------------------
// Read environment variables.
//
// We intentionally do NOT throw at module-load time here. Throwing at module
// scope causes the entire dev server to crash with an unrecoverable error
// overlay whenever the .env.local vars are placeholders.
//
// Instead, we warn in the console (visible in the terminal) and let the
// factory function throw when it is actually *called*. That error is caught
// by the try/catch inside `fetchEditors()` in `page.tsx` and rendered as
// the page-level error state — a much friendlier developer experience.
// ---------------------------------------------------------------------------
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
    console.warn(
        "\n⚠  [Supabase] Missing environment variable(s):\n" +
        (!supabaseUrl ? "   • NEXT_PUBLIC_SUPABASE_URL\n" : "") +
        (!supabaseAnonKey ? "   • NEXT_PUBLIC_SUPABASE_ANON_KEY\n" : "") +
        "   Add them to .env.local and restart the dev server.\n" +
        "   Supabase queries will fail gracefully until this is resolved.\n"
    );
}

// ---------------------------------------------------------------------------
// Singleton browser client
// ---------------------------------------------------------------------------
/**
 * A Supabase client for use in **Client Components** (`"use client"`).
 * Row Level Security (RLS) in Supabase controls which data the anon key
 * can access.
 *
 * @example
 * ```ts
 * import { supabaseBrowser } from "@/lib/supabase/client";
 * const { data } = await supabaseBrowser.from("ai_code_editors").select("*");
 * ```
 */
export const supabaseBrowser = createClient(
    supabaseUrl ?? "https://placeholder.supabase.co",
    supabaseAnonKey ?? "placeholder-key"
);

// ---------------------------------------------------------------------------
// Server-side client factory
// ---------------------------------------------------------------------------
/**
 * Creates a Supabase client for **Server Components**, **Route Handlers**,
 * and **Server Actions**.
 *
 * Throws a descriptive error if the env vars are missing — this error is
 * caught by the page-level `try/catch` in `fetchEditors()` and rendered as
 * a graceful error state rather than a hard crash.
 *
 * @example
 * ```ts
 * import { getSupabaseServerClient } from "@/lib/supabase/client";
 * const supabase = getSupabaseServerClient();
 * const { data } = await supabase.from("ai_code_editors").select("*");
 * ```
 */
export function getSupabaseServerClient() {
    if (!supabaseUrl || !supabaseAnonKey) {
        throw new Error(
            "Supabase environment variables are not set.\n" +
            "Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to .env.local."
        );
    }
    return createClient(supabaseUrl, supabaseAnonKey);
}

// Re-export the raw factory in case callers need to instantiate their own
// client with custom options (e.g., with a service-role key in a Route Handler).
export { createClient as createSupabaseClient } from "@supabase/supabase-js";
