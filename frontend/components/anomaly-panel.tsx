"use client";

import { KPIData } from "@/lib/types";

export function AnomalyPanel({ anomalies }: { anomalies: KPIData["anomalies"] }) {
  if (!anomalies || anomalies.length === 0) return null;

  return (
    <div className="bento-card border-amber-500/20 bg-amber-500/5 p-6 space-y-4 animate-in fade-in slide-in-from-right-4 duration-500">
      <div className="flex items-center justify-between">
        <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-amber-500 flex items-center gap-2">
          <div className="w-1.5 h-1.5 bg-amber-500 rounded-full animate-pulse shadow-[0_0_8px_rgba(245,158,11,0.8)]" />
          Risk & Anomaly Report
        </h3>
        <span className="text-[9px] font-bold text-amber-600/50 uppercase tracking-widest px-1.5 py-0.5 border border-amber-500/20 rounded">
          Z-Score Active
        </span>
      </div>

      <div className="space-y-3">
        {anomalies.map((anomaly, i) => (
          <div key={i} className="flex gap-3 items-start border-l-2 border-amber-500/30 pl-4 py-1 group hover:bg-amber-500/5 transition-colors">
            <div className="flex-1">
              <div className="flex items-center justify-between mb-1">
                <span className="text-[10px] font-bold text-amber-200 uppercase tracking-tighter">{anomaly.type} Outlier</span>
                <span className={`text-[8px] font-black uppercase px-1.5 py-0.5 rounded ${anomaly.severity === 'high' ? 'bg-rose-500/20 text-rose-500' : 'bg-amber-500/20 text-amber-500'}`}>
                  {anomaly.severity}
                </span>
              </div>
              <p className="text-xs text-zinc-300 font-medium leading-relaxed">{anomaly.reason}</p>
              <p className="text-[10px] text-zinc-500 mt-1 italic">{anomaly.details}</p>
            </div>
          </div>
        ))}
      </div>
      
      <p className="text-[9px] text-zinc-600 text-center mt-2 uppercase tracking-widest">Statistical outliers may indicate data errors or high-value leads</p>
    </div>
  );
}