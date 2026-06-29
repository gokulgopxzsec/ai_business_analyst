"use client";

import React, { useState, useEffect, useCallback } from "react";
import { 
  Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis, CartesianGrid, 
  PieChart, Pie, Cell, AreaChart, Area, Legend
} from "recharts";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { PlatformNav } from "@/components/platform-nav";

interface MSMEData {
  source: string;
  total_available: number;
  available_districts: string[];
  kpis: {
    total_fetched: number;
    dominant_sector: string;
    top_district: string;
    ai_recency_brief: string;
  };
  distribution: { name: string; count: number }[];
  timeline: { date: string; count: number }[];
  sector_mix: { name: string; value: number }[];
  activity_feed: {
    name: string;
    main_activity: string;
    sector: string;
    state: string;
    district: string;
    pincode: string;
    reg_date_str: string;
    address: string;
    nic_code: string;
    uam: string;
    lg_st_code?: string;
    lg_dt_code?: string;
  }[];
}

interface EconData {
  tertiary_trend: { year: string; gsdp: number }[];
  work_seekers: { district: string; general: number; professional: number; total: number }[];
}

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4', '#ec4899', '#f97316'];

const INDIAN_STATES = [
  "ANDHRA PRADESH", "ARUNACHAL PRADESH", "ASSAM", "BIHAR", "CHHATTISGARH", "GOA", 
  "GUJARAT", "HARYANA", "HIMACHAL PRADESH", "JHARKHAND", "KARNATAKA", "KERALA", 
  "MADHYA PRADESH", "MAHARASHTRA", "MANIPUR", "MEGHALAYA", "MIZORAM", "NAGALAND", 
  "ODISHA", "PUNJAB", "RAJASTHAN", "SIKKIM", "TAMIL NADU", "TELANGANA", "TRIPURA", 
  "UTTAR PRADESH", "UTTARAKHAND", "WEST BENGAL", "DELHI", "CHANDIGARH", "LADAKH", "JAMMU AND KASHMIR"
];

export default function MSMETrackerPage() {
  const [data, setData] = useState<MSMEData | null>(null);
  const [econData, setEconData] = useState<EconData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const [selectedState, setSelectedState] = useState("KERALA");
  const [selectedDistrict, setSelectedDistrict] = useState("");
  const [offset, setOffset] = useState(0);
  const [searchTerm, setSearchBar] = useState("");
  const [selectedEnterprise, setSelectedEnterprise] = useState<number | null>(null);

  const fetchStats = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const msmeUrl = new URL("http://localhost:8000/api/gov/msme-latest");
      if (selectedState) msmeUrl.searchParams.append("state", selectedState);
      if (selectedDistrict) msmeUrl.searchParams.append("district", selectedDistrict);
      msmeUrl.searchParams.append("offset", offset.toString());

      const econUrl = new URL("http://localhost:8000/api/economics/kerala");
      if (selectedDistrict) econUrl.searchParams.append("district", selectedDistrict);

      const [msmeRes, econRes] = await Promise.all([
        fetch(msmeUrl.toString()),
        fetch(econUrl.toString())
      ]);

      if (!msmeRes.ok) {
         const errData = await msmeRes.json();
         throw new Error(errData.detail || "MSME API Failure");
      }
      
      const msmeJson = await msmeRes.json();
      setData(msmeJson);

      if (econRes.ok) {
        const econJson = await econRes.json();
        setEconData(econJson);
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [selectedState, selectedDistrict, offset]);

  useEffect(() => {
    fetchStats();
  }, [selectedState, selectedDistrict, offset]);

  const filteredFeed = data?.activity_feed.filter(item => 
    (item.name?.toLowerCase() || "").includes(searchTerm.toLowerCase()) ||
    (item.main_activity?.toLowerCase() || "").includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-50 flex flex-col font-sans selection:bg-blue-500/20">
      <PlatformNav />

      <main className="flex-1 overflow-y-auto p-6 lg:p-10 space-y-10">
        {/* Advanced Filters */}
        <header className="flex flex-col lg:flex-row lg:items-center justify-between gap-8 border-b border-zinc-900 pb-10">
           <div className="space-y-2">
              <h1 className="text-5xl font-black tracking-tighter text-white uppercase italic leading-none">
                {selectedState || "All India"} <span className="text-zinc-700 font-normal">Neural Engine</span>
              </h1>
              <p className="text-zinc-500 text-[10px] font-black uppercase tracking-[0.3em] opacity-60">Strict Live Government API Integration • 2024-2026 Analysis</p>
           </div>
           
           <div className="flex flex-wrap items-center gap-3">
              <div className="bento-card px-4 py-2 bg-zinc-900/40 flex flex-col justify-center min-w-[220px]">
                 <span className="text-[8px] font-black text-zinc-600 uppercase tracking-widest mb-1">State Jurisdiction</span>
                 <select 
                   value={selectedState} 
                   onChange={(e) => { setSelectedState(e.target.value); setSelectedDistrict(""); setOffset(0); }} 
                   className="bg-transparent border-none text-xs font-black text-zinc-100 focus:outline-none appearance-none cursor-pointer uppercase"
                 >
                   {INDIAN_STATES.map(s => <option key={s} value={s} className="bg-zinc-900 text-white">{s}</option>)}
                 </select>
              </div>
              
              <div className="bento-card px-4 py-2 bg-zinc-900/40 flex flex-col justify-center min-w-[220px]">
                 <span className="text-[8px] font-black text-zinc-600 uppercase tracking-widest mb-1">District Drill-Down</span>
                 <select 
                   value={selectedDistrict} 
                   onChange={(e) => { setSelectedDistrict(e.target.value); setOffset(0); }} 
                   disabled={!selectedState}
                   className="bg-transparent border-none text-xs font-black text-zinc-100 focus:outline-none appearance-none cursor-pointer disabled:opacity-30 uppercase"
                 >
                   <option value="" className="bg-zinc-900 text-white">ALL DISTRICTS</option>
                   {data?.available_districts?.sort().map(d => <option key={d} value={d} className="bg-zinc-900 text-white">{d}</option>)}
                 </select>
              </div>
           </div>
        </header>

        {error ? (
          <div className="bento-card p-12 bg-rose-500/5 border-rose-500/20 flex flex-col items-center justify-center text-center space-y-6">
             <div className="w-16 h-16 rounded-full bg-rose-500/20 flex items-center justify-center text-rose-500 text-3xl font-bold italic shadow-[0_0_30px_rgba(244,63,94,0.2)]">!</div>
             <div className="space-y-2">
                <h2 className="text-2xl font-black text-white uppercase tracking-tighter">Live Sync Offline</h2>
                <p className="text-zinc-400 text-sm max-w-md mx-auto leading-relaxed font-medium">{error}</p>
             </div>
             <button onClick={() => window.location.reload()} className="px-8 py-3 rounded-md bg-white text-black text-[10px] font-black uppercase tracking-widest hover:bg-zinc-200 transition-all shadow-2xl">Retry Secure Connection</button>
          </div>
        ) : loading && !data ? (
           <div className="h-96 flex flex-col items-center justify-center gap-6">
              <div className="w-12 h-12 border-4 border-zinc-900 border-t-blue-500 rounded-full animate-spin" />
              <span className="text-[10px] font-black text-zinc-700 uppercase tracking-[0.5em] animate-pulse">Establishing Live Neural Bridge</span>
           </div>
        ) : data && (
          <div className="space-y-10 animate-fade-in pb-24">
            {/* KPI Layer */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
               <KPICard title="Sync Batch" value={data.kpis.total_fetched.toLocaleString()} sub="Records Processed" />
               <KPICard title="Dominant Vertical" value={data.kpis.dominant_sector} sub="Market Concentration" isAccent />
               <KPICard title="Market Epicenter" value={data.kpis.top_district} sub="Hotspot District" />
               <KPICard title="Analysis Brief" value={data.kpis.ai_recency_brief} sub="Latest AI Insight" isText />
            </div>

            <div className="grid grid-cols-12 gap-6">
               {/* Regional Map */}
               <div className="col-span-12 lg:col-span-7 bento-card p-8 bg-zinc-900/10">
                  <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-zinc-500 mb-10 border-l-2 border-blue-500 pl-4">Regional Registration Mix</h3>
                  <div className="h-[350px]">
                     <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={data.distribution} layout="vertical">
                           <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
                           <XAxis type="number" hide />
                           <YAxis dataKey="name" type="category" stroke="#71717a" fontSize={10} width={130} tickLine={false} axisLine={false} />
                           <Tooltip 
                              cursor={{ fill: 'white', opacity: 0.02 }} 
                              contentStyle={{ backgroundColor: '#09090b', border: '1px solid #27272a', borderRadius: '8px', fontSize: '10px' }} 
                              itemStyle={{ color: '#fff', fontWeight: 'bold' }}
                           />
                           <Bar dataKey="count" fill="#3b82f6" radius={[0, 2, 2, 0]} barSize={24} />
                        </BarChart>
                     </ResponsiveContainer>
                  </div>
               </div>

               {/* Sector Donut */}
               <div className="col-span-12 lg:col-span-5 bento-card p-8">
                  <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-zinc-500 mb-10 underline decoration-blue-500 decoration-2 underline-offset-8">Industrial DNA breakdown</h3>
                  <div className="h-[250px]">
                     <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                           <Pie
                              data={data.sector_mix}
                              innerRadius={70}
                              outerRadius={95}
                              paddingAngle={8}
                              dataKey="value"
                              stroke="none"
                           >
                              {data.sector_mix.map((entry, index) => (
                                 <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} className="hover:opacity-80 transition-opacity cursor-pointer outline-none" />
                              ))}
                           </Pie>
                           <Tooltip 
                              contentStyle={{ backgroundColor: '#09090b', border: '1px solid #27272a', borderRadius: '8px', fontSize: '10px', color: '#fff' }}
                              itemStyle={{ color: '#fff', fontWeight: 'bold' }}
                              labelStyle={{ color: '#52525b', fontWeight: 'bold' }}
                           />
                           <Legend verticalAlign="bottom" height={36} wrapperStyle={{ fontSize: '9px', fontWeight: 'bold', textTransform: 'uppercase', paddingTop: '20px' }} />
                        </PieChart>
                     </ResponsiveContainer>
                  </div>
               </div>

               {/* Registration Momentum */}
               <div className="col-span-12 bento-card p-8">
                  <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500 mb-10">Neural Momentum Flux (2024-2026 Trend)</h3>
                  <div className="h-[300px]">
                     <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={data.timeline}>
                           <defs>
                              <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                                 <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.2}/>
                                 <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                              </linearGradient>
                           </defs>
                           <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
                           <XAxis dataKey="date" stroke="#52525b" fontSize={9} tickLine={false} axisLine={false} tickMargin={12} />
                           <YAxis stroke="#52525b" fontSize={9} tickLine={false} axisLine={false} />
                           <Tooltip contentStyle={{ backgroundColor: '#09090b', border: '1px solid #27272a' }} />
                           <Area type="monotone" dataKey="count" stroke="#3b82f6" strokeWidth={3} fillOpacity={1} fill="url(#colorCount)" />
                        </AreaChart>
                     </ResponsiveContainer>
                  </div>
               </div>

               {/* Kerala Economics Integration */}
               {econData && (
                 <>
                   <div className="col-span-12 lg:col-span-6 bento-card p-8 bg-emerald-500/5">
                      <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-emerald-500 mb-10 border-l-2 border-emerald-500 pl-4">Consumer Spend Trajectory (Tertiary GSDP)</h3>
                      <div className="h-[300px]">
                         <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={econData.tertiary_trend}>
                               <defs>
                                  <linearGradient id="colorGsdp" x1="0" y1="0" x2="0" y2="1">
                                     <stop offset="5%" stopColor="#10b981" stopOpacity={0.2}/>
                                     <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                                  </linearGradient>
                               </defs>
                               <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
                               <XAxis dataKey="year" stroke="#52525b" fontSize={9} tickLine={false} axisLine={false} />
                               <YAxis stroke="#52525b" fontSize={9} tickLine={false} axisLine={false} tickFormatter={(v) => `${v}%`} />
                               <Tooltip contentStyle={{ backgroundColor: '#09090b', border: '1px solid #27272a', fontSize: '10px', color: '#fff' }} />
                               <Area type="monotone" dataKey="gsdp" stroke="#10b981" strokeWidth={3} fillOpacity={1} fill="url(#colorGsdp)" name="Tertiary Share %" />
                            </AreaChart>
                         </ResponsiveContainer>
                      </div>
                   </div>

                   <div className="col-span-12 lg:col-span-6 bento-card p-8 bg-blue-500/5">
                      <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-blue-500 mb-10 border-l-2 border-blue-500 pl-4">Regional Talent Matrix (Work Seekers)</h3>
                      <div className="h-[300px]">
                         <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={econData.work_seekers}>
                               <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
                               <XAxis dataKey="district" stroke="#52525b" fontSize={9} tickLine={false} axisLine={false} />
                               <YAxis stroke="#52525b" fontSize={9} tickLine={false} axisLine={false} />
                               <Tooltip cursor={{ fill: 'white', opacity: 0.02 }} contentStyle={{ backgroundColor: '#09090b', border: '1px solid #27272a', fontSize: '10px', color: '#fff' }} />
                               <Legend verticalAlign="top" align="right" wrapperStyle={{ fontSize: '9px', fontWeight: 'bold', textTransform: 'uppercase' }} />
                               <Bar dataKey="general" stackId="a" fill="#3b82f6" name="General" />
                               <Bar dataKey="professional" stackId="a" fill="#10b981" name="Professional" />
                            </BarChart>
                         </ResponsiveContainer>
                      </div>
                   </div>
                 </>
               )}

               {/* Enterprise Neural Registry */}
               <div className="col-span-12 bento-card overflow-hidden shadow-2xl">
                  <div className="p-6 border-b border-zinc-900 bg-zinc-900/20 flex justify-between items-center">
                     <div className="space-y-1">
                        <h3 className="text-[10px] font-black uppercase tracking-widest text-zinc-100 italic">Enterprise Neural Registry</h3>
                        <p className="text-[9px] text-zinc-600 font-bold uppercase tracking-tighter">Live deep-inspection of latest registrations</p>
                     </div>
                     <div className="relative">
                        <input 
                          type="text" 
                          placeholder="Search database..." 
                          value={searchTerm}
                          onChange={(e) => setSearchBar(e.target.value)}
                          className="bg-black border border-zinc-800 rounded-md px-4 py-2 text-[10px] font-bold text-white w-[300px] focus:outline-none focus:border-blue-500 shadow-inner"
                        />
                     </div>
                  </div>
                  <div className="overflow-x-auto max-h-[700px] overflow-y-auto">
                     <table className="w-full text-left text-[11px] border-collapse">
                        <thead className="bg-zinc-950 border-b border-zinc-900 text-zinc-600 uppercase font-black tracking-tighter sticky top-0 z-20">
                           <tr>
                              <th className="px-6 py-4">Identity</th>
                              <th className="px-6 py-4">Industrial Vertical</th>
                              <th className="px-6 py-4 text-center">Geography</th>
                              <th className="px-6 py-4 text-right">Registered</th>
                           </tr>
                        </thead>
                        <tbody className="divide-y divide-zinc-900/50">
                           {filteredFeed?.map((item, i) => (
                             <React.Fragment key={i}>
                               <tr 
                                  onClick={() => setSelectedEnterprise(selectedEnterprise === i ? null : i)}
                                  className={cn(
                                     "hover:bg-blue-500/[0.03] group transition-all cursor-pointer",
                                     selectedEnterprise === i && "bg-blue-500/10"
                                  )}
                               >
                                  <td className="px-6 py-4">
                                     <p className="font-bold text-zinc-200 group-hover:text-blue-400 transition-colors uppercase tracking-tight leading-none">{item.name}</p>
                                     <p className="text-[8px] text-zinc-600 mt-1.5 tracking-[0.2em] font-mono uppercase">UAM: {item.uam}</p>
                                  </td>
                                  <td className="px-6 py-4">
                                     <div className="flex flex-col">
                                        <span className="text-[9px] font-black text-blue-500 uppercase tracking-tighter mb-0.5">{item.sector}</span>
                                        <span className="text-[9px] text-zinc-500 truncate max-w-[320px] font-serif italic leading-relaxed">{item.main_activity}</span>
                                     </div>
                                  </td>
                                  <td className="px-6 py-4">
                                     <div className="flex flex-col items-center">
                                        <span className="px-2 py-1 rounded bg-zinc-900 border border-zinc-800 text-[8px] font-black text-zinc-300 uppercase tracking-tighter">
                                           {item.district}
                                        </span>
                                        <span className="text-[8px] text-zinc-700 mt-1 font-black uppercase tracking-widest">{item.state}</span>
                                     </div>
                                  </td>
                                  <td className="px-6 py-4 text-right">
                                     <span className="text-zinc-500 font-mono tabular-nums font-bold tracking-tighter">{item.reg_date_str}</span>
                                  </td>
                               </tr>
                               {selectedEnterprise === i && (
                                  <tr className="bg-zinc-950/50">
                                     <td colSpan={4} className="p-0">
                                        <div className="px-12 py-10 grid grid-cols-1 md:grid-cols-2 gap-12 border-l-4 border-blue-500 ml-6 my-4">
                                           <div className="space-y-6">
                                              <div className="space-y-2">
                                                 <h5 className="text-[8px] font-black text-zinc-600 uppercase tracking-[0.4em]">Official Communication Address</h5>
                                                 <p className="text-xs text-zinc-300 leading-relaxed font-serif italic border-l border-zinc-800 pl-4 py-1">{item.address}</p>
                                              </div>
                                              <div className="flex items-center gap-10">
                                                 <DetailItem label="Pincode" value={item.pincode} />
                                                 <DetailItem label="NIC 5-Digit" value={item.nic_code} />
                                                 <DetailItem label="Region Code" value={item.lg_dt_code} />
                                              </div>
                                           </div>
                                           <div className="bento-card bg-zinc-900/30 p-6 space-y-4 border-zinc-800/50 shadow-inner">
                                              <h5 className="text-[8px] font-black text-blue-500 uppercase tracking-[0.4em]">Neural Metadata Context</h5>
                                              <div className="space-y-3">
                                                 <MetaRow label="Industrial Sector" value={item.sector} />
                                                 <MetaRow label="Data Integrity" value="VERIFIED_GOV" />
                                                 <MetaRow label="Batch Segment" value={Math.ceil((offset + 1) / 100).toString()} />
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
                  <div className="p-10 bg-zinc-900/10 flex flex-col items-center gap-6 border-t border-zinc-900">
                     <p className="text-[9px] text-zinc-600 font-bold uppercase tracking-[0.4em]">Current Batch End</p>
                     <button 
                        onClick={() => { setOffset(prev => prev + 100); window.scrollTo({top: 0, behavior: 'smooth'}); }}
                        disabled={loading}
                        className="px-16 py-4 rounded-md bg-white text-black text-[10px] font-black uppercase tracking-[0.4em] hover:bg-zinc-200 transition-all shadow-2xl active:scale-95 disabled:opacity-50"
                     >
                        {loading ? "DATA_STREAM_BUFFERING..." : "FETCH NEXT 100+ ENTITIES"}
                     </button>
                  </div>
               </div>
            </div>
          </div>
        )}
      </main>

      {/* Decorative Layer */}
      <div className="fixed inset-0 -z-10 pointer-events-none overflow-hidden opacity-30">
        <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-blue-600/10 blur-[150px] rounded-full" />
        <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-emerald-600/5 blur-[150px] rounded-full" />
      </div>
    </div>
  );
}

function DetailItem({ label, value }: any) {
   return (
      <div className="space-y-1">
         <p className="text-[8px] font-black text-zinc-600 uppercase tracking-widest">{label}</p>
         <p className="text-xs font-mono text-zinc-200 font-bold tabular-nums">{value}</p>
      </div>
   )
}

function MetaRow({ label, value }: any) {
  return (
    <div className="flex justify-between items-center text-[10px] py-1 border-b border-zinc-900/50">
       <span className="text-zinc-500 font-bold uppercase tracking-tighter">{label}</span>
       <span className="text-zinc-100 font-black tabular-nums">{value}</span>
    </div>
  )
}

function KPICard({ title, value, sub, isAccent, isText }: any) {
  return (
    <div className={cn(
      "bento-card p-6 flex flex-col justify-between group h-36 hover:border-zinc-500 transition-all duration-500 shadow-lg",
      isAccent && "bg-blue-600 border-none shadow-[0_0_20px_rgba(37,99,235,0.3)]"
    )}>
      <span className={cn("text-[8px] font-black uppercase tracking-[0.2em]", isAccent ? "text-white/60" : "text-zinc-600")}>{title}</span>
      <div className="mt-2 overflow-hidden">
         <p className={cn("font-black tracking-tighter leading-tight uppercase", isText ? "text-[11px] text-zinc-100 italic font-serif leading-relaxed line-clamp-3" : (isAccent ? "text-xl text-white" : "text-3xl text-white"))}>
            {value}
         </p>
         <p className={cn("text-[9px] font-bold uppercase mt-3 tracking-widest", isAccent ? "text-white/40" : "text-zinc-700")}>{sub}</p>
      </div>
    </div>
  );
}
