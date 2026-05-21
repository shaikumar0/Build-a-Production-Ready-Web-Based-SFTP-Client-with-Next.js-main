"use client";

import { FileEntry } from "@/types/index";
import { useDirectoryList } from "./hooks";
import { usePathContext } from "./PathContext";

function DirectoryNode({ entry, basePath }: { entry: FileEntry; basePath: string }) {
  const { setCurrentPath } = usePathContext();
  const newPath = `${basePath}/${entry.name}`.replace(/\\/g, "/");
  return (
    <button
      className="flex w-full items-center justify-between rounded px-2 py-1 text-left hover:bg-slate-800"
      onClick={() => setCurrentPath(newPath)}
      data-test-id="directory-tree-item"
    >
      <span className="truncate">{entry.name}</span>
      <span className="text-xs text-slate-500">dir</span>
    </button>
  );
}

export function DirectoryTree() {
  const { currentPath } = usePathContext();
  const { data } = useDirectoryList(currentPath);
  const dirs = (data || []).filter((item) => item.type === "d");

  return (
    <aside
      className="w-64 flex-shrink-0 rounded-lg border border-slate-800 bg-slate-900/80 p-3 shadow"
      data-test-id="directory-tree"
    >
      <div className="mb-2 text-xs uppercase tracking-wide text-slate-500">Directories</div>
      <div className="space-y-1">
        {dirs.length === 0 && <div className="text-sm text-slate-500">No subdirectories</div>}
        {dirs.map((dir) => (
          <DirectoryNode key={dir.name} entry={dir} basePath={currentPath} />
        ))}
      </div>
    </aside>
  );
}
