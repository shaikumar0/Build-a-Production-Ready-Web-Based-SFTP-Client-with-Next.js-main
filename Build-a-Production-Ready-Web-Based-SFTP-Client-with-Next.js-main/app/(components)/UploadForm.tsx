"use client";

import { FormEvent, useRef, useState } from "react";
import { usePathContext } from "./PathContext";
import { useInvalidateList } from "./hooks";

export function UploadForm() {
  const { currentPath } = usePathContext();
  const invalidate = useInvalidateList();
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [targetPath, setTargetPath] = useState(currentPath);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setMessage(null);
    const file = fileRef.current?.files?.[0];
    if (!file) {
      setMessage("Select a file first");
      return;
    }

    const formData = new FormData();
    formData.append("path", targetPath || currentPath);
    formData.append("file", file);

    const xhr = new XMLHttpRequest();
    xhr.open("POST", "/api/sftp/upload");

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) {
        const pct = Math.round((event.loaded / event.total) * 100);
        setProgress(pct);
      }
    };

    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        setMessage("Upload complete");
        invalidate(currentPath);
      } else {
        setMessage(`Upload failed: ${xhr.status}`);
      }
      setProgress(null);
      if (fileRef.current) fileRef.current.value = "";
    };

    xhr.onerror = () => {
      setMessage("Upload failed");
      setProgress(null);
    };

    xhr.send(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-wrap items-center gap-2 rounded border border-slate-800 bg-slate-900/60 p-3">
      <div className="flex flex-col text-sm text-slate-300">
        <label htmlFor="path">Target path</label>
        <input
          id="path"
          value={targetPath}
          onChange={(e) => setTargetPath(e.target.value)}
          className="rounded border border-slate-700 bg-slate-800 px-2 py-1 text-slate-100"
        />
      </div>
      <div className="flex items-center gap-2 text-sm">
        <input ref={fileRef} type="file" className="text-slate-300" />
        <button
          type="submit"
          className="rounded bg-emerald-600 px-3 py-2 text-sm font-medium text-white hover:bg-emerald-500"
        >
          Upload
        </button>
      </div>
      {progress !== null && (
        <div className="flex w-full items-center gap-2">
          <div className="h-2 flex-1 overflow-hidden rounded bg-slate-800" data-test-id="upload-progress-bar">
            <div className="h-full bg-emerald-500" style={{ width: `${progress}%` }} />
          </div>
          <span className="text-xs text-slate-300">{progress}%</span>
        </div>
      )}
      {message && <div className="text-xs text-slate-400">{message}</div>}
    </form>
  );
}
