"use client";

import { createContext, useContext, useMemo, useState } from "react";

export type PathContextValue = {
  currentPath: string;
  setCurrentPath: (path: string) => void;
  previewPath: string | null;
  setPreviewPath: (path: string | null) => void;
};

const PathContext = createContext<PathContextValue | undefined>(undefined);

export function PathProvider({
  initialPath,
  children
}: {
  initialPath: string;
  children: React.ReactNode;
}) {
  const [currentPath, setCurrentPath] = useState(initialPath);
  const [previewPath, setPreviewPath] = useState<string | null>(null);

  const value = useMemo(
    () => ({ currentPath, setCurrentPath, previewPath, setPreviewPath }),
    [currentPath, previewPath]
  );

  return <PathContext.Provider value={value}>{children}</PathContext.Provider>;
}

export function usePathContext() {
  const ctx = useContext(PathContext);
  if (!ctx) {
    throw new Error("usePathContext must be used within PathProvider");
  }
  return ctx;
}
