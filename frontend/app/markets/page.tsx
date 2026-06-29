"use client";

import { useState, useEffect, useCallback } from "react";
import { 
  Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis, CartesianGrid, Legend, Line, LineChart, ReferenceLine
} from "recharts";
import { cn } from "@/lib/utils";
import { PlatformNav } from "@/components/platform-nav";
import { CommandBar } from "@/components/command-bar";

interface MarketPoint {
  Date: string;
  Open: number;
  High: number;
  Low: number;
  Close: number;
  Volume: number;
  SMA_20: number;
  SMA_50: number;
  RSI_14: number;
}

const ASSETS = [
  { id: "nifty", label: "Nifty 50", icon: "🇮🇳" },
  { id: "usdinr", label: "USD/INR", icon: "💵" },
  { id: "bonds", label: "10Y Bonds", icon: "🏛️" },
  { id: "mutual_fund", label: "Mutual Fund", icon: "📈" }
];

const TIMEFRAMES = [
  { id: "6mo", label: "6 Months" },
  { id: "5y", label: "5 Years" },
  { id: "15y", label: "15 Years" }
];

export default function MarketsHub() {
  const [data, setData] = useState<MarketPoint[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const [selectedAsset, setSelectedAsset] = useState("nifty");
  const [selectedTimeframe, setSelectedTimeframe] = useState("15y");

  // AI Logic State
  const [aiInsight, setAiInsight] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const fetchMarketData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const url = new URL("http://localhost:8000/api/markets");
      url.searchParams.append("asset_type", selectedAsset);
      url.searchParams.append("timeframe", selectedTimeframe);

      const response = await fetch(url.toString());
      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.detail || "Market Data Sync Failed");
      }
      const json = await response.json();
      setData(json.history);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [selectedAsset, selectedTimeframe]);

  useEffect(() => {
    fetchMarketData();
  }, [selectedAsset, selectedTimeframe]);

  const handleAskAI = async (query: string) => {
    setIsAnalyzing(true);
    setAiInsight("");
    
    try {
      const url = `http://localhost:8000/api/insights/stream?session_id=market_analysis&query=${encodeURIComponent(query)}`;
      const response = await fetch(url);
      
      if (!response.ok) throw new Error("AI Stream failed to initialize");
      
      const reader = response.body?.getReader();
      if (!reader) return;
      
      const decoder = new TextDecoder();
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        
        const chunk = decoder.decode(value);
        const lines = chunk.split("\n\n");
        
        for (const line of lines) {
          if (line.startsWith("data: ")) {
            const token = line.replace("data: ", "");
            if (token === "[DONE]") break;
            setAiInsight((prev) => prev + token);
          }
        }
      }
    } catch (err) {
      console.error("AI Analysis Error:", err);
      setAiInsight("QUANT_ERROR: Failed to establish a neural connection for analysis.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const latest = data.length > 0 ? data[data.length - 1] : null;
  const prev = data.length > 1 ? data[data.length - 2] : null;
  const change = latest && prev ? latest.Close - prev.Close : 0;
  const percentChange = prev ? (change / prev.Close) * 100 : 0;

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-50 flex flex-col selection:bg-blue-500/20">
      <PlatformNav />

      <main className="flex-1 overflow-y-auto p-6 md:p-12 space-y-8 animate-fade-in">
        {/* Header & Controls */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-zinc-900 pb-8">
           <div className="space-y-4">
              <div className="flex flex-wrap gap-2">
                 {ASSETS.map((asset) => (
                    <button
                       key={asset.id}
                       onClick={() => setSelectedAsset(asset.id)}
                       className={cn(
                          "px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all flex items-center gap-2 border border-zinc-800",
                          selectedAsset === asset.id 
                             ? "bg-emerald-600 border-emerald-500 text-white shadow-[0_0_15px_rgba(16,185,129,0.3)]" 
                             : "bg-zinc-900 text-zinc-500 hover:bg-zinc-800"
                       )}
                    >
                       <span>{asset.icon}</span>
                       {asset.label}
                    </button>
                 ))}
              </div>
              <div>
                 <h1 className="text-5xl font-black tracking-tighter text-white uppercase italic leading-none">
                    {ASSETS.find(a => a.id === selectedAsset)?.label}
                 </h1>
                 {latest && (
                   <div className="flex items-center gap-4 mt-3">
                      <p className="text-3xl font-mono font-bold tracking-tight text-white tabular-nums">
                         {latest.Close.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                      </p>
                      <span className={cn(
                         "text-xs font-black tabular-nums flex items-center gap-1 px-2 py-0.5 rounded",
                         change >= 0 ? "text-emerald-500 bg-emerald-500/10" : "text-rose-500 bg-rose-500/10"
                      )}>
                         {change >= 0 ? "▲" : "▼"} {Math.abs(change).toFixed(2)} ({Math.abs(percentChange).toFixed(2)}%)
                      </span>
                   </div>
                 )}
              </div>
           </div>

           <div className="flex bg-zinc-900 rounded-lg p-1 border border-zinc-800 shadow-inner">
              {TIMEFRAMES.map((tf) => (
                 <button
                    key={tf.id}
                    onClick={() => setSelectedTimeframe(tf.id)}
                    className={cn(
                       "px-4 py-2 text-[9px] font-black uppercase tracking-[0.2em] rounded-md transition-all",
                       selectedTimeframe === tf.id ? "bg-zinc-800 text-white shadow-lg border border-zinc-700" : "text-zinc-600 hover:text-zinc-400"
                    )}
                 >
                    {tf.label}
                 </button>
              ))}
           </div>
        </div>

        {error && (
           <div className="bento-card p-12 bg-rose-500/5 border-rose-500/20 flex flex-col items-center justify-center text-center space-y-4 shadow-2xl">
              <h2 className="text-rose-500 font-bold uppercase tracking-[0.3em] text-xs">Terminal Access Fault</h2>
              <p className="text-zinc-500 text-sm max-w-md font-medium leading-relaxed">{error}</p>
              <button onClick={fetchMarketData} className="mt-6 px-10 py-3 bg-zinc-900 rounded-md text-[10px] font-black uppercase tracking-widest text-white border border-zinc-800 hover:bg-zinc-800 transition-all shadow-xl">Reset Neural Link</button>
           </div>
        )}

        {loading && (
           <div className="h-96 flex flex-col items-center justify-center gap-6 animate-pulse">
              <div className="h-12 w-12 border-4 border-zinc-900 border-t-emerald-500 rounded-full animate-spin shadow-[0_0_20px_rgba(16,185,129,0.2)]" />
              <p className="text-[10px] font-black uppercase tracking-[0.5em] text-zinc-600">Processing Quantitative Matrix</p>
           </div>
        )}

        {data.length > 0 && !loading && (
           <div className="space-y-6 animate-fade-in pb-20">
              {/* Top Chart: Price Action + SMAs */}
              <div className="bento-card p-8 min-h-[450px] shadow-2xl">
                 <div className="flex items-center justify-between mb-8 border-l-2 border-emerald-500 pl-6">
                    <div className="space-y-1">
                       <h3 className="text-[10px] font-black uppercase tracking-[0.4em] text-zinc-500">Price Dynamics & Trend Analysis</h3>
                       <p className="text-zinc-700 text-[9px] font-bold uppercase tracking-widest">Close vs SMA (20, 50)</p>
                    </div>
                    <div className="flex gap-4">
                       <LegendItem color="#10b981" label="Price" />
                       <LegendItem color="#3b82f6" label="SMA 20" dashed />
                       <LegendItem color="#f59e0b" label="SMA 50" dashed />
                    </div>
                 </div>
                 <div className="h-[350px]">
                    <ResponsiveContainer width="100%" height="100%">
                       <AreaChart data={data}>
                          <defs>
                             <linearGradient id="colorClose" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#10b981" stopOpacity={0.2}/>
                                <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                             </linearGradient>
                          </defs>
                          <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} opacity={0.2} />
                          <XAxis 
                             dataKey="Date" 
                             stroke="#52525b" 
                             fontSize={9} 
                             tickLine={false} 
                             axisLine={false} 
                             tickMargin={15}
                             minTickGap={selectedTimeframe === '15y' ? 100 : 30}
                             tickFormatter={(v) => (selectedTimeframe === '15y' || selectedTimeframe === '5y') ? v.split('-')[0] : v}
                          />
                          <YAxis 
                             stroke="#52525b" 
                             fontSize={9} 
                             tickLine={false} 
                             axisLine={false} 
                             domain={['dataMin', 'dataMax']}
                             tickFormatter={(v) => v.toLocaleString()}
                             width={60}
                          />
                          <Tooltip 
                             contentStyle={{ backgroundColor: '#09090b', border: '1px solid #27272a', borderRadius: '8px', fontSize: '10px' }}
                             itemStyle={{ fontWeight: 'bold' }}
                          />
                          <Area type="monotone" dataKey="Close" stroke="#10b981" strokeWidth={2} fillOpacity={1} fill="url(#colorClose)" />
                          <Line type="monotone" dataKey="SMA_20" stroke="#3b82f6" strokeWidth={1} strokeDasharray="5 5" dot={false} opacity={0.6} />
                          <Line type="monotone" dataKey="SMA_50" stroke="#f59e0b" strokeWidth={1} strokeDasharray="5 5" dot={false} opacity={0.6} />
                       </AreaChart>
                    </ResponsiveContainer>
                 </div>
              </div>

              {/* Bottom Chart: RSI Momentum */}
              <div className="bento-card p-6 h-[220px] shadow-xl">
                 <div className="flex items-center justify-between mb-4 border-l-2 border-blue-500 pl-4">
                    <h3 className="text-[10px] font-black uppercase tracking-[0.4em] text-zinc-500">Relative Strength Index (RSI 14)</h3>
                    <span className={cn(
                       "text-[9px] font-black px-2 py-0.5 rounded uppercase",
                       latest!.RSI_14 > 70 ? "text-rose-500 bg-rose-500/10" : (latest!.RSI_14 < 30 ? "text-emerald-500 bg-emerald-500/10" : "text-zinc-500 bg-zinc-900")
                    )}>
                       {latest!.RSI_14 > 70 ? "Overbought" : (latest!.RSI_14 < 30 ? "Oversold" : "Neutral")}
                    </span>
                 </div>
                 <div className="h-[130px]">
                    <ResponsiveContainer width="100%" height="100%">
                       <LineChart data={data}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} opacity={0.1} />
                          <XAxis dataKey="Date" hide />
                          <YAxis stroke="#52525b" fontSize={8} domain={[0, 100]} ticks={[30, 70]} tickLine={false} axisLine={false} width={30} />
                          <Tooltip 
                             contentStyle={{ backgroundColor: '#09090b', border: '1px solid #27272a', borderRadius: '4px', fontSize: '10px' }}
                             labelStyle={{ display: 'none' }}
                          />
                          <ReferenceLine y={70} stroke="#ef4444" strokeDasharray="3 3" label={{ position: 'right', value: '70', fill: '#ef4444', fontSize: 8 }} />
                          <ReferenceLine y={30} stroke="#10b981" strokeDasharray="3 3" label={{ position: 'right', value: '30', fill: '#10b981', fontSize: 8 }} />
                          <Line type="monotone" dataKey="RSI_14" stroke="#3b82f6" strokeWidth={2} dot={false} />
                       </LineChart>
                    </ResponsiveContainer>
                 </div>
              </div>

              {/* AI Command Bar & Insight Box */}
              <section className="space-y-4">
                 <CommandBar onAsk={handleAskAI} disabled={isAnalyzing} />
                 
                 {(aiInsight || isAnalyzing) && (
                    <div className="bento-card p-6 bg-blue-600/5 border-blue-500/20 shadow-[0_0_30px_rgba(37,99,235,0.1)] relative overflow-hidden">
                       <div className="flex items-center gap-2 mb-4 border-b border-zinc-800 pb-4">
                          <div className="w-2 h-2 rounded-full bg-blue-500 shadow-[0_0_8px_rgba(37,99,235,1)] animate-pulse" />
                          <h4 className="text-[9px] font-black uppercase tracking-[0.3em] text-blue-500">Neural Quant Analysis</h4>
                       </div>
                       <div className="text-xs text-zinc-300 leading-relaxed font-medium whitespace-pre-wrap">
                          {aiInsight || "Establishing cognitive link..."}
                          {isAnalyzing && <span className="inline-block w-1.5 h-4 bg-blue-500 ml-1 animate-pulse align-middle" />}
                       </div>
                       {isAnalyzing && (
                          <div className="absolute bottom-0 left-0 h-0.5 bg-blue-500/50 w-full overflow-hidden">
                             <div className="h-full bg-blue-500 w-1/3 animate-[progress_2s_ease-in-out_infinite]" />
                          </div>
                       )}
                    </div>
                 )}
              </section>

              {/* Quantum Data Ledger */}
              <div className="bento-card overflow-hidden shadow-2xl">
                 <div className="p-8 border-b border-zinc-900 bg-zinc-900/40 flex justify-between items-center">
                    <h3 className="text-[10px] font-black uppercase tracking-[0.4em] text-zinc-200">Quantitative Historical Ledger</h3>
                    <div className="px-4 py-2 rounded bg-zinc-950 border border-zinc-800 text-[10px] font-black text-zinc-500 tabular-nums uppercase">
                       Signals_Integrity: Verified
                    </div>
                 </div>
                 <div className="overflow-x-auto max-h-[500px] overflow-y-auto custom-scrollbar">
                    <table className="w-full text-left text-[10px] border-collapse">
                       <thead className="bg-zinc-950 border-b border-zinc-900 text-zinc-600 uppercase font-black tracking-tighter sticky top-0 z-20">
                          <tr>
                             <th className="px-8 py-5">Date</th>
                             <th className="px-8 py-5 text-right">Close</th>
                             <th className="px-8 py-5 text-right text-blue-400">SMA 20</th>
                             <th className="px-8 py-5 text-right text-amber-500">SMA 50</th>
                             <th className="px-8 py-5 text-right text-blue-500 uppercase">RSI (14)</th>
                             <th className="px-8 py-5 text-right">Volume</th>
                          </tr>
                       </thead>
                       <tbody className="divide-y divide-zinc-900/50">
                          {[...data].reverse().slice(0, 300).map((row, i) => (
                             <tr key={i} className="hover:bg-blue-500/[0.03] group transition-all duration-300">
                                <td className="px-8 py-4 font-mono text-zinc-400 font-bold">{row.Date}</td>
                                <td className="px-8 py-4 text-right tabular-nums font-black text-zinc-200">{row.Close.toFixed(2)}</td>
                                <td className="px-8 py-4 text-right tabular-nums text-zinc-500">{row.SMA_20 > 0 ? row.SMA_20.toFixed(2) : '-'}</td>
                                <td className="px-8 py-4 text-right tabular-nums text-zinc-500">{row.SMA_50 > 0 ? row.SMA_50.toFixed(2) : '-'}</td>
                                <td className={cn(
                                   "px-8 py-4 text-right tabular-nums font-bold",
                                   row.RSI_14 > 70 ? "text-rose-500" : (row.RSI_14 < 30 ? "text-emerald-500" : "text-zinc-600")
                                )}>
                                   {row.RSI_14 > 0 ? row.RSI_14.toFixed(2) : '-'}
                                </td>
                                <td className="px-8 py-4 text-right tabular-nums text-zinc-700 font-mono">{(row.Volume || 0).toLocaleString()}</td>
                             </tr>
                          ))}
                       </tbody>
                    </table>
                 </div>
              </div>
           </div>
        )}
      </main>

      {/* Decorative Neural Layer */}
      <div className="fixed inset-0 -z-10 pointer-events-none overflow-hidden opacity-20">
        <div className="absolute top-0 right-0 w-[700px] h-[700px] bg-emerald-500/10 blur-[180px] rounded-full" />
        <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-blue-500/5 blur-[150px] rounded-full" />
      </div>
    </div>
  );
}

function LegendItem({ color, label, dashed }: { color: string, label: string, dashed?: boolean }) {
   return (
      <div className="flex items-center gap-2">
         <div className={cn("h-0.5 w-6", dashed ? "border-t border-dashed" : "bg-current")} style={{ color, borderColor: color }} />
         <span className="text-[9px] font-black uppercase text-zinc-500 tracking-widest">{label}</span>
      </div>
   )
}
