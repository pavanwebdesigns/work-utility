"use client";

import { createContext, useContext, type ReactNode } from "react";

const ToolSlugContext = createContext<string | null>(null);

export function ToolSlugProvider({
  slug,
  children,
}: {
  slug: string;
  children: ReactNode;
}) {
  return (
    <ToolSlugContext.Provider value={slug}>{children}</ToolSlugContext.Provider>
  );
}

export function useToolSlug(): string | null {
  return useContext(ToolSlugContext);
}
