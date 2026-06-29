"use client";

import { useState } from "react";

export function InsightPanel({ text, streaming }: { text: string; streaming: boolean }) {
  const [copied, setCopied] = useState(false);

  const renderText = (raw: string) => {
    const parts = raw.split(/(\*\*.*?\*\*)/g);
    return parts.map((part, i) => {
      if (part.startsWith("**") && part.endsWith("**")) {
        return <strong key={i} className="text-white font-black">{part.slice(2, -2)}</strong>;
      }
      return <span key={i}>{part}</span>;
    });
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="relative space-y-4 animate-in fade-in slide-in-from-right-4 duration-700">
      <div className="flex items-center justify-between">
        <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500">Executive Summary</h4>
        {!streaming && text.length > 0 && (
          <button 
            onClick={copyToClipboard}
            className="text-[9px] font-black uppercase tracking-widest text-zinc-600 hover:text-white transition-colors"
          >
            {copied ? "COPIED" : "COPY_MD"}
          </button>
        )}
      </div>

      <div className="text-zinc-400 text-sm leading-relaxed border-l-2 border-zinc-800 pl-6 py-1 italic font-serif">
        {renderText(text)}
        {streaming && <span className="inline-block w-1.5 h-4 bg-white ml-2 animate-pulse align-middle" />}
      </div>
      
      {!text && streaming && (
        <div className="space-y-4 pl-6 pt-2">
           <div className="h-1 bg-zinc-900 rounded-full w-3/4 overflow-hidden">
              <div className="h-full bg-zinc-700 animate-progress w-1/2" />
           </div>
           <div className="h-1 bg-zinc-900 rounded-full w-full overflow-hidden">
              <div className="h-full bg-zinc-700 animate-progress w-2/3" />
           </div>
        </div>
      )}
    </div>
  );
}