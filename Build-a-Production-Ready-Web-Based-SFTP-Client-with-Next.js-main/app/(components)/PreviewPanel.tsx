"use client";

import { useEffect, useMemo, useState } from "react";
import { usePathContext } from "./PathContext";

function detectKind(path: string, contentType?: string | null) {
  const lower = path.toLowerCase();
  if (contentType && contentType.startsWith("image")) return "image" as const;
  if (/[.](png|jpg|jpeg|gif|webp)$/.test(lower)) return "image" as const;
  if (/[.](txt|log|md|json|csv)$/i.test(lower)) return "text" as const;
  if (contentType && contentType.includes("text")) return "text" as const;
  return "unsupported" as const;
}

export function PreviewPanel() {
  const { previewPath, setPreviewPath } = usePathContext();
  const [loading, setLoading] = useState(false);
  const [content, setContent] = useState<string | null>(null);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [contentType, setContentType] = useState<string | null>(null);
  const [contentLength, setContentLength] = useState<string | null>(null);

  const kind = useMemo(() => (previewPath ? detectKind(previewPath, contentType) : "unsupported"), [previewPath, contentType]);

  useEffect(() => {
    if (!previewPath) return;
    setLoading(true);
    setContent(null);
    setImageUrl(null);
    setError(null);

    const controller = new AbortController();

    fetch(`/api/sftp/download?path=${encodeURIComponent(previewPath)}`, { signal: controller.signal })
      .then(async (res) => {
        setContentType(res.headers.get("content-type"));
        setContentLength(res.headers.get("content-length"));
        if (!res.ok) {
          throw new Error(`Failed to preview (${res.status})`);
        }
        const blob = await res.blob();
        const detected = detectKind(previewPath, res.headers.get("content-type"));
        if (detected === "image") {
          const url = URL.createObjectURL(blob);
          setImageUrl(url);
        } else if (detected === "text") {
          const text = await blob.text();
          setContent(text);
        }
      })
      .catch((err) => {
        if (controller.signal.aborted) return;
        setError(err.message || "Preview failed");
      })
      .finally(() => setLoading(false));

    return () => {
      controller.abort();
    };
  }, [previewPath]);

  return (
    <aside
      className="w-full rounded-lg border border-slate-800 bg-slate-900/60 p-3 shadow"
      data-test-id="preview-panel"
    >
      <div className="mb-2 flex items-center justify-between text-sm text-slate-300">
        <span>{previewPath ? `Previewing ${previewPath}` : "Preview"}</span>
        {previewPath && (
          <button className="text-xs text-rose-400 hover:text-rose-300" onClick={() => setPreviewPath(null)}>
            Close
          </button>
        )}
      </div>
      {loading && <div className="text-sm text-slate-400">Loading preview...</div>}
      {error && <div className="text-sm text-rose-400">{error}</div>}
      {!loading && !error && previewPath && kind === "text" && content !== null && (
        <pre className="max-h-80 overflow-auto rounded bg-slate-950 p-3 text-sm text-slate-200" data-test-id="preview-text">
          {content}
        </pre>
      )}
      {!loading && !error && previewPath && kind === "image" && imageUrl && (
        <img src={imageUrl} alt="preview" className="max-h-80 rounded border border-slate-800" data-test-id="preview-image" />
      )}
      {!loading && !error && previewPath && kind === "unsupported" && (
        <div className="rounded border border-slate-800 bg-slate-950 p-3 text-sm text-slate-200" data-test-id="preview-unsupported">
          <div>Preview not supported for this type.</div>
          <div className="text-slate-400">Path: {previewPath}</div>
          {contentLength && <div className="text-slate-400">Size: {contentLength} bytes</div>}
          <a
            className="mt-2 inline-block rounded bg-emerald-600 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-500"
            href={`/api/sftp/download?path=${encodeURIComponent(previewPath)}`}
          >
            Download
          </a>
        </div>
      )}
      {!previewPath && <div className="text-sm text-slate-500">Select a file to preview.</div>}
    </aside>
  );
}
