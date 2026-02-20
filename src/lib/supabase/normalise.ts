/**
 * @file lib/supabase/normalise.ts
 * @description Pure functions that map raw Supabase query responses into the
 *   clean UI types consumed by components.
 *
 *   Why a separate normaliser?
 *   - Supabase embeds related rows under their *table name* as the key
 *     (e.g. `categories`, `ai_models`), which differs from the friendly
 *     aliases used in our UI types (`category`, `model`).
 *   - Centralising the mapping keeps every component free of transformation
 *     logic and makes it trivial to update if the DB schema changes.
 */

import type {
    AiCodeEditorWithDetails,
    SupabaseEditorRow,
} from "@/types/database.types";

/**
 * Converts a single raw `SupabaseEditorRow` (as returned by the nested
 * `select()` query) into the normalised `AiCodeEditorWithDetails` shape
 * that UI components expect.
 *
 * Transformations applied:
 * - `row.categories`       → `editor.category`
 * - `row.editor_supported_models[n].ai_models` → `supported_models[n].model`
 * - Join-table rows whose `ai_models` FK resolved to `null` are silently
 *   filtered out (shouldn't happen in a healthy dataset, but guards against
 *   deleted-model edge cases).
 *
 * @param row - Raw row from Supabase, including embedded relations.
 * @returns    Normalised editor object ready for rendering.
 */
export function normaliseEditorRow(row: SupabaseEditorRow): AiCodeEditorWithDetails {
    return {
        // ── Scalar columns (pass-through) ────────────────────────────────────
        id: row.id,
        name: row.name,
        category_id: row.category_id,
        base_engine: row.base_engine,
        has_free_tier: row.has_free_tier,
        pricing_model: row.pricing_model,
        key_features: row.key_features,
        description: row.description,
        website_url: row.website_url,
        created_at: row.created_at,

        // ── Aliased FK relations ──────────────────────────────────────────────
        // Supabase returns the embedded table as `categories` (table name).
        // Our UI type expects it as `category`.
        category: row.categories,

        // Supabase returns the join table as `editor_supported_models[]`, with
        // each row embedding `ai_models` (the table name).
        // Our UI type expects `supported_models[]` with each entry having `model`.
        supported_models: row.editor_supported_models
            // Filter out any rows where the FK didn't resolve (broken data guard)
            .filter((join) => join.ai_models !== null)
            .map((join) => ({
                is_default: join.is_default,
                // TypeScript needs the non-null assertion here because .filter() above
                // doesn't narrow the type automatically in all TS versions.
                // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
                model: join.ai_models!,
            })),
    };
}

/**
 * Normalises an array of raw Supabase editor rows.
 * Convenience wrapper around `normaliseEditorRow` for bulk operations.
 */
export function normaliseEditorRows(
    rows: SupabaseEditorRow[]
): AiCodeEditorWithDetails[] {
    return rows.map(normaliseEditorRow);
}
