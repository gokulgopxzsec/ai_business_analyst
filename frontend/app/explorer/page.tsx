"use client";

import React, { useState } from "react";
import useSWR from "swr";
import { PlatformNav } from "@/components/platform-nav";
import { cn } from "@/lib/utils";
import { 
  MapPin, 
  Target, 
  TrendingUp, 
  ShieldCheck, 
  DatabaseZap,
  Users,
  Compass,
  PieChart,
  LayoutGrid,
  Map as MapIcon,
  ExternalLink,
  ChevronRight,
  Info,
  Layers,
  Sparkles,
  BarChart4
} from "lucide-react";

const fetcher = (url: string) => fetch(url).then((res) => res.json());

export default function OpportunityExplorerPage() {
  const [location, setLocation] = useState("Kottayam");
  const [category, setCategory] = useState("pharmacy");
  const [radius, setRadius] = useState(5000);
  const [showDeepDive, setShowDeepDive] = useState(false);

  const { data: assessment, error, isValidating } = useSWR(
    location && category ? `http://localhost:8000/api/geospatial/site-assessment?location=${location}&category=${category}&radius=${radius}` : null,
    fetcher,
    { revalidateOnFocus: false }
  );

  const { data: deepDive, isValidating: isDeepLoading } = useSWR(
    showDeepDive ? `http://localhost:8000/api/insights/regional-brief?location=${location}&category=${category}` : null,
    fetcher
  );

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setShowDeepDive(false);
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-50 flex flex-col font-sans selection:bg-blue-500/20">
      <PlatformNav />

      <main className="flex-1 p-6 lg:p-10 space-y-12 max-w-[1700px] mx-auto w-full animate-fade-in pb-24">
        
        {/* Intelligence Header */}
        <header className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-10 border-b border-zinc-900 pb-12">
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20">
               <Compass className="w-3.5 h-3.5 text-blue-500 animate-spin-slow" />
               <span className="text-[9px] font-black uppercase tracking-[0.2em] text-blue-400">Demographic Intelligence Engine v1.0</span>
            </div>
            <h1 className="text-7xl font-black tracking-tighter text-white uppercase italic leading-none">
              Opportunity <span className="text-zinc-800 font-normal underline decoration-blue-500 decoration-8 underline-offset-[12px]">Explorer</span>
            </h1>
          </div>
          
          <form onSubmit={handleSearch} className="w-full lg:max-w-2xl flex flex-wrap gap-4">
             <div className="relative flex-1 min-w-[200px]">
                <input 
                  type="text" 
                  placeholder="LOCATION (CITY/AREA)..."
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full bg-zinc-900 border border-zinc-800 rounded-xl pl-10 pr-4 py-4 text-xs font-black text-white focus:outline-none focus:border-blue-600 transition-all uppercase tracking-widest shadow-inner"
                />
                <MapPin className="w-4 h-4 text-zinc-700 absolute left-4 top-1/2 -translate-y-1/2" />
             </div>
             
             <div className="relative flex-1 min-w-[200px]">
                <select 
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full bg-zinc-900 border border-zinc-800 rounded-xl pl-10 pr-4 py-4 text-xs font-black text-white focus:outline-none focus:border-blue-600 appearance-none uppercase tracking-widest cursor-pointer"
                >
                   <option value="pharmacy">PHARMACY</option>
                   <option value="grocery">GROCERY/SUPERMARKET</option>
                   <option value="restaurant">RESTAURANT</option>
                   <option value="bank">BANK/ATM</option>
                   <option value="clinic">MEDICAL CLINIC</option>
                </select>
                <Target className="w-4 h-4 text-zinc-700 absolute left-4 top-1/2 -translate-y-1/2" />
             </div>

             <button type="submit" className="px-10 py-4 rounded-xl bg-white text-black text-[10px] font-black uppercase tracking-[0.2em] hover:bg-zinc-200 transition-all shadow-2xl active:scale-95">
               {isValidating ? "MAPPING..." : "ANALYZE SITE"}
             </button>
             
             <button 
                type="button"
                onClick={async () => {
                   const res = await fetch(`http://localhost:8000/api/geospatial/sync-live-data?location=${location}&category=${category}`);
                   const data = await res.json();
                   if (data.status === 'MOCK_SUCCESS') alert('🧪 [MOCK] Scrape Triggered. Ingestion worker will sync results.');
                   else alert('🚀 Live Scrape Started. Terminal will update via webhook.');
                }}
                className="px-6 py-4 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-400 text-[10px] font-black uppercase tracking-[0.2em] hover:text-emerald-400 hover:border-emerald-500/50 transition-all"
             >
                <DatabaseZap className="w-4 h-4" />
             </button>
          </form>
        </header>

        {assessment && (
          <div className="space-y-12 animate-slide-up">
            
            {/* Action Bar */}
            <div className="flex justify-end">
               <button 
                  onClick={() => setShowDeepDive(true)}
                  className="flex items-center gap-2 px-6 py-3 rounded-lg bg-blue-600 text-white text-[10px] font-black uppercase tracking-[0.2em] hover:bg-blue-500 transition-all shadow-[0_0_20px_rgba(37,99,235,0.4)]"
               >
                  <Sparkles className="w-4 h-4" /> 
                  {isDeepLoading ? "SYNTHESIZING..." : "GENERATE SOVEREIGN DEEP-DIVE"}
               </button>
            </div>

            {/* Top Layer: The Score & Recommendation */}
            <div className="grid grid-cols-12 gap-8">
               <div className="col-span-12 lg:col-span-4 bento-card p-12 bg-blue-600/5 border-blue-500/20 flex flex-col justify-center items-center text-center relative overflow-hidden group">
                  <span className="text-[10px] font-black text-zinc-600 uppercase tracking-[0.5em] mb-4">Site Attractiveness Score</span>
                  <div className="relative">
                     <p className={cn(
                        "text-9xl font-black italic tracking-tighter tabular-nums leading-none",
                        assessment.scoring.score > 75 ? "text-emerald-500" : (assessment.scoring.score > 50 ? "text-blue-500" : "text-amber-500")
                     )}>
                        {assessment.scoring.score}
                     </p>
                     <span className="absolute -top-4 -right-8 text-2xl font-black text-zinc-800">/100</span>
                  </div>
                  <div className="mt-8 px-6 py-2 rounded-full border border-blue-500/20 bg-blue-500/10 text-blue-400 text-[11px] font-black uppercase tracking-[0.3em]">
                     STRATEGIC_GRADE: {assessment.scoring.grade}
                  </div>
                  <div className="absolute bottom-0 left-0 h-1 bg-zinc-900 w-full"><div style={{ width: `${assessment.scoring.score}%` }} className="h-full bg-blue-500" /></div>
               </div>

               <div className="col-span-12 lg:col-span-8 bento-card p-12 space-y-10 flex flex-col justify-center">
                  <div className="flex justify-between items-start">
                     <div className="space-y-4">
                        <h3 className="text-[10px] font-black text-blue-500 uppercase tracking-[0.4em] border-l-2 border-blue-500 pl-4">Executive Catchment Summary</h3>
                        <p className="text-3xl text-zinc-100 font-medium leading-tight italic font-serif leading-relaxed">
                           "{assessment.analysis.executive_summary}"
                        </p>
                     </div>
                     <div className="hidden xl:flex flex-col items-end gap-2 opacity-40 hover:opacity-100 transition-opacity">
                        <span className="text-[8px] font-black text-zinc-600 uppercase tracking-widest">Algorithmic Foundation</span>
                        <div className="bg-zinc-900/50 border border-zinc-800 p-3 rounded-lg font-mono text-[9px] text-zinc-400 italic">
                           SiteScore = (W<sub>income</sub> × Density) - (W<sub>comp</sub> × CompetitionCount)
                        </div>
                     </div>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-6 border-t border-zinc-900">
                     {assessment.analysis.pockets_of_opportunity.map((pocket: string, i: number) => (
                        <div key={i} className="flex gap-4 items-start group">
                           <div className="w-6 h-6 rounded-full bg-emerald-500/10 flex items-center justify-center shrink-0 border border-emerald-500/20 group-hover:scale-110 transition-transform">
                              <TrendingUp className="w-3 h-3 text-emerald-500" />
                           </div>
                           <p className="text-[11px] text-zinc-400 font-bold uppercase leading-relaxed tracking-wider">{pocket}</p>
                        </div>
                     ))}
                  </div>
               </div>
            </div>

            {/* Deep Dive Section (Conditional) */}
            {showDeepDive && deepDive && (
              <div className="bento-card p-12 bg-blue-500/[0.02] border-blue-500/10 animate-in zoom-in-95 duration-500">
                 <div className="flex items-center gap-3 mb-10 pb-6 border-b border-zinc-900">
                    <Layers className="w-6 h-6 text-blue-500" />
                    <h3 className="text-xl font-black uppercase italic tracking-tighter text-white">Sovereign Opportunity Deep-Dive: {deepDive.district}</h3>
                 </div>
                 
                 <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
                    <div className="space-y-6">
                       <div className="flex items-center gap-2">
                          <BarChart4 className="w-4 h-4 text-emerald-500" />
                          <h4 className="text-[10px] font-black uppercase tracking-widest text-zinc-500">Macro Outlook</h4>
                       </div>
                       <p className="text-sm text-zinc-300 leading-relaxed italic">"{deepDive.brief.macro_outlook}"</p>
                       <div className="p-4 rounded bg-zinc-900/50 border border-zinc-800">
                          <p className="text-[8px] font-black text-zinc-600 uppercase tracking-widest mb-2">Local Talent Pool</p>
                          <p className="text-lg font-black text-white">{deepDive.macro.total?.toLocaleString()} seekers</p>
                       </div>
                    </div>

                    <div className="space-y-6">
                       <div className="flex items-center gap-2">
                          <DatabaseZap className="w-4 h-4 text-blue-500" />
                          <h4 className="text-[10px] font-black uppercase tracking-widest text-zinc-500">Geospatial Verdict</h4>
                       </div>
                       <p className="text-sm text-zinc-300 leading-relaxed italic">"{deepDive.brief.geospatial_verdict}"</p>
                       <div className="p-4 rounded bg-zinc-900/50 border border-zinc-800">
                          <p className="text-[8px] font-black text-zinc-600 uppercase tracking-widest mb-2">Opportunity Index</p>
                          <p className="text-lg font-black text-blue-500">{deepDive.brief.opportunity_index}/100</p>
                       </div>
                    </div>

                    <div className="space-y-6">
                       <div className="flex items-center gap-2">
                          <Users className="w-4 h-4 text-amber-500" />
                          <h4 className="text-[10px] font-black uppercase tracking-widest text-zinc-500">Sentiment Alignment</h4>
                       </div>
                       <p className="text-sm text-zinc-300 leading-relaxed italic">"{deepDive.brief.sentiment_alignment}"</p>
                       <div className="p-4 rounded bg-emerald-500/10 border border-emerald-500/20">
                          <p className="text-[8px] font-black text-emerald-500 uppercase tracking-widest mb-1">Recommendation</p>
                          <p className="text-xs font-black text-white uppercase tracking-tighter">{deepDive.brief.sovereign_recommendation}</p>
                       </div>
                    </div>
                 </div>
              </div>
            )}

            {/* Middle Layer: Competition & Metrics */}
            <div className="grid grid-cols-12 gap-8">
               <div className="col-span-12 lg:col-span-9 bento-card p-0 overflow-hidden">
                  <div className="p-6 border-b border-zinc-900 bg-zinc-900/20 flex justify-between items-center">
                     <div className="flex items-center gap-3">
                        <Users className="w-4 h-4 text-zinc-500" />
                        <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500 italic">Competitive Landscape Ledger</h3>
                     </div>
                     <span className="text-[9px] font-black text-zinc-600 uppercase tracking-widest">{assessment.competition.count} ACTIVE POIs DETECTED</span>
                  </div>
                  <div className="overflow-x-auto">
                     <table className="w-full text-left text-[11px]">
                        <thead className="bg-black text-zinc-600 uppercase font-black tracking-tighter tabular-nums border-b border-zinc-900">
                           <tr>
                              <th className="px-8 py-5">POI_NAME</th>
                              <th className="px-8 py-5">COORDINATES</th>
                              <th className="px-8 py-5">ENTITY_TYPE</th>
                              <th className="px-8 py-5 text-right">MAPPING_STATUS</th>
                           </tr>
                        </thead>
                        <tbody className="divide-y divide-zinc-900/50">
                           {assessment.competition.sample_pois.map((poi: any, i: number) => (
                              <tr key={i} className="hover:bg-blue-500/[0.03] transition-colors border-l-2 border-transparent hover:border-blue-500">
                                 <td className="px-8 py-6 font-black text-white uppercase tracking-tight">{poi.name}</td>
                                 <td className="px-8 py-6 font-mono text-zinc-500 tabular-nums">{poi.lat.toFixed(4)}, {poi.lon.toFixed(4)}</td>
                                 <td className="px-8 py-6 uppercase font-bold text-zinc-600">{poi.type}</td>
                                 <td className="px-8 py-6 text-right">
                                    <span className="px-2 py-0.5 rounded bg-zinc-900 border border-zinc-800 text-[8px] font-black text-zinc-500">VERIFIED_POI</span>
                                 </td>
                              </tr>
                           ))}
                        </tbody>
                     </table>
                  </div>
               </div>

               <div className="col-span-12 lg:col-span-3 space-y-6">
                  <MetricSquare label="Income Baseline" value={assessment.scoring.metrics.income_score} sub="ESTIMATED_MUNICIPAL_GSDP" color="text-emerald-500" />
                  <MetricSquare label="Density Score" value={assessment.scoring.metrics.density_score} sub="POPULATION_PER_SQKM" color="text-blue-500" />
                  <MetricSquare label="Competition Penalty" value={`-${assessment.scoring.metrics.competition_penalty}`} sub="SATURATION_DEDUCTION" color="text-rose-500" />
               </div>
            </div>
          </div>
        )}

        {/* Global Demographic Baseline */}
        <section className="pt-20 border-t border-zinc-900 grid grid-cols-1 md:grid-cols-3 gap-12 opacity-40">
           <div className="space-y-4">
              <div className="flex items-center gap-3">
                 <DatabaseZap className="w-4 h-4 text-blue-500" />
                 <h4 className="text-[10px] font-black uppercase tracking-widest text-zinc-300">OpenStreetMap Sync</h4>
              </div>
              <p className="text-[10px] leading-relaxed text-zinc-600 font-medium">Real-time POI extraction via Overpass API with sub-second resolution of commercial entities.</p>
           </div>
           <div className="space-y-4">
              <div className="flex items-center gap-3">
                 <Info className="w-4 h-4 text-amber-500" />
                 <h4 className="text-[10px] font-black uppercase tracking-widest text-zinc-300">Demographic Estimation</h4>
              </div>
              <p className="text-[10px] leading-relaxed text-zinc-600 font-medium">Local income and density indicators extrapolated from municipal administrative polygons and MSME registration density.</p>
           </div>
           <div className="space-y-4">
              <div className="flex items-center gap-3">
                 <PieChart className="w-4 h-4 text-emerald-500" />
                 <h4 className="text-[10px] font-black uppercase tracking-widest text-zinc-300">Scoring Algorithm</h4>
              </div>
              <p className="text-[10px] leading-relaxed text-zinc-600 font-medium">Proprietary SiteScore fusion weighting income distribution (40%), population density (40%), and competitor saturation (20%).</p>
           </div>
        </section>
      </main>
    </div>
  );
}

function MetricSquare({ label, value, sub, color }: any) {
   return (
      <div className="bento-card p-8 space-y-4 bg-zinc-900/10">
         <span className="text-[9px] font-black text-zinc-600 uppercase tracking-widest">{label}</span>
         <div className="flex items-end gap-2">
            <p className={cn("text-4xl font-black tabular-nums leading-none", color)}>{value}</p>
            <span className="text-[10px] text-zinc-800 font-bold mb-1">UNIT</span>
         </div>
         <p className="text-[8px] font-black text-zinc-700 uppercase tracking-tighter">{sub}</p>
      </div>
   );
}
