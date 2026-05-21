"use client";

import { usePathContext } from "./PathContext";

export function Breadcrumbs() {
  const { currentPath, setCurrentPath } = usePathContext();
  const parts = currentPath.split("/").filter(Boolean);
  const items = ["/" + (parts.length ? parts[0] : "")];

  for (let i = 1; i < parts.length; i += 1) {
    items.push(`${items[i - 1]}/${parts[i]}`);
  }

  return (
    <nav className="text-sm text-slate-300" data-test-id="breadcrumbs">
      <ol className="flex items-center gap-2">
        {items.map((item, idx) => {
          const name = idx === 0 ? "upload" : item.split("/").pop();
          const isLast = idx === items.length - 1;
          return (
            <li key={item} className="flex items-center gap-2">
              <button
                className={`hover:text-white ${isLast ? "font-semibold" : ""}`}
                onClick={() => !isLast && setCurrentPath(item || "/upload")}
                disabled={isLast}
              >
                {name}
              </button>
              {!isLast && <span className="text-slate-500">/</span>}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
