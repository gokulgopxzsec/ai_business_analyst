"use client";

import { cn } from "@/lib/utils";

export function DataTable({ columns, data }: { columns: string[], data: Record<string, any>[] }) {
  return (
    <div className="w-full h-full flex flex-col rounded-xl border border-zinc-800 bg-black/20 overflow-hidden shadow-inner">
      <div className="overflow-x-auto flex-1">
        <table className="w-full text-xs text-left border-collapse">
          <thead>
            <tr className="bg-zinc-900/80 sticky top-0 z-10 border-b border-zinc-800 backdrop-blur-sm">
              {columns.slice(0, 10).map((col) => (
                <th 
                  key={col} 
                  className="px-4 py-4 font-bold text-zinc-400 uppercase tracking-widest whitespace-nowrap"
                >
                  {col.replace(/_/g, " ")}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-900">
            {data.map((row, i) => (
              <tr key={i} className="hover:bg-white/[0.04] transition-colors group">
                {columns.slice(0, 10).map((col) => (
                  <td 
                    key={col} 
                    className="px-4 py-4 text-zinc-300 tabular-nums whitespace-nowrap group-hover:text-white transition-colors"
                  >
                    <DataCell value={row[col]} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="px-4 py-3 bg-zinc-900/30 border-t border-zinc-800 flex items-center justify-between text-[10px] font-bold text-zinc-500 uppercase tracking-tighter">
        <span>In-Memory Registry Buffer</span>
        <span className="text-zinc-600">{columns.length} Features Mapped</span>
      </div>
    </div>
  );
}

function DataCell({ value }: { value: any }) {
  if (value === null || value === undefined || value === "") return <span className="text-zinc-700">—</span>;

  // Handle JSON Objects/Arrays to prevent layout breaks
  if (typeof value === 'object') {
    const isArray = Array.isArray(value);
    const count = isArray ? value.length : Object.keys(value).length;
    
    return (
      <div className="flex items-center gap-2">
        <span className="px-1.5 py-0.5 rounded bg-zinc-800 border border-zinc-700 text-[9px] font-black text-blue-400 uppercase tracking-tighter">
          {isArray ? `Array(${count})` : 'Object'}
        </span>
        <span className="truncate max-w-[120px] text-zinc-500 font-mono text-[10px] italic">
          {JSON.stringify(value)}
        </span>
      </div>
    );
  }

  // Handle long strings (addresses, descriptions)
  const str = value.toString();
  if (str.length > 50) {
    return (
      <span className="truncate max-w-[250px] inline-block" title={str}>
        {str}
      </span>
    );
  }

  // Right-align currency-like numbers for better scanability
  const isNumeric = typeof value === 'number' || (!isNaN(parseFloat(str)) && isFinite(value));
  return (
    <span className={cn(isNumeric && "font-mono font-bold")}>
      {str}
    </span>
  );
}