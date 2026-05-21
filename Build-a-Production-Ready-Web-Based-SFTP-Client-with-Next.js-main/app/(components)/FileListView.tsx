"use client";

import { FileEntry } from "@/types/index";
import { useDirectoryList } from "./hooks";
import { usePathContext } from "./PathContext";

function formatSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  const mb = kb / 1024;
  return `${mb.toFixed(1)} MB`;
}

export function FileListView() {
  const { currentPath, setCurrentPath, setPreviewPath } = usePathContext();
  const { data } = useDirectoryList(currentPath);
  const items = data || [];

  const handleDirClick = (entry: FileEntry) => {
    const next = `${currentPath}/${entry.name}`.replace(/\\/g, "/");
    setCurrentPath(next);
  };

  const handlePreview = (entry: FileEntry) => {
    const full = `${currentPath}/${entry.name}`.replace(/\\/g, "/");
    setPreviewPath(full);
  };

  return (
    <section
      className="flex-1 rounded-lg border border-slate-800 bg-slate-900/60 p-3 shadow"
      data-test-id="file-list-view"
    >
      <div className="mb-3 flex items-center justify-between text-sm text-slate-300">
        <span>Items in {currentPath}</span>
        <span className="text-xs text-slate-500">{items.length} items</span>
      </div>
      <div className="divide-y divide-slate-800">
        {items.map((entry) => (
          <div
            key={entry.name}
            className="flex items-center justify-between gap-3 py-2"
            data-test-id={entry.type === "d" ? "dir-item" : "file-item"}
          >
            <div className="flex items-center gap-3">
              <span className="rounded border border-slate-700 px-2 py-1 text-[10px] uppercase text-slate-300">
                {entry.type === "d" ? "DIR" : "FILE"}
              </span>
              <div>
                <div className="font-medium text-slate-100">{entry.name}</div>
                <div className="text-xs text-slate-500">{formatSize(entry.size)} • Updated {new Date(entry.modifyTime).toLocaleString()}</div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {entry.type === "d" ? (
                <button
                  className="rounded border border-slate-700 px-3 py-1 text-xs hover:bg-slate-800"
                  onClick={() => handleDirClick(entry)}
                >
                  Open
                </button>
              ) : (
                <button
                  className="rounded border border-slate-700 px-3 py-1 text-xs hover:bg-slate-800"
                  onClick={() => handlePreview(entry)}
                >
                  Preview
                </button>
              )}
            </div>
          </div>
        ))}
        {items.length === 0 && <div className="py-6 text-center text-slate-500">Empty directory</div>}
      </div>
    </section>
  );
}
