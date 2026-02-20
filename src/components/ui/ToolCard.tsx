/**
 * @file components/ui/ToolCard.tsx
 * @description A reusable card component for displaying an AI Code Editor.
 *
 *   DATA DISPLAYED:
 *   ┌──────────────────────────────────────────────────────┐
 *   │ [Logo/Icon]  Tool Name                [Engine Badge] │
 *   │ Short description (2 lines truncated)                │
 *   │ ── Supported Models ──────────────────────────────── │
 *   │ [GPT-4] [Claude 3] [Gemini Pro]  …                  │
 *   │ ── Footer ────────────────────────────────────────── │
 *   │ [Free Tier]  [Freemium]         [View Details →]     │
 *   └──────────────────────────────────────────────────────┘
 *
 *   This is a Server Component — no interactivity, no hooks.
 *   The `href` prop enables navigation via the Next.js Link.
 */

import Link from "next/link";
import {
    Bot,
    ExternalLink,
    CheckCircle2,
    DollarSign,
    ChevronRight,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardFooter,
    CardHeader,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { AiCodeEditorWithDetails } from "@/types/database.types";

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------
interface ToolCardProps {
    /** The enriched editor object with nested category & models. */
    editor: AiCodeEditorWithDetails;
    /**
     * URL for the "View Details" button.
     * Defaults to `/editors/${editor.id}` if not provided.
     */
    href?: string;
    /** Optional extra class names for the card wrapper. */
    className?: string;
}

// ---------------------------------------------------------------------------
// Visual helpers
// ---------------------------------------------------------------------------

/** Maps common `base_engine` strings to a display colour variant. */
function engineBadgeVariant(
    engine: string
): "default" | "secondary" | "outline" {
    const lower = engine.toLowerCase();
    if (lower.includes("vs code") || lower.includes("vscode")) return "default";
    if (lower.includes("jetbrains") || lower.includes("neovim")) return "secondary";
    return "outline";
}

/** Maximum number of model badges to render before showing a "+N" overflow. */
const MAX_VISIBLE_MODELS = 4;

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------
export function ToolCard({ editor, href, className }: ToolCardProps) {
    const detailHref = href ?? `/editors/${editor.id}`;

    // Separate models into visible and overflow
    const visibleModels = editor.supported_models.slice(0, MAX_VISIBLE_MODELS);
    const overflowCount = Math.max(
        0,
        editor.supported_models.length - MAX_VISIBLE_MODELS
    );

    return (
        <Card
            className={cn(
                // Base styling
                "group relative flex flex-col overflow-hidden border border-border/70 bg-card",
                // Hover: lift + glow + border brightens
                "transition-all duration-300 ease-out",
                "hover:-translate-y-1 hover:shadow-xl hover:shadow-primary/10 hover:border-primary/40",
                className
            )}
        >
            {/* ── Decorative top gradient bar ─────────────────────────────── */}
            <span
                aria-hidden
                className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/60 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100"
            />

            {/* ── Card Header ─────────────────────────────────────────────── */}
            <CardHeader className="flex flex-row items-start gap-4 space-y-0 pb-3">
                {/* Logo placeholder */}
                <div
                    className={cn(
                        "flex h-12 w-12 shrink-0 items-center justify-center rounded-xl",
                        "bg-primary/10 ring-1 ring-primary/25",
                        "transition-all duration-300 group-hover:bg-primary/20 group-hover:ring-primary/50"
                    )}
                    aria-hidden
                >
                    <Bot className="h-6 w-6 text-primary" />
                </div>

                {/* Name + engine badge */}
                <div className="flex flex-1 flex-col gap-1.5 min-w-0">
                    <h2 className="text-base font-semibold leading-tight text-card-foreground truncate">
                        {editor.name}
                    </h2>

                    <Badge
                        variant={engineBadgeVariant(editor.base_engine)}
                        className="w-fit text-[11px] font-medium tracking-wide"
                    >
                        {editor.base_engine}
                    </Badge>
                </div>
            </CardHeader>

            {/* ── Card Content ─────────────────────────────────────────────── */}
            <CardContent className="flex flex-1 flex-col gap-4">
                {/* Description */}
                <p className="text-sm text-muted-foreground leading-relaxed line-clamp-2">
                    {editor.description}
                </p>

                {/* Category pill */}
                {editor.category && (
                    <span className="inline-flex w-fit items-center gap-1 rounded-md bg-muted px-2 py-0.5 text-xs text-muted-foreground">
                        {editor.category.name}
                    </span>
                )}

                {/* Supported models */}
                {editor.supported_models.length > 0 && (
                    <div className="space-y-1.5">
                        <p className="text-[11px] font-medium uppercase tracking-widest text-muted-foreground/70">
                            Supported Models
                        </p>
                        <div className="flex flex-wrap gap-1.5" role="list" aria-label="Supported AI models">
                            {visibleModels.map(({ model, is_default }) => (
                                <Badge
                                    key={model.id}
                                    variant="outline"
                                    role="listitem"
                                    className={cn(
                                        "text-[11px] font-normal",
                                        is_default &&
                                        "border-primary/50 text-primary bg-primary/10"
                                    )}
                                    title={
                                        is_default ? `${model.name} (default)` : model.name
                                    }
                                >
                                    {model.name}
                                    {is_default && (
                                        <CheckCircle2
                                            className="ml-1 h-2.5 w-2.5 text-primary"
                                            aria-label="Default model"
                                        />
                                    )}
                                </Badge>
                            ))}

                            {overflowCount > 0 && (
                                <Badge
                                    variant="secondary"
                                    role="listitem"
                                    className="text-[11px] font-normal"
                                >
                                    +{overflowCount} more
                                </Badge>
                            )}
                        </div>
                    </div>
                )}
            </CardContent>

            {/* ── Card Footer ─────────────────────────────────────────────── */}
            <CardFooter className="flex items-center justify-between border-t border-border/50 pt-4">
                {/* Pricing / tier badges */}
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    {editor.has_free_tier && (
                        <span className="flex items-center gap-1 text-emerald-400">
                            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden />
                            Free Tier
                        </span>
                    )}
                    <span className="flex items-center gap-1">
                        <DollarSign className="h-3.5 w-3.5" aria-hidden />
                        {editor.pricing_model}
                    </span>
                </div>

                {/* View Details CTA */}
                <Button
                    asChild
                    variant="ghost"
                    size="sm"
                    className="h-8 gap-1 px-3 text-xs text-primary hover:bg-primary/10 hover:text-primary"
                >
                    <Link href={detailHref} aria-label={`View details for ${editor.name}`}>
                        View Details
                        <ChevronRight className="h-3.5 w-3.5" aria-hidden />
                    </Link>
                </Button>

                {/* External website link (secondary, opens new tab) */}
                {editor.website_url && (
                    <a
                        href={editor.website_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Visit ${editor.name} website`}
                        className="ml-1 text-muted-foreground/50 hover:text-muted-foreground transition-colors"
                    >
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden />
                    </a>
                )}
            </CardFooter>
        </Card>
    );
}
