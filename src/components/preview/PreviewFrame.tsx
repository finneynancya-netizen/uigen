"use client";

import { useEffect, useRef, useState } from "react";
import { useFileSystem } from "@/lib/contexts/file-system-context";
import {
  createImportMap,
  createPreviewHTML,
} from "@/lib/transform/jsx-transformer";
import { AlertCircle } from "lucide-react";

export function PreviewFrame() {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const { getAllFiles, refreshTrigger } = useFileSystem();
  const [error, setError] = useState<string | null>(null);
  const [entryPoint, setEntryPoint] = useState<string>("/App.jsx");
  const [isFirstLoad, setIsFirstLoad] = useState(true);

  useEffect(() => {
    const updatePreview = () => {
      try {
        const files = getAllFiles();

        // Clear error first when we have files
        if (files.size > 0 && error) {
          setError(null);
        }

        // Find the entry point - look for App.jsx, App.tsx, index.jsx, or index.tsx
        let foundEntryPoint = entryPoint;
        const possibleEntries = [
          "/App.jsx",
          "/App.tsx",
          "/index.jsx",
          "/index.tsx",
          "/src/App.jsx",
          "/src/App.tsx",
        ];

        if (!files.has(entryPoint)) {
          const found = possibleEntries.find((path) => files.has(path));
          if (found) {
            foundEntryPoint = found;
            setEntryPoint(found);
          } else if (files.size > 0) {
            // Just use the first .jsx/.tsx file found
            const firstJSX = Array.from(files.keys()).find(
              (path) => path.endsWith(".jsx") || path.endsWith(".tsx")
            );
            if (firstJSX) {
              foundEntryPoint = firstJSX;
              setEntryPoint(firstJSX);
            }
          }
        }

        if (files.size === 0) {
          if (isFirstLoad) {
            setError("firstLoad");
          } else {
            setError("No files to preview");
          }
          return;
        }

        // We have files, so it's no longer the first load
        if (isFirstLoad) {
          setIsFirstLoad(false);
        }

        if (!foundEntryPoint || !files.has(foundEntryPoint)) {
          setError(
            "No React component found. Create an App.jsx or index.jsx file to get started."
          );
          return;
        }

        const { importMap, styles, errors } = createImportMap(files);
        const previewHTML = createPreviewHTML(foundEntryPoint, importMap, styles, errors);

        if (iframeRef.current) {
          const iframe = iframeRef.current;

          // Need both allow-scripts and allow-same-origin for blob URLs in import map
          iframe.setAttribute(
            "sandbox",
            "allow-scripts allow-same-origin allow-forms"
          );
          iframe.srcdoc = previewHTML;

          setError(null);
        }
      } catch (err) {
        console.error("Preview error:", err);
        setError(err instanceof Error ? err.message : "Unknown preview error");
      }
    };

    updatePreview();
  }, [refreshTrigger, getAllFiles, entryPoint, error, isFirstLoad]);

  if (error) {
    if (error === "firstLoad") {
      return (
        <div className="h-full overflow-auto bg-[linear-gradient(135deg,#07111f_0%,#0f172a_45%,#164e63_100%)] p-6 text-white">
          <div className="mx-auto flex min-h-full max-w-5xl items-center justify-center">
            <article className="w-full max-w-md rounded-[28px] border border-white/10 bg-white/10 p-6 shadow-2xl shadow-slate-950/30 backdrop-blur-xl">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs uppercase tracking-[0.35em] text-cyan-100/80">Featured listing</p>
                  <h2 className="mt-2 text-2xl font-semibold text-white">Skyline Residence</h2>
                  <p className="mt-1 text-sm text-slate-200/85">A clean, easy-to-read card for showcasing a premium apartment.</p>
                </div>
                <span className="rounded-full bg-emerald-400/10 px-3 py-1 text-xs text-emerald-50">Available</span>
              </div>

              <div className="mt-6 rounded-3xl border border-white/10 bg-[linear-gradient(145deg,rgba(15,23,42,0.95),rgba(8,47,73,0.95))] p-4 shadow-inner shadow-cyan-500/10">
                <div className="flex items-end justify-between">
                  <div>
                    <p className="text-xs uppercase tracking-[0.35em] text-cyan-100/70">Starting rent</p>
                    <p className="mt-2 text-3xl font-semibold text-white">$3,850</p>
                  </div>
                  <span className="rounded-full bg-cyan-400/10 px-3 py-1 text-xs text-cyan-50">High interest</span>
                </div>
                <div className="mt-4 flex items-center gap-3 text-sm text-slate-100/90">
                  <span className="rounded-full bg-white/10 px-3 py-1">2 bed</span>
                  <span className="rounded-full bg-white/10 px-3 py-1">2 bath</span>
                  <span className="rounded-full bg-white/10 px-3 py-1">1,120 sq ft</span>
                </div>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-3 text-sm">
                <div className="rounded-2xl border border-white/10 bg-slate-950/30 p-3">
                  <p className="text-slate-200/80">Occupancy</p>
                  <p className="mt-1 text-xl font-semibold text-white">92%</p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-slate-950/30 p-3">
                  <p className="text-slate-200/80">Lease</p>
                  <p className="mt-1 text-xl font-semibold text-white">18 mo</p>
                </div>
              </div>

              <button className="mt-6 w-full rounded-full bg-gradient-to-r from-cyan-400 via-sky-400 to-emerald-400 px-4 py-3 text-sm font-semibold text-slate-950 shadow-lg shadow-cyan-500/20 transition hover:scale-[1.02] hover:shadow-cyan-500/30">
                Schedule a tour
              </button>
            </article>
          </div>
        </div>
      );
    }

    return (
      <div className="h-full flex items-center justify-center p-8 bg-gray-50">
        <div className="mx-auto max-w-md text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gray-100 mb-4">
            <AlertCircle className="h-8 w-8 text-gray-400" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            Nothing to preview yet
          </h3>
          <p className="text-sm text-gray-500">{error}</p>
          <p className="text-xs text-gray-400 mt-2">
            Ask the assistant to create a component and it will appear here.
          </p>
        </div>
      </div>
    );
  }

  return (
    <iframe
      ref={iframeRef}
      className="w-full h-full border-0 bg-white"
      title="Preview"
    />
  );
}
