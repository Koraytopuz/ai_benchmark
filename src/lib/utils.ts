/**
 * @file lib/utils.ts
 * @description Shared utility helpers used by shadcn/ui components and
 *   throughout the application.
 */

import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Merges Tailwind CSS class names intelligently, resolving conflicts.
 * Combines `clsx` (conditional classes) with `tailwind-merge` (deduplication).
 *
 * @example
 * cn("px-4 py-2", condition && "text-white", "px-6")
 * // → "py-2 text-white px-6"  (px-4 is overridden by px-6)
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
