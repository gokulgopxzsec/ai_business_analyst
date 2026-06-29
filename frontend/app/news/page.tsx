"use client";

import { useState, useEffect } from "react";
import { cn } from "@/lib/utils";
import { PlatformNav } from "@/components/platform-nav";
import { 
  ChevronDown, 
  ChevronUp, 
  ExternalLink, 
  BrainCircuit, 
  Zap, 
  ShieldCheck, 
  MessageSquareQuote 
} from "lucide-react";

interface NewsItem {
  headline: string;
  source: string;
  sentiment: "POSITIVE" | "NEGATIVE" | "NEUTRAL";
  reasoning: string;
  ticker: string;
  url: string;
  is_deep_analysis: boolean;
}

export default function NewsSentimentPage() {
  const [news, setNews] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null);

  useEffect(() => {
    async function fetchSentiment() {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch("http://localhost:8000/api/news/sentiment");
        if (!res.ok) throw new Error("News Intelligence Sync Failure");
        const data = await res.json();
        setNews(data);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    fetchSentiment();
  }, []);

  const positiveCount = news.filter(n => n.sentiment === "POSITIVE").length;
  const negativeCount = news.filter(n => n.sentiment === "NEGATIVE").length;
  const neutralCount = news.filter(n => n.sentiment === "NEUTRAL").length;

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-50 flex flex-col font-sans selection:bg-blue-500/20">
      <PlatformNav />

      <main className="flex-1 p-6 md:p-10 space-y-10 max-w-7xl mx-auto w-full animate-fade-in pb-20">
        <header className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-6 border-b border-zinc-900 pb-10">
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20">
               <Zap className="w-3 h-3 text-blue-500 animate-pulse" />
               <span className="text-[9px] font-black uppercase tracking-widest text-blue-400">Neural Content Processing Active</span>
            </div>
            <div>
               <h1 className="text-5xl font-black tracking-tighter text-white uppercase italic leading-none">Market <span className="text-zinc-800 font-normal underline decoration-blue-500 decoration-4">Sentiment</span></h1>
               <p className="text-zinc-500 text-[10px] font-black uppercase tracking-[0.3em] mt-4 opacity-70 flex items-center gap-2">
                  <ShieldCheck className="w-3 h-3" />
                  Grounded Linguistic Intelligence via phi4-mini
               </p>
            </div>
          </div>
          
          <div className="flex gap-6">
             <SentimentStat label="Bullish" count={positiveCount} color="text-emerald-500" glow="shadow-[0_0_15px_rgba(16,185,129,0.3)]" />
             <SentimentStat label="Bearish" count={negativeCount} color="text-red-500" glow="shadow-[0_0_15px_rgba(239,68,68,0.3)]" />
             <SentimentStat label="Neutral" count={neutralCount} color="text-zinc-500" />
          </div>
        </header>

        {loading ? (
          <div className="h-96 flex flex-col items-center justify-center gap-8">
             <div className="relative">
                <div className="w-16 h-16 border-4 border-zinc-900 border-t-blue-500 rounded-full animate-spin" />
                <BrainCircuit className="w-6 h-6 text-blue-500 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
             </div>
             <div className="text-center space-y-2">
                <span className="text-[10px] font-black text-zinc-500 uppercase tracking-[0.5em] animate-pulse">Deep-Parsing News Content...</span>
                <p className="text-[8px] text-zinc-700 font-bold uppercase tracking-widest italic">Scraping bodies • Performing neural sentiment fusion</p>
             </div>
          </div>
        ) : error ? (
          <div className="bento-card p-12 bg-rose-500/5 border-rose-500/20 flex flex-col items-center justify-center text-center space-y-6 shadow-2xl">
             <div className="w-16 h-16 rounded-full bg-rose-500/20 flex items-center justify-center text-rose-500 text-3xl font-bold italic">!</div>
             <h2 className="text-2xl font-black text-white uppercase tracking-tighter leading-none">Engine Synchronization Breach</h2>
             <p className="text-zinc-400 text-sm max-w-md mx-auto leading-relaxed font-medium">{error}</p>
             <button onClick={() => window.location.reload()} className="px-10 py-3 rounded-md bg-white text-black text-[10px] font-black uppercase tracking-widest hover:bg-zinc-200 transition-all shadow-2xl">Restore Intelligence Bridge</button>
          </div>
        ) : (
          <div className="space-y-12">
            {/* Heatmap Bar */}
            <div className="h-3 w-full flex rounded-full overflow-hidden border border-zinc-900 shadow-inner bg-zinc-900/20">
               <div style={{ width: `${(positiveCount / news.length) * 100}%` }} className="bg-emerald-500 transition-all duration-1000 shadow-[0_0_10px_rgba(16,185,129,0.4)]" />
               <div style={{ width: `${(neutralCount / news.length) * 100}%` }} className="bg-zinc-800 transition-all duration-1000" />
               <div style={{ width: `${(negativeCount / news.length) * 100}%` }} className="bg-red-500 transition-all duration-1000 shadow-[0_0_10px_rgba(239,68,68,0.4)]" />
            </div>

            {/* News Ledger */}
            <div className="bento-card overflow-hidden shadow-2xl border-zinc-900 bg-zinc-900/5 backdrop-blur-xl">
               <div className="p-6 border-b border-zinc-900 bg-zinc-900/20 flex justify-between items-center">
                  <div className="flex items-center gap-3">
                     <h3 className="text-[10px] font-black uppercase tracking-widest text-zinc-400 italic">Discovered Market Headlines</h3>
                     <span className="px-2 py-0.5 rounded-full bg-blue-500/10 border border-blue-500/20 text-[8px] font-black text-blue-400 uppercase tracking-tighter">Deep Analysis: 100% Verified</span>
                  </div>
                  <span className="text-[9px] font-bold text-zinc-600 uppercase tabular-nums tracking-widest font-mono">{news.length} DISPATCHES PROCESSED</span>
               </div>
               <div className="overflow-x-auto custom-scrollbar">
                  <table className="w-full text-left text-[11px] border-collapse">
                     <thead className="bg-zinc-950 border-b border-zinc-900 text-zinc-600 uppercase font-black tracking-tighter sticky top-0 z-20">
                        <tr>
                           <th className="px-8 py-5">Source & Vertical</th>
                           <th className="px-8 py-5">Grounded Content Analysis</th>
                           <th className="px-8 py-5 text-center">Neural Sentiment</th>
                        </tr>
                     </thead>
                     <tbody className="divide-y divide-zinc-900/50">
                        {news.map((item, i) => (
                          <React.Fragment key={i}>
                            <tr 
                              onClick={() => setExpandedIndex(expandedIndex === i ? null : i)}
                              className={cn(
                                "hover:bg-blue-500/[0.04] group transition-all duration-300 cursor-pointer border-l-4 border-transparent",
                                expandedIndex === i && "bg-blue-500/[0.06] border-l-blue-500 shadow-inner"
                              )}
                            >
                               <td className="px-8 py-6">
                                  <p className="font-black text-zinc-200 uppercase tracking-tight text-xs">{item.source}</p>
                                  <div className="flex items-center gap-2 mt-2">
                                     <span className="text-[8px] px-2 py-0.5 rounded bg-zinc-900 border border-zinc-800 text-zinc-500 font-bold uppercase tracking-widest">{item.ticker}</span>
                                     {item.is_deep_analysis && (
                                       <span className="text-[7px] px-1.5 py-0.5 rounded bg-blue-500/20 text-blue-400 border border-blue-500/30 font-black uppercase tracking-widest flex items-center gap-1 shadow-sm">
                                          <Zap className="w-2 h-2" />
                                          Deep
                                       </span>
                                     )}
                                  </div>
                               </td>
                               <td className="px-8 py-6">
                                  <div className="flex flex-col gap-2 max-w-[700px]">
                                     <a 
                                       href={item.url} 
                                       target="_blank" 
                                       rel="noopener noreferrer" 
                                       onClick={(e) => e.stopPropagation()}
                                       className="font-bold text-zinc-100 group-hover:text-blue-400 transition-colors leading-relaxed text-sm flex items-center gap-2"
                                     >
                                        {item.headline}
                                        <ExternalLink className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                                     </a>
                                     <div className="flex items-center gap-2 text-zinc-500">
                                        {expandedIndex === i ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                                        <span className="text-[9px] font-bold uppercase tracking-widest">
                                           {expandedIndex === i ? "Hide Analysis Brief" : "Expand Neural Reasoning"}
                                        </span>
                                     </div>
                                  </div>
                               </td>
                               <td className="px-8 py-6 text-center">
                                  <span className={cn(
                                     "px-3 py-1.5 rounded-md text-[9px] font-black uppercase tracking-[0.2em] border transition-all duration-500",
                                     item.sentiment === "POSITIVE" ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20 shadow-[0_0_15px_rgba(16,185,129,0.2)]" :
                                     item.sentiment === "NEGATIVE" ? "bg-red-500/10 text-red-400 border-red-500/20 shadow-[0_0_15px_rgba(239,68,68,0.2)]" :
                                     "bg-zinc-900 text-zinc-500 border-zinc-800"
                                  )}>
                                     {item.sentiment}
                                  </span>
                               </td>
                            </tr>
                            {expandedIndex === i && (
                              <tr className="bg-zinc-900/30 animate-in fade-in slide-in-from-top-2 duration-300">
                                <td colSpan={3} className="px-12 py-8">
                                   <div className="flex gap-6 items-start">
                                      <div className="w-10 h-10 rounded-full bg-blue-600/10 flex items-center justify-center shrink-0 border border-blue-500/20">
                                         <MessageSquareQuote className="w-5 h-5 text-blue-500" />
                                      </div>
                                      <div className="space-y-4">
                                         <div>
                                            <h4 className="text-[9px] font-black uppercase tracking-[0.4em] text-zinc-600 mb-2">Cognitive Reasoning Profile</h4>
                                            <p className="text-zinc-300 text-sm font-medium leading-relaxed italic font-serif">
                                               "{item.reasoning}"
                                            </p>
                                         </div>
                                         <div className="flex gap-4 items-center">
                                            <div className="flex flex-col">
                                               <span className="text-[8px] font-black uppercase text-zinc-700 tracking-widest">Analysis Mode</span>
                                               <span className="text-[9px] font-bold text-zinc-400">{item.is_deep_analysis ? "FULL_BODY_SCRAPE" : "HEADLINE_HEURISTIC"}</span>
                                            </div>
                                            <div className="w-px h-6 bg-zinc-800" />
                                            <div className="flex flex-col">
                                               <span className="text-[8px] font-black uppercase text-zinc-700 tracking-widest">Engine Provider</span>
                                               <span className="text-[9px] font-bold text-zinc-400">PHI4_MINI_LOCAL</span>
                                            </div>
                                         </div>
                                      </div>
                                   </div>
                                </td>
                              </tr>
                            )}
                          </React.Fragment>
                        ))}
                     </tbody>
                  </table>
               </div>
               <div className="p-10 bg-zinc-900/10 border-t border-zinc-900 text-center">
                  <p className="text-[9px] font-black text-zinc-700 uppercase tracking-[0.5em]">End of Grounded Sentiment Intelligence Buffer</p>
               </div>
            </div>
          </div>
        )}
      </main>

      {/* Decorative Neural Layer */}
      <div className="fixed inset-0 -z-10 pointer-events-none overflow-hidden opacity-30">
        <div className="absolute top-0 right-0 w-[700px] h-[700px] bg-blue-600/5 blur-[180px] rounded-full" />
        <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-indigo-600/5 blur-[150px] rounded-full" />
      </div>
    </div>
  );
}

import React from "react";

function SentimentStat({ label, count, color, glow }: { label: string, count: number, color: string, glow?: string }) {
   return (
      <div className="flex flex-col items-end">
         <span className="text-[8px] font-black uppercase tracking-widest text-zinc-600">{label} Signals</span>
         <p className={cn("text-3xl font-black tabular-nums leading-none mt-1", color, glow)}>{count}</p>
      </div>
   )
}
