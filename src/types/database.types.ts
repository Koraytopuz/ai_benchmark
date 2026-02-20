/**
 * @file types/database.types.ts
 * @description TypeScript interfaces that mirror the Supabase / PostgreSQL
 *   database schema. These types are the single source of truth for all data
 *   shapes flowing through the application.
 */

// ---------------------------------------------------------------------------
// 1. Base table row types
// ---------------------------------------------------------------------------

/** Represents a row in the `categories` table. */
export interface Category {
    id: string;
    slug: string;
    name: string;
    created_at: string;
}

/** Represents a row in the `ai_models` table. */
export interface AiModel {
    id: string;
    name: string;
    provider: string;
    /** Maximum token context window (e.g. 128_000). */
    context_window: number;
    is_open_source: boolean;
    has_api: boolean;
    description: string;
    created_at: string;
}

/** Represents a row in the `ai_code_editors` table. */
export interface AiCodeEditor {
    id: string;
    name: string;
    /** FK → categories.id */
    category_id: string;
    base_engine: string;
    has_free_tier: boolean;
    /** e.g. "Freemium", "Subscription", "Open Source" */
    pricing_model: string;
    key_features: string[];
    description: string;
    website_url: string;
    created_at: string;
}

/**
 * Represents a row in the `editor_supported_models` join table.
 * (Many-to-Many between ai_code_editors and ai_models)
 */
export interface EditorSupportedModel {
    editor_id: string;
    model_id: string;
    /** Whether this model is the default/primary model for the editor. */
    is_default: boolean;
}

// ---------------------------------------------------------------------------
// 2. Raw Supabase query response types
//    These mirror EXACTLY what Supabase returns for the nested join query:
//
//    .from('ai_code_editors')
//    .select('*, categories(*), editor_supported_models(*, ai_models(*))')
//
//    Key difference from the UI types below:
//    - Supabase uses the actual table names as keys (categories, ai_models)
//    - The UI types use friendlier aliased names (category, model)
// ---------------------------------------------------------------------------

/**
 * The shape of a single `editor_supported_models` row as returned by
 * Supabase when the related `ai_models` row is embedded via `select()`.
 */
export interface SupabaseSupportedModelRow {
    editor_id: string;
    model_id: string;
    is_default: boolean;
    /** Embedded ai_models row — null if the FK is broken (shouldn't happen with proper RLS + constraints). */
    ai_models: AiModel | null;
}

/**
 * The shape of a single `ai_code_editors` row as returned by Supabase when
 * the related `categories` and `editor_supported_models` (with nested
 * `ai_models`) are embedded.
 *
 * Use this type to annotate the raw result of:
 * ```ts
 * supabase
 *   .from('ai_code_editors')
 *   .select('*, categories(*), editor_supported_models(*, ai_models(*))')
 * ```
 */
export interface SupabaseEditorRow extends AiCodeEditor {
    /** Embedded categories row — null if category_id FK has no match. */
    categories: Category | null;
    /** Embedded join-table rows, each containing the related ai_models row. */
    editor_supported_models: SupabaseSupportedModelRow[];
}

// ---------------------------------------------------------------------------
// 3. Normalised / enriched UI types
//    These are what components consume after the raw Supabase response
//    has been mapped into a friendlier shape.
// ---------------------------------------------------------------------------

/**
 * An `AiCodeEditor` enriched with its related `Category` and the list of
 * supported `AiModel` objects.
 *
 * Created by normalising a `SupabaseEditorRow` via `normaliseEditorRow()`
 * in `lib/supabase/normalise.ts`.
 */
export interface AiCodeEditorWithDetails extends AiCodeEditor {
    /** The resolved category object (aliased from `categories`). */
    category: Category | null;
    /** Normalised list of supported models with the join-table flag. */
    supported_models: SupportedModelEntry[];
}

/**
 * A single entry from the `editor_supported_models` join, with the full
 * `AiModel` resolved (aliased from `ai_models`).
 */
export interface SupportedModelEntry {
    is_default: boolean;
    model: AiModel;
}

// ---------------------------------------------------------------------------
// 3. Utility / Insert types (for mutations)
// ---------------------------------------------------------------------------

/** Shape expected when inserting a new AI Code Editor. */
export type NewAiCodeEditor = Omit<AiCodeEditor, "id" | "created_at">;

/** Shape expected when inserting a new AI Model. */
export type NewAiModel = Omit<AiModel, "id" | "created_at">;

/** Shape expected when inserting a new Category. */
export type NewCategory = Omit<Category, "id" | "created_at">;
