"use client";

import { useCallback, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { UploadResponse } from "@/lib/types";

interface DropzoneProps {
  onUploadSuccess: (data: UploadResponse) => void;
  loading: boolean;
}

export function Dropzone({ onUploadSuccess, loading }: DropzoneProps) {
  const [isDragActive, setIsDragActive] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleDragEnter = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);
  }, []);

  const handleDrop = useCallback(
    async (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setIsDragActive(false);
      setError(null);

      if (loading) return;

      const file = e.dataTransfer.files?.[0];
      if (!file) return;

      await processFile(file);
    },
    [loading]
  );

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setError(null);
    if (loading) return;
    
    const file = e.target.files?.[0];
    if (!file) return;

    await processFile(file);
    if (inputRef.current) inputRef.current.value = "";
  };

  const processFile = async (file: File) => {
    if (!file.name.endsWith(".csv")) {
      setError("Only .csv files are supported for this engine.");
      return;
    }

    try {
      const { uploadCSV } = await import("@/lib/api");
      const data = await uploadCSV(file);
      onUploadSuccess(data);
    } catch (err: any) {
      setError(err.message || "Failed to process the dataset.");
    }
  };

  return (
    <div className="w-full">
      <div
        onDragEnter={handleDragEnter}
        onDragOver={handleDragEnter}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => !loading && inputRef.current?.click()}
        className={cn(
          "w-full h-80 flex flex-col items-center justify-center border-2 border-dashed rounded-2xl transition-all cursor-pointer group relative overflow-hidden",
          isDragActive 
            ? "border-white bg-white/5" 
            : "border-zinc-800 bg-zinc-900/20 hover:border-zinc-700 hover:bg-zinc-900/40",
          loading && "opacity-50 cursor-wait pointer-events-none"
        )}
      >
        <input
          type="file"
          accept=".csv"
          className="hidden"
          ref={inputRef}
          onChange={handleFileChange}
          disabled={loading}
        />
        
        {loading ? (
          <div className="flex flex-col items-center gap-6">
            <div className="h-12 w-12 border-2 border-zinc-800 border-t-white rounded-full animate-spin" />
            <p className="text-[10px] font-black uppercase tracking-[0.3em] text-zinc-500">Processing Engine</p>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-6 p-8">
             <div className="w-16 h-16 rounded-2xl bg-zinc-900 border border-zinc-800 flex items-center justify-center group-hover:scale-110 transition-transform duration-500 shadow-2xl">
                <svg className="w-8 h-8 text-zinc-500 group-hover:text-white transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                </svg>
             </div>
             <div className="space-y-2">
                <p className="text-sm font-bold text-white uppercase tracking-widest">Deploy Data Source</p>
                <p className="text-[10px] text-zinc-600 uppercase tracking-tighter">Drag-and-drop or select from disk</p>
             </div>
          </div>
        )}
      </div>
      {error && (
        <div className="mt-6 p-3 rounded-lg bg-rose-500/10 border border-rose-500/20 text-[10px] font-black text-rose-500 uppercase tracking-widest text-center animate-in zoom-in-95">
           {error}
        </div>
      )}
    </div>
  );
}