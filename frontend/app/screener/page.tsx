"use client";

import React, { useState, useMemo } from "react";
import useSWR from "swr";
import { cn } from "@/lib/utils";
import { PlatformNav } from "@/components/platform-nav";
import { 
  ArrowUpRight, 
  ArrowDownRight, 
  Search, 
  Filter, 
  ChevronRight, 
  Activity, 
  ShieldCheck, 
  Zap, 
  LayoutPanelLeft,
  X,
  TrendingUp,
  BarChart3,
  Globe,
  Database,
  BrainCircuit
} from "lucide-react";

interface StockRecord {
  ticker: string;
  industry: string;
  price: number;
  growth_1y: number;
  rsi: number;
  sma_50: number;
  sma_200: number;
  volatility: number;
  signal: string;
  volume_24h: number;
}

const fetcher = (url: string) => fetch(url).then((res) => res.json());

export default function ScreenerPage() {
  const { data: stocks, error, isValidating } = useSWR(
    "http://localhost:8000/api/screener/top", 
    fetcher, 
    { refreshInterval: 300000 } // Auto-fetch every 5 mins
  );

  const [search, setSearch] = useState("");
  const [industryFilter, setIndustryFilter] = useState("ALL");
  const [selectedStock, setSelectedStock] = useState<StockRecord | null>(null);

  // Derive unique industries for dropdown
  const industries = useMemo(() => {
    if (!stocks || !Array.isArray(stocks)) return ["ALL"];
    const unique = new Set(stocks.map((s: StockRecord) => s.industry).filter(Boolean));
    return ["ALL", ...Array.from(unique)].sort();
  }, [stocks]);

  const filteredStocks = useMemo(() => {
    if (!stocks || !Array.isArray(stocks)) return [];
    return stocks.filter((s: StockRecord) => {
      const ticker = s.ticker || "";
      const industry = s.industry || "";
      const matchSearch = ticker.toLowerCase().includes(search.toLowerCase());
      const matchIndustry = industryFilter === "ALL" || industry === industryFilter;
      return matchSearch && matchIndustry;
    });
  }, [stocks, search, industryFilter]);

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-50 flex flex-col font-sans selection:bg-blue-500/20">
      <PlatformNav />

      <main className="flex-1 p-6 md:p-10 space-y-10 max-w-[1600px] mx-auto w-full animate-fade-in pb-32">
        <header className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-10 border-b border-zinc-900 pb-12">
          <div className="space-y-4">
             <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 shadow-[0_0_15px_rgba(59,130,246,0.1)]">
                <ShieldCheck className="w-3.5 h-3.5 text-blue-500 animate-pulse" />
                <span className="text-[9px] font-black uppercase tracking-[0.2em] text-blue-400">Quantum Ranking Matrix Active</span>
             </div>
             <h1 className="text-7xl font-black tracking-tighter text-white uppercase italic leading-none">Market <span className="text-zinc-800 font-normal underline decoration-blue-500 decoration-8 underline-offset-[12px]">Screener</span></h1>
             <p className="text-zinc-500 text-[10px] font-black uppercase tracking-[0.4em] mt-8 opacity-70">Processing 60+ Equities every 300s • Institutional Grade OHLCV Engine</p>
          </div>
          
          <div className="w-full lg:max-w-2xl flex flex-wrap gap-4">
             <div className="relative flex-1 min-w-[200px] group">
                <input 
                  type="text" 
                  placeholder="SEARCH TICKER..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full bg-zinc-900 border border-zinc-800 rounded-xl pl-10 pr-4 py-4 text-xs font-black text-white focus:outline-none focus:border-blue-600 transition-all uppercase tracking-widest shadow-inner group-hover:border-zinc-700"
                />
                <Search className="w-4 h-4 text-zinc-700 absolute left-4 top-1/2 -translate-y-1/2 group-hover:text-zinc-500 transition-colors" />
             </div>
             
             <div className="relative flex-1 min-w-[200px] group">
                <select 
                  value={industryFilter}
                  onChange={(e) => setIndustryFilter(e.target.value)}
                  className="w-full bg-zinc-900 border border-zinc-800 rounded-xl pl-10 pr-4 py-4 text-xs font-black text-white focus:outline-none focus:border-blue-600 appearance-none uppercase tracking-widest cursor-pointer group-hover:border-zinc-700"
                >
                   {industries.map(ind => (
                     <option key={ind} value={ind}>{ind ? String(ind).toUpperCase() : "UNKNOWN"}</option>
                   ))}
                </select>
                <Filter className="w-4 h-4 text-zinc-700 absolute left-4 top-1/2 -translate-y-1/2 group-hover:text-zinc-500 transition-colors" />
             </div>
          </div>
        </header>

        {isValidating && !stocks ? (
          <div className="h-96 flex flex-col items-center justify-center gap-8">
             <div className="w-16 h-1 bg-zinc-900 rounded-full overflow-hidden">
                <div className="h-full bg-blue-500 animate-[progress_2s_ease-in-out_infinite]" />
             </div>
             <span className="text-[10px] font-black text-zinc-700 uppercase tracking-[0.5em] animate-pulse">Syncing Global Market Map...</span>
          </div>
        ) : error ? (
           <div className="bento-card p-12 bg-rose-500/5 border-rose-500/20 flex flex-col items-center text-center space-y-6 shadow-2xl animate-shake">
              <Activity className="w-12 h-12 text-rose-500" />
              <h2 className="text-rose-500 text-xs font-black uppercase tracking-widest">Sovereign Link Synchronization Breach</h2>
              <p className="text-zinc-500 text-sm max-w-lg leading-relaxed font-medium">Yahoo Finance bridge is currently unresponsive. This happens when the exchange environment is under heavy institutional load.</p>
              <button onClick={() => window.location.reload()} className="px-8 py-3 rounded-lg bg-white text-black text-[10px] font-black uppercase tracking-widest shadow-2xl hover:bg-zinc-200 transition-all">Re-establish Secure Protocol</button>
           </div>
        ) : (
          <div className="bento-card overflow-hidden shadow-2xl border-zinc-900 bg-zinc-900/5 backdrop-blur-xl">
            <div className="p-6 border-b border-zinc-900 bg-zinc-900/20 flex justify-between items-center">
               <div className="flex items-center gap-3">
                  <Database className="w-4 h-4 text-zinc-600" />
                  <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500 italic">Equity Performance Ledger</h3>
               </div>
               <div className="flex items-center gap-4">
                  {isValidating && <span className="text-[8px] font-black text-blue-500 uppercase tracking-widest animate-pulse">RE-RANKING...</span>}
                  <span className="text-[9px] font-black text-zinc-700 uppercase tabular-nums tracking-widest font-mono">{filteredStocks.length} ASSETS FILTERED</span>
               </div>
            </div>
            
            <div className="overflow-x-auto custom-scrollbar">
               <table className="w-full text-left text-[11px] border-collapse">
                  <thead className="bg-black text-zinc-600 uppercase font-black tracking-tighter tabular-nums border-b border-zinc-900">
                     <tr>
                        <th className="px-8 py-5">TICKER_ID</th>
                        <th className="px-8 py-5">INDUSTRY_VERTICAL</th>
                        <th className="px-8 py-5 text-right">LAST_PRICE</th>
                        <th className="px-8 py-5 text-right">1Y_ALPHA</th>
                        <th className="px-8 py-5 text-right">RSI_14</th>
                        <th className="px-8 py-5 text-center">NEURAL_SIGNAL</th>
                        <th className="px-8 py-5 text-right">VOLATILITY</th>
                        <th className="px-4"></th>
                     </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-900/50">
                     {filteredStocks.map((stock, i) => (
                       <tr 
                          key={i} 
                          onClick={() => setSelectedStock(stock)}
                          className="hover:bg-blue-500/[0.04] group transition-all duration-300 cursor-pointer border-l-4 border-transparent hover:border-blue-600"
                        >
                          <td className="px-8 py-6">
                             <p className="font-black text-white group-hover:text-blue-400 transition-colors uppercase tracking-tight text-sm italic">{stock.ticker}</p>
                             <p className="text-[8px] text-zinc-700 font-bold tracking-widest mt-1.5 uppercase">Equity.NSE</p>
                          </td>
                          <td className="px-8 py-6">
                             <p className="font-bold text-zinc-500 uppercase tracking-widest text-[10px]">{stock.industry}</p>
                          </td>
                          <td className="px-8 py-6 text-right font-mono tabular-nums text-white font-bold text-sm tracking-tighter">
                             ₹{stock.price.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                          </td>
                          <td className={cn(
                             "px-8 py-6 text-right font-black tabular-nums italic text-sm",
                             stock.growth_1y >= 0 ? "text-emerald-500" : "text-rose-500"
                          )}>
                             {stock.growth_1y >= 0 ? "+" : ""}{stock.growth_1y.toFixed(2)}%
                          </td>
                          <td className={cn(
                             "px-8 py-6 text-right font-mono tabular-nums font-bold",
                             stock.rsi > 70 ? "text-rose-500" : (stock.rsi < 30 ? "text-emerald-500" : "text-zinc-600")
                          )}>
                             {stock.rsi.toFixed(1)}
                          </td>
                          <td className="px-8 py-6 text-center">
                             <span className={cn(
                               "px-4 py-1.5 rounded-md text-[9px] font-black uppercase tracking-[0.2em] border transition-all duration-500",
                               stock.signal === "Uptrend" ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20 shadow-[0_0_15px_rgba(16,185,129,0.2)]" :
                               stock.signal === "Overbought" ? "bg-rose-500/10 text-rose-400 border-rose-500/20 shadow-[0_0_15px_rgba(239,68,68,0.2)]" :
                               stock.signal === "Oversold" ? "bg-blue-500/10 text-blue-400 border-blue-500/20 shadow-[0_0_15px_rgba(59,130,246,0.2)]" :
                               "bg-zinc-900 text-zinc-600 border-zinc-800"
                             )}>
                               {stock.signal}
                             </span>
                          </td>
                          <td className="px-8 py-6 text-right tabular-nums text-zinc-600 font-bold">
                             {stock.volatility.toFixed(1)}%
                          </td>
                          <td className="px-4 py-6 text-zinc-800 group-hover:text-blue-500 transition-colors">
                             <ChevronRight className="w-4 h-4" />
                          </td>
                       </tr>
                     ))}
                  </tbody>
               </table>
            </div>
          </div>
        )}

        {/* Detailed View Side Panel (Drawer) */}
        {selectedStock && (
          <div className="fixed inset-y-0 right-0 w-full md:w-[500px] bg-zinc-950 border-l border-zinc-900 z-[100] shadow-[-20px_0_40px_rgba(0,0,0,0.8)] animate-in slide-in-from-right duration-500 flex flex-col">
             <div className="p-8 border-b border-zinc-900 bg-zinc-900/20 flex justify-between items-center">
                <div className="flex items-center gap-4">
                   <div className="w-12 h-12 rounded-2xl bg-blue-600 flex items-center justify-center font-black text-white text-xl italic shadow-2xl">
                      {selectedStock.ticker[0]}
                   </div>
                   <div>
                      <h2 className="text-3xl font-black italic tracking-tighter text-white uppercase">{selectedStock.ticker}</h2>
                      <p className="text-[10px] font-bold text-zinc-600 uppercase tracking-widest">{selectedStock.industry}</p>
                   </div>
                </div>
                <button onClick={() => setSelectedStock(null)} className="w-10 h-10 rounded-full bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-500 hover:text-white transition-colors">
                   <X className="w-5 h-5" />
                </button>
             </div>

             <div className="flex-1 overflow-y-auto p-10 space-y-12 custom-scrollbar">
                <div className="grid grid-cols-2 gap-8">
                   <DetailMetric label="Current Price" value={`₹${selectedStock.price.toLocaleString()}`} icon={<Activity className="text-blue-500" />} />
                   <DetailMetric label="Annual Alpha" value={`${selectedStock.growth_1y}%`} icon={<TrendingUp className="text-emerald-500" />} highlight={selectedStock.growth_1y > 0} />
                   <DetailMetric label="RSI Intensity" value={selectedStock.rsi.toString()} icon={<Zap className="text-amber-500" />} />
                   <DetailMetric label="Hist. Volatility" value={`${selectedStock.volatility}%`} icon={<BarChart3 className="text-purple-500" />} />
                </div>

                <div className="space-y-6">
                   <h3 className="text-[10px] font-black text-zinc-700 uppercase tracking-[0.4em] border-l-2 border-zinc-800 pl-4">Neural Synthesis Insight</h3>
                   <div className="p-8 rounded-2xl bg-zinc-900/50 border border-zinc-900 space-y-6 relative overflow-hidden">
                      <div className="relative z-10">
                        <p className="text-lg text-zinc-300 font-medium leading-relaxed italic font-serif">
                           "{selectedStock.ticker} is currently showing a <strong>{selectedStock.signal}</strong> bias. With an RSI of {selectedStock.rsi} and 1-year growth of {selectedStock.growth_1y}%, the quantitative matrix suggests a high-probability mean-reversion setup in the {selectedStock.industry} vertical."
                        </p>
                      </div>
                      <Globe className="absolute -bottom-6 -right-6 w-32 h-32 text-white/[0.02] -rotate-12" />
                   </div>
                </div>

                <div className="space-y-6 pt-6 border-t border-zinc-900">
                   <div className="flex justify-between items-center text-[10px] font-black text-zinc-600 uppercase tracking-widest">
                      <span>SMA_50_FLOOR</span>
                      <span className="text-white tabular-nums">₹{selectedStock.sma_50.toLocaleString()}</span>
                   </div>
                   <div className="flex justify-between items-center text-[10px] font-black text-zinc-600 uppercase tracking-widest">
                      <span>SMA_200_BASELINE</span>
                      <span className="text-white tabular-nums">₹{selectedStock.sma_200.toLocaleString()}</span>
                   </div>
                   <div className="flex justify-between items-center text-[10px] font-black text-zinc-600 uppercase tracking-widest">
                      <span>VOLUME_24H</span>
                      <span className="text-white tabular-nums">{selectedStock.volume_24h.toLocaleString()} SHARES</span>
                   </div>
                </div>
                
                <div className="pt-8">
                   <button 
                      onClick={() => window.location.href = `/prediction?ticker=${selectedStock.ticker}`}
                      className="w-full py-5 rounded-2xl bg-blue-600 text-white text-[11px] font-black uppercase tracking-[0.2em] shadow-[0_0_30px_rgba(37,99,235,0.4)] hover:bg-blue-500 transition-all flex items-center justify-center gap-3 active:scale-95"
                    >
                      <BrainCircuit className="w-4 h-4" /> GENERATE_TACTICAL_FORECAST
                   </button>
                </div>
             </div>
          </div>
        )}
      </main>

      {/* Background Decor */}
      <div className="fixed inset-0 -z-10 pointer-events-none opacity-30 overflow-hidden">
         <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-blue-600/5 blur-[200px] rounded-full" />
         <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-indigo-600/5 blur-[150px] rounded-full" />
      </div>
    </div>
  );
}

function DetailMetric({ label, value, icon, highlight }: any) {
   return (
      <div className="p-6 rounded-2xl bg-zinc-900/30 border border-zinc-900 space-y-4">
         <div className="flex items-center gap-2">
            {icon}
            <span className="text-[8px] font-black text-zinc-700 uppercase tracking-widest">{label}</span>
         </div>
         <p className={cn(
            "text-2xl font-black italic tabular-nums tracking-tighter",
            highlight ? "text-emerald-500" : "text-white"
         )}>{value}</p>
      </div>
   );
}
