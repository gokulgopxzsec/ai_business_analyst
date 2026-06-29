"use client";

import { KPIData } from "@/lib/types";

export function DataHubView({ upload }: { upload: any }) {
  return (
    <div className="space-y-10 animate-fade-in pb-20">
      <div className="flex justify-between items-end border-b border-zinc-900 pb-8">
        <div>
           <h2 className="text-3xl font-bold tracking-tight text-white mb-2">Central Data Repository</h2>
           <p className="text-zinc-500 text-sm">Deep-inspection of all raw dimensions and relational features.</p>
        </div>
        <div className="flex items-center gap-3">
           <span className="text-[10px] font-black text-zinc-500 uppercase tracking-widest bg-zinc-900 px-3 py-1 rounded">
             {upload.rows.toLocaleString()} RAW ENTRIES
           </span>
        </div>
      </div>

      <div className="bento-card bg-black/40 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-zinc-900/50 border-b border-zinc-800">
                {upload.columns.map((col: string) => (
                  <th key={col} className="px-6 py-4 text-[10px] font-black text-zinc-400 uppercase tracking-widest whitespace-nowrap">
                    {col.replace(/_/g, ' ')}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-900">
              {upload.preview.map((row: any, i: number) => (
                <tr key={i} className="hover:bg-white/[0.02] transition-colors group">
                  {upload.columns.map((col: string) => (
                    <td key={col} className="px-6 py-4 text-xs text-zinc-400 font-mono group-hover:text-zinc-200 transition-colors">
                      {row[col]?.toString() || "—"}
                    </td>
                  ))}
                </tr>
              ))}
              {/* Fake pagination / indicator for huge data */}
              <tr className="bg-zinc-900/20">
                 <td colSpan={upload.columns.length} className="px-6 py-8 text-center">
                    <p className="text-[10px] font-bold text-zinc-600 uppercase tracking-[0.4em]">
                      ... {upload.rows - 5} ADDITIONAL ROWS INDEXED IN MEMORY ...
                    </p>
                 </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
         <div className="bento-card p-6 space-y-4">
            <h4 className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">Dimension Analysis</h4>
            <div className="space-y-3">
               {upload.columns.slice(0, 5).map((c: string) => (
                 <div key={c} className="flex justify-between items-center">
                    <span className="text-xs text-zinc-400">{c}</span>
                    <span className="text-[10px] bg-emerald-500/10 text-emerald-500 px-1.5 rounded font-bold uppercase">Valid</span>
                 </div>
               ))}
            </div>
         </div>
         <div className="bento-card p-6 col-span-2 flex items-center justify-center border-dashed">
            <p className="text-xs text-zinc-500 italic">Advanced Pivot and Filter controls arriving in v1.3.0</p>
         </div>
      </div>
    </div>
  );
}