/**
 * @file components/providers/ThemeProvider.tsx
 * @description Thin wrapper around `next-themes` ThemeProvider.
 *   Must be a Client Component ("use client") because next-themes
 *   accesses localStorage and the DOM at runtime.
 */
"use client";

import * as React from "react";
import { ThemeProvider as NextThemesProvider } from "next-themes";

type ThemeProviderProps = React.ComponentProps<typeof NextThemesProvider>;

/**
 * Re-exports next-themes' ThemeProvider so the root layout (a Server
 * Component) can use it without turning itself into a Client Component.
 */
export function ThemeProvider({ children, ...props }: ThemeProviderProps) {
    return <NextThemesProvider {...props}>{children}</NextThemesProvider>;
}
