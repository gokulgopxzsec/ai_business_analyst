"use client";

import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { 
  Bell, 
  ShieldCheck, 
  Globe, 
  Command,
  Search
} from "lucide-react";

export function PlatformNav() {
  const pathname = usePathname();

  // Map path to Display Title
  const getPageTitle = () => {
    const map: Record<string, string> = {
      "/": "Market Intelligence Overview",
      "/msme-tracker": "Sovereign MSME Registry",
      "/markets": "Deep Financial Horizon",
      "/screener": "Quantitative Equity Screener",
      "/prediction": "Neural Momentum Predictor",
      "/news": "Grounded Sentiment Hub",
      "/command-center": "Trade Execution Terminal",
      "/explorer": "Geospatial Opportunity Explorer",
      "/corporate": "Corporate Intelligence Ledger",
      "/strategy": "Strategic Decision Support",
      "/harvester": "Sovereign Data Harvester"
    };
    return map[pathname] || "Sovereign Intelligence Terminal";
  };

  return (
    <nav className="h-16 border-b border-zinc-900 bg-black/40 backdrop-blur-xl sticky top-0 z-40 px-8 flex items-center justify-between shrink-0 shadow-xl">
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
           <h2 className="text-sm font-black uppercase tracking-[0.3em] text-white italic">{getPageTitle()}</h2>
        </div>
      </div>

      <div className="flex items-center gap-8">
        {/* Global Search / Command Bar */}
        <div className="hidden md:flex items-center gap-3 px-4 py-2 bg-zinc-900/50 border border-zinc-800 rounded-lg group hover:border-zinc-700 transition-all cursor-text">
           <Search className="w-3 h-3 text-zinc-600 group-hover:text-zinc-400" />
           <span className="text-[10px] font-black text-zinc-600 uppercase tracking-widest">Global Intelligence Search</span>
           <div className="flex items-center gap-1 ml-4">
              <span className="px-1.5 py-0.5 rounded bg-zinc-950 border border-zinc-800 text-[8px] font-black text-zinc-500 tabular-nums">⌘</span>
              <span className="px-1.5 py-0.5 rounded bg-zinc-950 border border-zinc-800 text-[8px] font-black text-zinc-500 tabular-nums">K</span>
           </div>
        </div>

        <div className="h-4 w-px bg-zinc-900" />

        <div className="flex items-center gap-5">
           <div className="flex items-center gap-2">
              <div className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse" />
              <span className="text-[9px] font-black text-zinc-500 uppercase tracking-tighter tabular-nums">NODE_01_ACTIVE</span>
           </div>
           
           <div className="relative group cursor-pointer">
              <Bell className="w-4 h-4 text-zinc-600 group-hover:text-white transition-colors" />
              <span className="absolute -top-1 -right-1 w-2 h-2 bg-rose-500 rounded-full border-2 border-black" />
           </div>

           <div className="h-8 w-8 rounded-full bg-gradient-to-br from-zinc-800 to-zinc-950 border border-zinc-800 flex items-center justify-center text-[10px] font-black text-zinc-400 shadow-inner hover:border-blue-500/50 transition-all cursor-pointer">
              GS
           </div>
        </div>
      </div>
    </nav>
  );
}
