"use client";

import React, { useState } from "react";
import useSWR from "swr";
import { PlatformNav } from "@/components/platform-nav";
import { cn } from "@/lib/utils";
import { 
  Zap, 
  BarChart3, 
  TrendingUp, 
  Target, 
  Layers, 
  Network, 
  BrainCircuit, 
  DatabaseZap,
  Activity,
  ArrowUpRight,
  ShieldCheck,
  Search,
  ChevronRight,
  Info,
  Users
} from "lucide-react";
import { 
  ResponsiveContainer, 
  ScatterChart, 
  Scatter, 
  XAxis, 
  YAxis, 
  ZAxis, 
  Tooltip, 
  Cell,
  LineChart,
  Line,
  CartesianGrid
} from "recharts";

const fetcher = (url: string) => fetch(url).then((res) => res.json());

export default function StrategySimulatorPage() {
  const [location, setLocation] = useState("Kochi");
  const [industry, setIndustry] = useState("Software");

  const { data: correlation } = useSWR("http://localhost:8000/api/strategy/growth-correlation", fetcher);
  const { data: clusters } = useSWR("http://localhost:8000/api/strategy/director-clusters", fetcher);
  const { data: simulation, isValidating } = useSWR(
    location && industry ? `http://localhost:8000/api/strategy/simulator?location=${location}&industry=${industry}` : null,
    fetcher
  );

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-50 flex flex-col font-sans selection:bg-blue-500/20">
      <PlatformNav />

      <main className="flex-1 p-6 lg:p-10 space-y-12 max-w-[1700px] mx-auto w-full animate-fade-in pb-24">
        
        {/* Intelligence Header */}
        <header className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-10 border-b border-zinc-900 pb-12">
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20">
               <Zap className="w-3.5 h-3.5 text-blue-400 animate-pulse" />
               <span className="text-[9px] font-black uppercase tracking-[0.2em] text-blue-400">Automated Strategic Decision Engine v1.1</span>
            </div>
            <h1 className="text-7xl font-black tracking-tighter text-white uppercase italic leading-none">
              Strategy <span className="text-zinc-800 font-normal underline decoration-blue-500 decoration-8 underline-offset-[12px]">Simulator</span>
            </h1>
          </div>
          
          <div className="flex gap-4 w-full lg:max-w-xl">
             <input 
               type="text" placeholder="LOCATION..." 
               value={location} onChange={(e) => setLocation(e.target.value)}
               className="flex-1 bg-zinc-900 border border-zinc-800 rounded-xl px-5 py-4 text-xs font-black text-white focus:border-blue-600 uppercase tracking-widest outline-none shadow-inner"
             />
             <input 
               type="text" placeholder="INDUSTRY..." 
               value={industry} onChange={(e) => setIndustry(e.target.value)}
               className="flex-1 bg-zinc-900 border border-zinc-800 rounded-xl px-5 py-4 text-xs font-black text-white focus:border-blue-600 uppercase tracking-widest outline-none shadow-inner"
             />
             <button className="px-8 py-4 bg-white text-black text-[10px] font-black uppercase tracking-widest rounded-xl hover:bg-zinc-200 transition-all shadow-2xl">
                {isValidating ? "SIMULATING..." : "RUN_MODELS"}
             </button>
          </div>
        </header>

        {/* Level 1: ML Correlation & Lead Ranking */}
        <div className="grid grid-cols-12 gap-8">
           
           {/* Opportunity Ranker */}
           <div className="col-span-12 lg:col-span-5 bento-card p-12 bg-blue-600/5 border-blue-500/20 flex flex-col justify-center items-center text-center relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-100 transition-opacity">
                 <Target className="w-12 h-12 text-blue-500" />
              </div>
              <span className="text-[10px] font-black text-zinc-600 uppercase tracking-[0.5em] mb-4">Strategic Opportunity Rank</span>
              <div className="relative">
                 <p className="text-9xl font-black italic tracking-tighter text-white tabular-nums leading-none">
                    {simulation?.opportunity_rank || "00"}
                 </p>
                 <span className="absolute -top-4 -right-8 text-2xl font-black text-zinc-800">/100</span>
              </div>
              <div className="mt-8 px-8 py-2 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-[11px] font-black uppercase tracking-[0.3em]">
                 RECOMMENDATION: {simulation?.decision_support || "INITIALIZING"}
              </div>
              <div className="absolute bottom-0 left-0 h-1 bg-zinc-900 w-full">
                 <div style={{ width: `${simulation?.opportunity_rank}%` }} className="h-full bg-blue-500 transition-all duration-1000" />
              </div>
           </div>

           {/* Linear Regression: GSDP vs Incorp */}
           <div className="col-span-12 lg:col-span-7 bento-card p-0 overflow-hidden">
              <div className="p-8 border-b border-zinc-900 bg-zinc-900/20 flex justify-between items-center">
                 <div className="flex items-center gap-3">
                    <BarChart3 className="w-5 h-5 text-emerald-500" />
                    <h3 className="text-[11px] font-black uppercase tracking-[0.4em] text-zinc-500 italic">ML: Regional Growth Correlation</h3>
                 </div>
                 <div className="flex gap-6">
                    <div className="text-right">
                       <p className="text-[8px] font-black text-zinc-700 uppercase">R-Squared</p>
                       <p className="text-sm font-black text-emerald-500 tabular-nums">{correlation?.r_squared || "0.00"}</p>
                    </div>
                    <div className="text-right">
                       <p className="text-[8px] font-black text-zinc-700 uppercase">Correlation</p>
                       <p className="text-sm font-black text-white tabular-nums">{correlation?.correlation_coefficient || "0.00"}</p>
                    </div>
                 </div>
              </div>
              <div className="h-[300px] p-8">
                 <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={correlation?.historical_trend || []}>
                       <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#18181b" />
                       <XAxis dataKey="year" axisLine={false} tickLine={false} tick={{fill: '#52525b', fontSize: 10, fontWeight: 900}} />
                       <YAxis axisLine={false} tickLine={false} tick={{fill: '#52525b', fontSize: 10, fontWeight: 900}} mirror />
                       <Tooltip 
                          contentStyle={{backgroundColor: '#09090b', border: '1px solid #27272a', borderRadius: '12px', fontSize: '10px'}}
                          itemStyle={{fontWeight: 900}}
                       />
                       <Line type="monotone" dataKey="gsdp" stroke="#3b82f6" strokeWidth={3} dot={{fill: '#3b82f6', r: 4}} name="Tertiary GSDP" />
                       <Line type="monotone" dataKey="incorporation_count" stroke="#10b981" strokeWidth={3} dot={{fill: '#10b981', r: 4}} name="New Ventures" />
                    </LineChart>
                 </ResponsiveContainer>
              </div>
           </div>
        </div>

        {/* Level 2: Network Topology & K-Means Clusters */}
        <div className="grid grid-cols-12 gap-8">
           
           {/* Director Topology Clusters */}
           <div className="col-span-12 lg:col-span-8 bento-card p-0 overflow-hidden bg-zinc-900/5">
              <div className="p-8 border-b border-zinc-900 bg-zinc-900/20 flex justify-between items-center">
                 <div className="flex items-center gap-3">
                    <Network className="w-5 h-5 text-purple-500" />
                    <h3 className="text-[11px] font-black uppercase tracking-[0.4em] text-zinc-500 italic">Topology: Director Influence Clusters</h3>
                 </div>
                 <span className="text-[9px] font-black text-zinc-700 uppercase tracking-widest italic font-mono">Unsupervised K-Means Learning Active</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 divide-x divide-zinc-900">
                 {clusters?.map((cluster: any, i: number) => (
                    <div key={i} className="p-10 space-y-6 group hover:bg-white/[0.02] transition-all">
                       <div className="flex justify-between items-start">
                          <div className={cn(
                             "w-12 h-12 rounded-2xl flex items-center justify-center border transition-all",
                             cluster.type === "HIGH_INFLUENCE" ? "bg-purple-500/10 border-purple-500/30 shadow-[0_0_20px_rgba(168,85,247,0.2)]" : "bg-zinc-900 border-zinc-800"
                          )}>
                             <Users className={cn("w-6 h-6", cluster.type === "HIGH_INFLUENCE" ? "text-purple-400" : "text-zinc-600")} />
                          </div>
                          <span className="text-[8px] font-black text-zinc-800 tabular-nums">NODE_GROUP_{cluster.cluster_id}</span>
                       </div>
                       <div>
                          <p className="text-sm font-black text-white uppercase tracking-widest">{cluster.type.replace('_', ' ')}</p>
                          <p className="text-[9px] font-bold text-zinc-600 uppercase tracking-widest mt-1">{cluster.director_count} NETWORK MEMBERS</p>
                       </div>
                       <div className="pt-6 border-t border-zinc-900 flex justify-between items-end">
                          <div className="space-y-1">
                             <p className="text-[8px] font-black text-zinc-700 uppercase">Avg Board Seats</p>
                             <p className="text-lg font-black text-white tabular-nums">{cluster.avg_seats}</p>
                          </div>
                          <ChevronRight className="w-4 h-4 text-zinc-800 group-hover:text-purple-500 transition-colors" />
                       </div>
                    </div>
                 ))}
              </div>
           </div>

           {/* Predictive Gap Logic */}
           <div className="col-span-12 lg:col-span-4 bento-card p-10 flex flex-col justify-between bg-zinc-900/20">
              <div className="space-y-6">
                 <div className="flex items-center gap-3">
                    <Layers className="w-5 h-5 text-blue-500" />
                    <h3 className="text-[11px] font-black uppercase tracking-[0.3em] text-white italic">Opportunity Gap Analysis</h3>
                 </div>
                 <p className="text-[11px] text-zinc-500 font-medium leading-relaxed italic border-l border-zinc-800 pl-4">
                    Cross-referencing {simulation?.location} site-density with predicted {simulation?.industry} growth velocity.
                 </p>
              </div>
              
              <div className="space-y-4 pt-10 border-t border-zinc-900">
                 <div className="flex justify-between items-center text-[9px] font-black uppercase text-zinc-700">
                    <span>Geospatial Fidelity</span>
                    <span className="text-white">{simulation?.site_fidelity.score}%</span>
                 </div>
                 <div className="flex justify-between items-center text-[9px] font-black uppercase text-zinc-700">
                    <span>Macro-Drift Synergy</span>
                    <span className="text-white">{(simulation?.macro_linkage.correlation_coefficient * 100).toFixed(1)}%</span>
                 </div>
                 <div className="h-px bg-zinc-900 w-full my-2" />
                 <button className="w-full py-4 rounded-xl bg-blue-600 text-white text-[10px] font-black uppercase tracking-[0.2em] shadow-2xl hover:bg-blue-500 transition-all flex items-center justify-center gap-2">
                    <DatabaseZap className="w-3 h-3" /> EXPORT_STRATEGY_BRIEF
                 </button>
              </div>
           </div>
        </div>

        {/* Synthesis Terminal */}
        <section className="bento-card p-12 bg-zinc-900/10 border-zinc-900 relative overflow-hidden">
           <div className="flex items-center gap-4 mb-8">
              <div className="w-10 h-10 rounded-xl bg-zinc-950 border border-zinc-900 flex items-center justify-center shadow-inner">
                 <BrainCircuit className="w-5 h-5 text-blue-400" />
              </div>
              <h3 className="text-xl font-black text-white uppercase italic tracking-tighter underline decoration-blue-500 decoration-4">Sovereign Strategic Synthesis</h3>
           </div>
           
           <p className="text-4xl text-zinc-200 font-medium italic font-serif leading-tight max-w-6xl">
              "The {industry} sector in {location} shows a <strong>{simulation?.opportunity_rank}%</strong> synergy alignment. Linear regression models indicate that regional GSDP growth is strongly correlated (r={correlation?.correlation_coefficient}) with new venture density. K-Means clustering has identified a <strong>High-Influence</strong> cluster of directors moving into this zone. Decision: <strong>{simulation?.decision_support}</strong>."
           </p>
        </section>

      </main>
    </div>
  );
}
