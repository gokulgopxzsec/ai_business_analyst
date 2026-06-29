"use client";

import React, { useState } from "react";
import useSWR from "swr";
import { PlatformNav } from "@/components/platform-nav";
import { cn } from "@/lib/utils";
import { 
  Zap, 
  Activity, 
  Target, 
  TrendingUp, 
  ShieldAlert, 
  DatabaseZap,
  BarChart3,
  Search,
  ArrowUpRight,
  ArrowDownRight,
  BrainCircuit,
  Waves
} from "lucide-react";
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  Tooltip, 
  CartesianGrid 
} from "recharts";

const fetcher = (url: string) => fetch(url).then((res) => res.json());

export default function CommandCenterPage() {
  const [ticker, setTicker] = useState("RELIANCE");
  const { data: matrix, error: matrixError } = useSWR("http://localhost:8000/api/trade/matrix", fetcher, { refreshInterval: 30000 });
  const { data: prediction, error: predError, isValidating } = useSWR(ticker ? `http://localhost:8000/api/trade/predict/${ticker}` : null, fetcher);

  const [investAmount, setInvestAmount] = useState(10000);

  const calculateProfit = (target: number) => {
    if (!prediction) return 0;
    const units = investAmount / prediction.current_data.price;
    return (units * target) - investAmount;
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-50 flex flex-col font-sans">
      <PlatformNav />

      <main className="flex-1 p-6 lg:p-10 space-y-10 max-w-[1700px] mx-auto w-full animate-fade-in pb-20">
        
        {/* Command Header */}
        <header className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-8 border-b border-zinc-900 pb-10">
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20">
               <BrainCircuit className="w-3.5 h-3.5 text-blue-500" />
               <span className="text-[9px] font-black uppercase tracking-[0.2em] text-blue-400">Neural Command Center v4.0</span>
            </div>
            <h1 className="text-6xl font-black tracking-tighter text-white uppercase italic leading-none">
              Sovereign <span className="text-zinc-800 font-normal">Terminal</span>
            </h1>
          </div>
          
          <div className="flex items-center gap-6">
             <div className="flex flex-col items-end">
                <span className="text-[9px] font-black uppercase text-zinc-600 tracking-widest mb-1">Data Vault Status</span>
                <div className="flex items-center gap-2">
                   <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]" />
                   <span className="text-[10px] font-black text-emerald-500 uppercase tracking-tighter">SYNCHRONIZED</span>
                </div>
             </div>
             
             <div className="relative w-64 group">
                <input 
                  type="text" 
                  placeholder="SEARCH TICKER..."
                  onKeyDown={(e) => e.key === 'Enter' && setTicker((e.target as HTMLInputElement).value.toUpperCase())}
                  className="w-full bg-zinc-900 border border-zinc-800 rounded-lg pl-10 pr-4 py-3 text-xs font-black text-white focus:outline-none focus:border-blue-600 transition-all uppercase tracking-widest shadow-inner"
                />
                <Search className="w-4 h-4 text-zinc-700 absolute left-3 top-1/2 -translate-y-1/2 group-hover:text-zinc-400 transition-colors" />
             </div>
          </div>
        </header>

        {/* Bento Grid Layer 1: Analysis & Strategy */}
        <div className="grid grid-cols-12 gap-8">
           
           {/* ROI SIMULATOR */}
           <div className="col-span-12 lg:col-span-4 bento-card p-8 bg-blue-600/5 border-blue-500/20 relative overflow-hidden group">
              <div className="flex items-center gap-3 mb-8">
                 <div className="w-10 h-10 rounded-xl bg-zinc-950 border border-zinc-900 flex items-center justify-center shadow-inner group-hover:scale-110 transition-transform">
                    <Calculator className="w-5 h-5 text-blue-500" />
                 </div>
                 <h3 className="text-xs font-black uppercase tracking-[0.3em] text-white italic underline decoration-blue-500">ROI Simulation Suite</h3>
              </div>
              
              <div className="space-y-10">
                 <div className="space-y-4">
                    <div className="flex justify-between">
                       <label className="text-[9px] font-black text-zinc-600 uppercase tracking-widest">Entry Deployment (INR)</label>
                       <span className="text-xs font-black text-white">₹{investAmount.toLocaleString()}</span>
                    </div>
                    <input 
                       type="range" min="5000" max="1000000" step="5000"
                       value={investAmount}
                       onChange={(e) => setInvestAmount(Number(e.target.value))}
                       className="w-full h-1.5 bg-zinc-900 rounded-lg appearance-none cursor-pointer accent-blue-500"
                    />
                 </div>

                 {prediction && (
                    <div className="grid grid-cols-1 gap-6">
                       <TargetMetric label="Intraday (1D)" profit={calculateProfit(prediction.prediction.targets[0])} target={prediction.prediction.targets[0]} />
                       <TargetMetric label="Swing (7D)" profit={calculateProfit(prediction.prediction.targets[1])} target={prediction.prediction.targets[1]} />
                       <TargetMetric label="Positional (30D)" profit={calculateProfit(prediction.prediction.targets[2])} target={prediction.prediction.targets[2]} highlight />
                    </div>
                 )}
              </div>
           </div>

           {/* TACTICAL BRIEFS */}
           <div className="col-span-12 lg:col-span-8 bento-card p-0 flex flex-col lg:flex-row divide-y lg:divide-y-0 lg:divide-x divide-zinc-900 overflow-hidden">
              {prediction ? (
                 <>
                    <BriefBlock title="INTRADAY_STRAT" brief={prediction.prediction.briefs.intraday} icon={<Zap className="text-amber-500" />} />
                    <BriefBlock title="SWING_CAPTURE" brief={prediction.prediction.briefs.swing} icon={<TrendingUp className="text-blue-500" />} />
                    <BriefBlock title="LONG_THESIS" brief={prediction.prediction.briefs.long_term} icon={<Target className="text-emerald-500" />} highlight />
                 </>
              ) : (
                 <div className="w-full flex items-center justify-center h-full text-zinc-700 font-black text-[10px] uppercase tracking-[0.5em] animate-pulse">Initializing Tactical Sync...</div>
              )}
           </div>
        </div>

        {/* Bento Grid Layer 2: Matrix & Heatmap */}
        <div className="grid grid-cols-12 gap-8">
           
           {/* SENTIMENT HEATMAP / MATRIX */}
           <div className="col-span-12 lg:col-span-9 bento-card p-0 overflow-hidden">
              <div className="p-6 border-b border-zinc-900 bg-zinc-900/20 flex justify-between items-center">
                 <div className="flex items-center gap-3">
                    <Waves className="w-4 h-4 text-zinc-500" />
                    <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500 italic">Equity Flow Matrix</h3>
                 </div>
                 <div className="flex gap-4">
                    <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-emerald-500" /><span className="text-[8px] font-black text-zinc-500">ACCUMULATION</span></div>
                    <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-rose-500" /><span className="text-[8px] font-black text-zinc-500">DISTRIBUTION</span></div>
                 </div>
              </div>
              <div className="overflow-x-auto">
                 <table className="w-full text-left text-[11px] border-collapse">
                    <thead className="bg-black border-b border-zinc-900 text-zinc-600 font-black uppercase tracking-tighter tabular-nums">
                       <tr>
                          <th className="px-6 py-4">TICKER_ID</th>
                          <th className="px-6 py-4">PRICE_INR</th>
                          <th className="px-6 py-4">VOL_ANN%</th>
                          <th className="px-6 py-4">RISK_IDX</th>
                          <th className="px-6 py-4 text-right">FLOW_SIGNAL</th>
                       </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-900/50">
                       {matrix ? matrix.map((row: any) => (
                          <tr key={row.ticker} onClick={() => setTicker(row.ticker)} className="hover:bg-blue-500/[0.03] transition-colors cursor-pointer group">
                             <td className="px-6 py-4 font-black group-hover:text-blue-400 transition-colors">{row.ticker}</td>
                             <td className="px-6 py-4 font-mono font-bold italic tabular-nums text-white">₹{row.price.toLocaleString()}</td>
                             <td className="px-6 py-4 text-zinc-500 font-bold italic tabular-nums">{row.volatility.toFixed(1)}%</td>
                             <td className="px-6 py-4">
                                <div className="flex items-center gap-3">
                                   <div className="flex-1 h-1 bg-zinc-900 rounded-full overflow-hidden max-w-[60px]">
                                      <div style={{ width: `${row.risk_score}%` }} className={cn("h-full", row.risk_score > 70 ? "bg-rose-500" : "bg-blue-500")} />
                                   </div>
                                   <span className="text-[9px] font-black tabular-nums">{row.risk_score}</span>
                                </div>
                             </td>
                             <td className="px-6 py-4 text-right">
                                <span className={cn(
                                   "px-3 py-1 rounded-md text-[9px] font-black tracking-widest",
                                   row.status === "ACCUMULATION" ? "bg-emerald-500/10 text-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.2)] border border-emerald-500/20" :
                                   row.status === "DISTRIBUTION" ? "bg-rose-500/10 text-rose-400 shadow-[0_0_15px_rgba(239,68,68,0.2)] border border-rose-500/20" :
                                   "bg-zinc-900 text-zinc-600"
                                )}>
                                   {row.status}
                                </span>
                             </td>
                          </tr>
                       )) : (
                          [...Array(5)].map((_, i) => <tr key={i} className="animate-pulse"><td colSpan={5} className="px-6 py-8 border-b border-zinc-900/50" /></tr>)
                       )}
                    </tbody>
                 </table>
              </div>
           </div>

           {/* RISK INDEX GAUGES */}
           <div className="col-span-12 lg:col-span-3 bento-card p-8 flex flex-col justify-between">
              <div className="space-y-2">
                 <ShieldAlert className="w-8 h-8 text-amber-500" />
                 <h3 className="text-[11px] font-black uppercase tracking-[0.3em] text-white">Systemic Stress</h3>
                 <p className="text-[10px] text-zinc-600 font-medium leading-relaxed italic">Real-time aggregate risk across the sovereign equitiy vault.</p>
              </div>
              
              <div className="text-center py-10">
                 <p className="text-8xl font-black italic tracking-tighter text-zinc-800 leading-none">24</p>
                 <p className="text-[9px] font-black uppercase tracking-widest text-zinc-500 mt-4 underline decoration-emerald-500">LOW STRESS ENVIRONMENT</p>
              </div>
              
              <div className="space-y-4">
                 <div className="h-px bg-zinc-900 w-full" />
                 <div className="flex justify-between items-center">
                    <span className="text-[8px] font-black text-zinc-700 uppercase">Baseline Drift</span>
                    <span className="text-[10px] font-black text-emerald-500 tabular-nums">-0.14%</span>
                 </div>
              </div>
           </div>
        </div>

        {/* OHLCV CHART */}
        <div className="bento-card p-10 space-y-10">
           <div className="flex justify-between items-center">
              <div className="flex items-center gap-4">
                 <BarChart3 className="w-6 h-6 text-zinc-700" />
                 <div>
                    <h3 className="text-2xl font-black text-white italic tracking-tighter uppercase">{ticker} <span className="text-zinc-800 font-normal underline decoration-blue-500">HISTORICAL_HORIZON</span></h3>
                    <p className="text-[9px] text-zinc-600 font-black uppercase tracking-widest mt-1">100-Day Performance Visualizer</p>
                 </div>
              </div>
              {prediction && (
                 <div className="flex gap-10">
                    <MetricMini label="Ann. Volatility" value={`${prediction.current_data.volatility.toFixed(2)}%`} />
                    <MetricMini label="Current RSI" value={prediction.current_data.rsi.toFixed(2)} />
                    <MetricMini label="SMA 50 Delta" value={`${((prediction.current_data.price - prediction.current_data.sma_50) / prediction.current_data.sma_50 * 100).toFixed(2)}%`} />
                 </div>
              )}
           </div>

           <div className="h-[400px] w-full mt-10">
              <ResponsiveContainer width="100%" height="100%">
                 <AreaChart data={prediction?.historical || []}>
                    <defs>
                       <linearGradient id="colorClose" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                          <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                       </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#18181b" />
                    <XAxis 
                       dataKey="Date" 
                       axisLine={false} 
                       tickLine={false} 
                       tick={{fill: '#52525b', fontSize: 10, fontWeight: 900}} 
                       minTickGap={30}
                    />
                    <YAxis 
                       domain={['auto', 'auto']} 
                       axisLine={false} 
                       tickLine={false} 
                       tick={{fill: '#52525b', fontSize: 10, fontWeight: 900}} 
                       mirror
                    />
                    <Tooltip 
                       contentStyle={{backgroundColor: '#09090b', border: '1px solid #27272a', borderRadius: '12px', fontSize: '10px'}}
                       itemStyle={{fontWeight: 900, color: '#3b82f6'}}
                    />
                    <Area 
                       type="monotone" 
                       dataKey="Close" 
                       stroke="#3b82f6" 
                       strokeWidth={4}
                       fillOpacity={1} 
                       fill="url(#colorClose)" 
                       animationDuration={2000}
                    />
                 </AreaChart>
              </ResponsiveContainer>
           </div>
        </div>

      </main>

      {/* Neural Background */}
      <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none opacity-20">
         <div className="absolute top-[-10%] right-[-10%] w-[800px] h-[800px] bg-blue-600/10 blur-[180px] rounded-full" />
         <div className="absolute bottom-[-10%] left-[-10%] w-[600px] h-[600px] bg-emerald-600/10 blur-[150px] rounded-full" />
      </div>
    </div>
  );
}

function TargetMetric({ label, profit, target, highlight }: any) {
  return (
    <div className={cn(
       "flex justify-between items-end p-4 rounded-xl border transition-all",
       highlight ? "bg-emerald-500/10 border-emerald-500/30 scale-105 shadow-2xl z-10" : "bg-zinc-900 border-zinc-800"
    )}>
       <div className="space-y-1">
          <span className="text-[8px] font-black text-zinc-500 uppercase tracking-widest">{label}</span>
          <p className="text-sm font-black italic text-white tabular-nums tracking-tighter">₹{target.toLocaleString(undefined, { maximumFractionDigits: 1 })}</p>
       </div>
       <div className="text-right">
          <div className="flex items-center gap-1.5 justify-end">
             {profit >= 0 ? <ArrowUpRight className="w-3 h-3 text-emerald-500" /> : <ArrowDownRight className="w-3 h-3 text-rose-500" />}
             <span className={cn("text-lg font-black italic tabular-nums tracking-tighter leading-none", profit >= 0 ? "text-emerald-500" : "text-rose-500")}>
                ₹{Math.abs(profit).toLocaleString(undefined, { maximumFractionDigits: 0 })}
             </span>
          </div>
          <p className="text-[8px] font-bold text-zinc-600 uppercase tracking-widest mt-1">PROJ_NET</p>
       </div>
    </div>
  );
}

function BriefBlock({ title, brief, icon, highlight }: any) {
   return (
      <div className={cn(
         "flex-1 p-8 space-y-6 group transition-all duration-500",
         highlight ? "bg-emerald-500/[0.03] hover:bg-emerald-500/[0.06]" : "hover:bg-blue-500/[0.04]"
      )}>
         <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-zinc-950 border border-zinc-900 flex items-center justify-center shadow-inner group-hover:scale-110 transition-transform">{icon}</div>
            <span className="text-[9px] font-black uppercase tracking-[0.4em] text-zinc-600">{title}</span>
         </div>
         <p className="text-sm font-medium leading-relaxed italic text-zinc-300 font-serif">"{brief}"</p>
      </div>
   );
}

function MetricMini({ label, value }: any) {
   return (
      <div className="text-right">
         <p className="text-[8px] font-black text-zinc-700 uppercase tracking-widest">{label}</p>
         <p className="text-sm font-black text-zinc-300 italic tracking-tighter mt-1">{value}</p>
      </div>
   )
}

function Calculator({ icon }: any) {
   return (
      <div className="w-10 h-10 rounded-xl bg-zinc-950 border border-zinc-900 flex items-center justify-center shadow-inner group-hover:scale-110 transition-transform">
         {icon}
      </div>
   );
}
