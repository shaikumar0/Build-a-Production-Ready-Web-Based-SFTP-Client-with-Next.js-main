"use client";

import { useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { FileEntry } from "@/types/index";

async function fetchList(path: string): Promise<FileEntry[]> {
  const baseUrl = typeof window === "undefined" ? (process.env.NEXT_PUBLIC_API_BASE_URL || "") : "";
  if (typeof window === "undefined" && !baseUrl) {
    return [];
  }

  const res = await fetch(`${baseUrl}/api/sftp/list?path=${encodeURIComponent(path)}`);
  if (!res.ok) {
    throw new Error(`Failed to list directory: ${res.status}`);
  }
  return res.json();
}

export function useDirectoryList(path: string) {
  return useSuspenseQuery<FileEntry[]>({
    queryKey: ["list", path],
    queryFn: () => fetchList(path),
  });
}

export function useInvalidateList() {
  const client = useQueryClient();
  return (path: string) => client.invalidateQueries({ queryKey: ["list", path] });
}
