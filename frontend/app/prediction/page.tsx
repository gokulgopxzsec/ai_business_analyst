"use client";

import React, { useState, useEffect } from "react";
import { cn } from "@/lib/utils";
import { PlatformNav } from "@/components/platform-nav";
import { 
  Zap, 
  History, 
  BrainCircuit, 
  ShieldAlert, 
  Activity,
  TrendingUp,
  Calculator,
  CalendarDays,
  Target,
  DatabaseZap,
  Trash2,
  Gauge,
  Waves,
  ArrowUpRight
} from "lucide-react";

interface Prediction {
  ticker: string;
  current_price: number;
  technical_score: number;
  sentiment_score: number;
  risk_score: number;
  smart_money_status: "ACCUMULATION" | "DISTRIBUTION" | "NEUTRAL";
  probability_of_growth_30d: string;
  targets: {
     day_trade_1d: number;
     swing_7d: number;
     positional_30d: number;
  };
  tactical_briefs: {
     intraday: string;
     swing: string;
     long_term: string;
  };
  consensus: string;
  reasoning: string;
  raw_volatility: number;
  raw_volume_velocity: number;
  timestamp: string;
}

export default function PredictionPage() {
  const [ticker, setTicker] = useState("");
  const [currentPrediction, setCurrentPrediction] = useState<Prediction | null>(null);
  const [history, setHistory] = useState<Prediction[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [investAmount, setInvestAmount] = useState<number>(5000);

  useEffect(() => {
    const savedHistory = localStorage.getItem("neural_prediction_history");
    const lastSession = localStorage.getItem("active_neural_prediction");
    const savedAmount = localStorage.getItem("neural_invest_amount");
    const lastTicker = localStorage.getItem("last_ticker_searched");

    if (savedHistory) setHistory(JSON.parse(savedHistory));
    if (lastSession) setCurrentPrediction(JSON.parse(lastSession));
    if (savedAmount) setInvestAmount(Number(savedAmount));
    if (lastTicker) setTicker(lastTicker);
  }, []);

  useEffect(() => {
    localStorage.setItem("neural_invest_amount", investAmount.toString());
  }, [investAmount]);

  const handlePredict = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ticker.trim()) return;
    
    setLoading(true);
    setError(null);
    localStorage.setItem("last_ticker_searched", ticker.toUpperCase());

    try {
      const res = await fetch(`http://localhost:8000/api/prediction/30d?ticker=${ticker}`);
      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.detail || "Neural synthesis breach.");
      }
      const data = await res.json();
      
      setCurrentPrediction(data);
      const newHistory = [data, ...history.filter(h => h.ticker !== data.ticker)].slice(0, 12);
      setHistory(newHistory);
      
      localStorage.setItem("active_neural_prediction", JSON.stringify(data));
      localStorage.setItem("neural_prediction_history", JSON.stringify(newHistory));
      
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const calculateROI = (targetPrice: number) => {
    if (!currentPrediction) return 0;
    const units = investAmount / currentPrediction.current_price;
    return (units * targetPrice) - investAmount;
  };

  const clearHistory = () => {
    localStorage.removeItem("active_neural_prediction");
    localStorage.removeItem("neural_prediction_history");
    setHistory([]);
    setCurrentPrediction(null);
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-50 flex flex-col font-sans selection:bg-blue-500/30">
      <PlatformNav />

      <main className="flex-1 p-6 lg:p-10 space-y-12 max-w-[1600px] mx-auto w-full animate-fade-in pb-24">
        {/* Terminal Header */}
        <header className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-10 border-b border-zinc-900 pb-12">
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20">
               <DatabaseZap className="w-3.5 h-3.5 text-blue-500 animate-pulse" />
               <span className="text-[9px] font-black uppercase tracking-[0.2em] text-blue-400">Tactical Day-Trader Terminal Active</span>
            </div>
            <h1 className="text-7xl font-black tracking-tighter text-white uppercase italic leading-none">
              Neural <span className="text-zinc-800 font-normal underline decoration-blue-500 decoration-8 underline-offset-[12px]">Execution</span>
            </h1>
          </div>
          
          <form onSubmit={handlePredict} className="w-full lg:max-w-md flex gap-3">
             <input 
               type="text" 
               placeholder="Ticker (RELIANCE, TCS)..."
               value={ticker}
               onChange={(e) => setTicker(e.target.value)}
               className="flex-1 bg-zinc-900 border border-zinc-800 rounded-xl px-6 py-5 text-sm font-black text-white focus:outline-none focus:border-blue-600 transition-all shadow-inner uppercase tracking-widest placeholder:text-zinc-700"
             />
             <button disabled={loading} className="px-10 py-5 rounded-xl bg-white text-black text-[10px] font-black uppercase tracking-[0.2em] hover:bg-zinc-200 transition-all shadow-2xl disabled:opacity-50">
               {loading ? "FUSING..." : "SYNTHESIZE"}
             </button>
          </form>
        </header>

        {currentPrediction && !loading && (
          <div className="space-y-12 animate-slide-up">
            
            {/* 1. Day Trader's Volume-Volatility Matrix */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
               {/* ... (existing matrix cards) ... */}
            </div>

            {/* 1.5 Sovereign Price Horizon - NEW SECTION */}
            <div className="bento-card p-10 bg-zinc-900/40 border-l-4 border-l-blue-500 shadow-2xl animate-in fade-in slide-in-from-left duration-700">
               <div className="flex flex-col md:flex-row justify-between items-center gap-12">
                  <div className="space-y-2 text-center md:text-left">
                     <span className="text-[10px] font-black text-zinc-600 uppercase tracking-[0.5em]">Current Entry Level</span>
                     <p className="text-6xl font-black text-white tabular-nums tracking-tighter italic">₹{currentPrediction.current_price.toLocaleString(undefined, { minimumFractionDigits: 2 })}</p>
                     <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest">Verified Direct Exchange Feed</p>
                  </div>
                  
                  <div className="hidden md:block h-12 w-px bg-zinc-800 relative">
                     <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-zinc-950 border border-zinc-800 flex items-center justify-center">
                        <ArrowUpRight className="w-4 h-4 text-emerald-500" />
                     </div>
                  </div>

                  <div className="space-y-2 text-center md:text-right">
                     <span className="text-[10px] font-black text-blue-500 uppercase tracking-[0.5em]">Positional AI Target (30D)</span>
                     <p className="text-6xl font-black text-emerald-500 tabular-nums tracking-tighter italic">₹{currentPrediction.targets.positional_30d.toLocaleString(undefined, { minimumFractionDigits: 2 })}</p>
                     <div className="flex items-center justify-center md:justify-end gap-3 mt-2">
                        <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-500 text-[10px] font-black uppercase tracking-widest">
                           +{( (currentPrediction.targets.positional_30d - currentPrediction.current_price) / currentPrediction.current_price * 100).toFixed(2)}% LIFT
                        </span>
                        <span className="text-zinc-600 text-[10px] font-bold uppercase">Expected Alpha</span>
                     </div>
                  </div>
               </div>
            </div>

            {/* 2. Tactical Execution Workspace */}
            <div className="grid grid-cols-12 gap-8">
               <div className="col-span-12 lg:col-span-8 space-y-8">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                     <TacticalCard icon={<Zap className="w-4 h-4 text-amber-500" />} title="Intraday (1D)" price={currentPrediction.targets.day_trade_1d} brief={currentPrediction.tactical_briefs.intraday} roi={calculateROI(currentPrediction.targets.day_trade_1d)} />
                     <TacticalCard icon={<TrendingUp className="w-4 h-4 text-blue-500" />} title="Swing (7D)" price={currentPrediction.targets.swing_7d} brief={currentPrediction.tactical_briefs.swing} roi={calculateROI(currentPrediction.targets.swing_7d)} />
                     <TacticalCard icon={<CalendarDays className="w-4 h-4 text-emerald-500" />} title="Positional (30D)" price={currentPrediction.targets.positional_30d} brief={currentPrediction.tactical_briefs.long_term} roi={calculateROI(currentPrediction.targets.positional_30d)} />
                  </div>

                  <div className="bento-card p-12 bg-blue-600/5 border-blue-500/20 relative overflow-hidden group">
                     <div className="flex items-center gap-3 mb-10">
                        <Calculator className="w-6 h-6 text-blue-500" />
                        <h3 className="text-xs font-black uppercase tracking-[0.4em] text-white">Quantum ROI Simulator</h3>
                     </div>
                     <div className="flex flex-col md:flex-row gap-16 items-center">
                        <div className="space-y-6 w-full md:w-2/5">
                           <label className="text-[10px] font-black text-zinc-600 uppercase tracking-widest">Entry Capital Deployment (INR)</label>
                           <input type="range" min="5000" max="1000000" step="5000" value={investAmount} onChange={(e) => setInvestAmount(Number(e.target.value))} className="w-full h-1.5 bg-zinc-900 rounded-lg appearance-none cursor-pointer accent-blue-500" />
                           <p className="text-5xl font-black text-white tabular-nums tracking-tighter italic">₹{investAmount.toLocaleString()}</p>
                        </div>
                        <div className="flex-1 grid grid-cols-1 gap-10 w-full">
                           <ROIMetric label="30D Projected Net Profit/Loss" value={calculateROI(currentPrediction.targets.positional_30d)} isProfit={calculateROI(currentPrediction.targets.positional_30d) >= 0} />
                           <ROIMetric label="Terminal Portfolio Value" value={investAmount + calculateROI(currentPrediction.targets.positional_30d)} isProfit={true} />
                        </div>
                     </div>
                  </div>
               </div>

               <div className="col-span-12 lg:col-span-4 space-y-6">
                  <div className="bento-card p-12 space-y-8 h-full flex flex-col justify-center">
                     <div className="flex justify-between items-center border-b border-zinc-900 pb-6">
                        <h3 className="text-[10px] font-black text-zinc-600 uppercase tracking-[0.5em]">Consensus Thesis</h3>
                        <span className={cn("text-[11px] font-black px-4 py-1.5 rounded-full border tracking-widest", currentPrediction.consensus.includes("BUY") ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/20" : "bg-zinc-900 text-zinc-400 border-zinc-800")}>
                           {currentPrediction.consensus}
                        </span>
                     </div>
                     <p className="text-2xl text-zinc-100 font-medium leading-snug italic font-serif leading-relaxed">
                        "{currentPrediction.reasoning}"
                     </p>
                  </div>
               </div>
            </div>

            {/* 3. Prediction Archive Grid */}
            <section className="space-y-8 pt-10 border-t border-zinc-900">
               <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                     <History className="w-5 h-5 text-zinc-500" />
                     <h3 className="text-[11px] font-black uppercase tracking-[0.4em] text-zinc-500 italic">Temporal Synthesis Archive</h3>
                  </div>
                  <button onClick={clearHistory} className="flex items-center gap-2 text-[9px] font-black text-zinc-700 hover:text-rose-500 transition-colors uppercase tracking-widest">
                     <Trash2 className="w-3 h-3" />
                     Purge Session Vault
                  </button>
               </div>
               
               <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-6 gap-4">
                  {history.map((prev, i) => (
                    <div 
                      key={i} 
                      onClick={() => { setCurrentPrediction(prev); setTicker(prev.ticker.replace('.NS', '')); }}
                      className={cn(
                        "p-6 rounded-2xl border transition-all cursor-pointer group relative overflow-hidden",
                        currentPrediction?.ticker === prev.ticker ? "bg-blue-600/10 border-blue-500/40 scale-[1.02] shadow-2xl" : "bg-zinc-900/20 border-zinc-900 hover:border-zinc-700 hover:bg-zinc-900/40"
                      )}
                    >
                       <div className="space-y-4">
                          <div className="flex justify-between items-start">
                             <p className="text-sm font-black text-white group-hover:text-blue-400 transition-colors uppercase tracking-widest">{prev.ticker}</p>
                             <div className={cn("w-1.5 h-1.5 rounded-full", prev.consensus.includes("BUY") ? "bg-emerald-500" : "bg-zinc-600")} />
                          </div>
                          <div>
                             <p className="text-xs font-black text-zinc-300 tabular-nums">₹{prev.current_price.toLocaleString()}</p>
                             <p className="text-[9px] font-bold text-zinc-600 uppercase mt-1">Growth: {prev.probability_of_growth_30d}</p>
                          </div>
                       </div>
                    </div>
                  ))}
               </div>
            </section>
          </div>
        )}

        {loading && !currentPrediction && (
          <div className="h-96 flex flex-col items-center justify-center gap-8">
             <div className="w-16 h-1 bg-zinc-900 rounded-full overflow-hidden">
                <div className="h-full bg-blue-500 animate-[progress_2s_ease-in-out_infinite]" />
             </div>
             <span className="text-[10px] font-black text-zinc-700 uppercase tracking-[0.5em] animate-pulse">Running Neural Simulation & RAG Fusion</span>
          </div>
        )}
      </main>
    </div>
  );
}

function TacticalCard({ icon, title, price, brief, roi }: any) {
  return (
    <div className="bento-card p-8 space-y-6 hover:border-zinc-700 transition-all group bg-zinc-900/20">
       <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
             <div className="w-8 h-8 rounded-lg bg-zinc-900 flex items-center justify-center border border-zinc-800">{icon}</div>
             <span className="text-[10px] font-black uppercase text-zinc-500 tracking-[0.2em]">{title}</span>
          </div>
          <span className={cn("text-xs font-black tabular-nums", roi >= 0 ? "text-emerald-500" : "text-rose-500")}>
             {roi >= 0 ? "+" : ""}₹{Math.abs(roi).toLocaleString(undefined, { maximumFractionDigits: 0 })}
          </span>
       </div>
       <div>
          <p className="text-3xl font-mono font-bold text-white tabular-nums tracking-tighter italic">₹{price.toLocaleString(undefined, { minimumFractionDigits: 2 })}</p>
          <p className="text-[9px] font-bold text-zinc-700 uppercase tracking-[0.3em] mt-2 border-l border-zinc-800 pl-3">Sovereign Target Exit</p>
       </div>
       <p className="text-[10px] text-zinc-500 leading-relaxed font-medium line-clamp-3 italic">{brief}</p>
    </div>
  );
}

function ROIMetric({ label, value, isProfit }: any) {
   return (
      <div className="space-y-2">
         <span className="text-[10px] font-black text-zinc-600 uppercase tracking-widest">{label}</span>
         <p className={cn("text-5xl font-black tabular-nums leading-none tracking-tighter italic", isProfit ? "text-emerald-500" : "text-rose-500")}>
            {value >= 0 ? "+" : "-"}₹{Math.abs(value).toLocaleString(undefined, { maximumFractionDigits: 0 })}
         </p>
      </div>
   )
}

function HealthBar({ label, score, color }: any) {
   return (
      <div className="space-y-2">
         <div className="flex justify-between text-[9px] font-black uppercase text-zinc-600 tracking-[0.2em]">
            <span>{label}</span>
            <span className="text-zinc-400">{score}%</span>
         </div>
         <div className="h-1 bg-zinc-900 rounded-full overflow-hidden shadow-inner">
            <div style={{ width: `${score}%` }} className={cn("h-full transition-all duration-1000 shadow-[0_0_10px_rgba(255,255,255,0.1)]", color)} />
         </div>
      </div>
   )
}
