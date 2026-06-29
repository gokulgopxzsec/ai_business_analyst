"use client";

import React, { useState } from "react";
import useSWR from "swr";
import { PlatformNav } from "@/components/platform-nav";
import { cn } from "@/lib/utils";
import { 
  DatabaseZap, 
  Activity, 
  ShieldCheck, 
  CloudLightning, 
  CreditCard, 
  History, 
  Play, 
  CheckCircle2, 
  AlertTriangle,
  ExternalLink,
  Cpu,
  Layers,
  Terminal,
  Settings,
  X,
  Target,
  Waves,
  MapPin,
  Star,
  Phone,
  Globe,
  Mail,
  Info,
  ChevronRight,
  Briefcase,
  RefreshCw,
  Loader2
} from "lucide-react";

const fetcher = (url: string) => fetch(url).then((res) => res.json());

interface HarvestedLead {
  id: number;
  name: string;
  category: string;
  address: string;
  lat: number;
  lon: number;
  rating: number;
  reviews_count: number;
  phone: string;
  website: string;
  email: string;
  description: string;
  services: string;
  is_permanently_closed: number;
  last_updated: string;
}

export default function HarvesterPage() {
  const { data: status, mutate: mutateStatus } = useSWR("http://localhost:8000/api/apify/status", fetcher);
  const { data: runs, mutate: mutateRuns } = useSWR("http://localhost:8000/api/apify/runs", fetcher, { refreshInterval: 5000 });
  const { data: intel, mutate: mutateIntel, isLoading: isIntelLoading } = useSWR<HarvestedLead[]>("http://localhost:8000/api/apify/results", fetcher, { refreshInterval: 10000 });
  
  const [query, setQuery] = useState("Pharmacies in Kochi");
  const [limit, setLimit] = useState(5);
  const [isTriggering, setIsTriggering] = useState(false);
  const [isSyncing, setIsSyncing] = useState<string | null>(null);
  const [selectedLead, setSelectedLead] = useState<HarvestedLead | null>(null);

  const handleTrigger = async () => {
    setIsTriggering(true);
    try {
      const res = await fetch(`http://localhost:8000/api/apify/trigger-scrape?query=${query}&places=${limit}`, { method: "POST" });
      const data = await res.json();
      
      if (data.status === "MOCK_SUCCESS") {
         alert("🧪 [MOCK] Scrape Job Scheduled. Results will appear in stream shortly.");
      } else {
         alert("🚀 LIVE Scrape Job Dispatched to Apify Cloud. Polling active.");
      }
      
      mutateStatus();
      mutateRuns();
    } catch (err) {
      alert("Failed to trigger cloud job.");
    } finally {
      setIsTriggering(false);
    }
  };

  const handleManualSync = async (runId: string) => {
    setIsSyncing(runId);
    try {
       const res = await fetch(`http://localhost:8000/api/apify/sync-run/${runId}`, { method: "POST" });
       if (!res.ok) {
          const err = await res.json();
          throw new Error(err.detail);
       }
       alert("Sovereign Bridge Established. Pulling data from cloud...");
       // Poll for results
       setTimeout(() => mutateIntel(), 3000);
    } catch (err: any) {
       alert(`Sync Failed: ${err.message}`);
    } finally {
       setIsSyncing(null);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-50 flex flex-col font-sans selection:bg-blue-500/20">
      <PlatformNav />

      <main className="flex-1 p-6 lg:p-10 space-y-12 max-w-[1800px] mx-auto w-full animate-fade-in pb-24 overflow-x-hidden relative">
        
        {/* Hub Header */}
        <header className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-10 border-b border-zinc-900 pb-12">
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20">
               <CloudLightning className="w-3.5 h-3.5 text-blue-500 animate-pulse" />
               <span className="text-[9px] font-black uppercase tracking-[0.2em] text-blue-400">Asynchronous Data Engine v2.1</span>
            </div>
            <h1 className="text-7xl font-black tracking-tighter text-white uppercase italic leading-none">
              Sovereign <span className="text-zinc-800 font-normal underline decoration-blue-500 decoration-8 underline-offset-[12px]">Harvester</span>
            </h1>
          </div>
          
          <div className="flex items-center gap-6">
             <div className="flex flex-col items-end">
                <span className="text-[9px] font-black uppercase text-zinc-600 tracking-widest mb-1">Apify Cloud Status</span>
                <div className="flex items-center gap-2">
                   <div className={cn("w-2 h-2 rounded-full shadow-[0_0_10px_rgba(16,185,129,0.5)]", status?.api_status === 'ONLINE' ? 'bg-emerald-500' : 'bg-rose-500')} />
                   <span className="text-[10px] font-black text-emerald-500 uppercase tracking-tighter">{status?.api_status || 'INIT...'}</span>
                </div>
             </div>
             <div className="h-10 w-px bg-zinc-900" />
             <button 
               onClick={() => { mutateStatus(); mutateRuns(); mutateIntel(); }}
               className="p-3 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-500 hover:text-white transition-all active:rotate-180 duration-500"
             >
                <RefreshCw size={16} />
             </button>
          </div>
        </header>

        {/* --- LEVEL 1: CREDIT GUARD & ORCHESTRATION --- */}
        <div className="grid grid-cols-12 gap-8">
           {/* Credit Guard Display */}
           <div className="col-span-12 lg:col-span-4 bento-card p-12 bg-zinc-900/10 flex flex-col justify-between relative overflow-hidden group border-l-4 border-l-blue-500">
              <div className="space-y-8 relative z-10">
                 <div className="flex justify-between items-start">
                    <div className="space-y-2">
                       <h3 className="text-[10px] font-black text-zinc-600 uppercase tracking-[0.4em]">Apify Credit Guard</h3>
                       <p className="text-5xl font-black italic tracking-tighter text-white tabular-nums">${status?.credits_remaining?.toFixed(2) || "0.00"}</p>
                    </div>
                    <CreditCard className="w-8 h-8 text-blue-500/20 group-hover:text-blue-500 transition-colors" />
                 </div>
                 
                 <div className="space-y-4">
                    <div className="flex justify-between text-[8px] font-black uppercase text-zinc-500">
                       <span>Safety Limit: $5.00</span>
                       <span className="text-emerald-500 uppercase tracking-widest">{status?.api_status === 'ONLINE' ? "HEALTH: EXCELLENT" : "STATUS: DEGRADED"}</span>
                    </div>
                    <div className="h-1.5 w-full bg-zinc-950 rounded-full overflow-hidden border border-zinc-900">
                       <div className="h-full bg-blue-500 shadow-[0_0_10px_rgba(59,130,246,0.5)]" style={{ width: '100%' }} />
                    </div>
                 </div>

                 <div className="pt-6 border-t border-zinc-900 flex justify-between items-center">
                    <span className="text-[9px] font-black text-zinc-600 uppercase tracking-widest italic truncate max-w-[150px]">{status?.username || "Node_Disconnected"}</span>
                    <div className={cn(
                       "px-2 py-0.5 rounded text-[8px] font-black uppercase",
                       status?.is_mock_mode ? "bg-amber-500/10 text-amber-500 border border-amber-500/20" : "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                    )}>
                       {status?.is_mock_mode ? "MOCK_ACTIVE" : "LIVE_ACTOR"}
                    </div>
                 </div>
              </div>
              <Cpu className="absolute -bottom-10 -right-10 w-48 h-48 text-blue-500/[0.03] -rotate-12" />
           </div>

           {/* Manual Scrape Controller */}
           <div className="col-span-12 lg:col-span-8 bento-card p-12 space-y-10 relative overflow-hidden group">
              <div className="flex items-center gap-3">
                 <Terminal className="w-6 h-6 text-blue-500" />
                 <h3 className="text-xs font-black uppercase tracking-[0.4em] text-white italic">Cloud Scraper Command Console</h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                 <div className="space-y-6">
                    <div className="space-y-2">
                       <label className="text-[9px] font-black text-zinc-600 uppercase tracking-widest">Search Target (Google Maps)</label>
                       <input 
                          type="text" value={query} onChange={(e) => setQuery(e.target.value)}
                          className="w-full bg-zinc-950 border border-zinc-900 rounded-xl px-5 py-4 text-xs font-black text-white focus:border-blue-600 uppercase outline-none shadow-inner"
                       />
                    </div>
                    <div className="space-y-2">
                       <label className="text-[9px] font-black text-zinc-600 uppercase tracking-widest">Capture Limit (Dry-Run: 5)</label>
                       <input 
                          type="number" value={limit} onChange={(e) => setLimit(parseInt(e.target.value))}
                          className="w-full bg-zinc-950 border border-zinc-900 rounded-xl px-5 py-4 text-xs font-black text-white focus:border-blue-600 outline-none shadow-inner"
                       />
                    </div>
                 </div>

                 <div className="flex flex-col justify-center space-y-8 bg-zinc-900/20 p-8 rounded-2xl border border-zinc-900">
                    <div className="space-y-2">
                       <p className="text-[10px] font-black text-zinc-400 uppercase italic">Asynchronous Handshake:</p>
                       <p className="text-[9px] text-zinc-600 leading-relaxed uppercase font-medium">Bypassing local webhooks via <strong>POLLING_SYNC</strong>. Background worker auto-ingests datasets upon job success.</p>
                    </div>
                    <button 
                       onClick={handleTrigger}
                       disabled={isTriggering}
                       className="w-full py-5 rounded-2xl bg-white text-black text-[11px] font-black uppercase tracking-[0.3em] shadow-2xl hover:bg-zinc-200 transition-all flex items-center justify-center gap-3 active:scale-95 disabled:opacity-50"
                    >
                       {isTriggering ? <Loader2 className="animate-spin" /> : <Play fill="black" size={14} />} 
                       DISPATCH_ACTOR
                    </button>
                 </div>
              </div>
           </div>
        </div>

        {/* --- LEVEL 2: INTEL STREAM --- */}
        <div className="grid grid-cols-12 gap-8">
           {/* Captured Intel Stream */}
           <div className="col-span-12 lg:col-span-8 bento-card p-0 overflow-hidden bg-zinc-900/5 backdrop-blur-xl">
              <div className="p-8 border-b border-zinc-900 bg-zinc-900/20 flex justify-between items-center">
                 <div className="flex items-center gap-3">
                    <Waves className="w-5 h-5 text-emerald-500" />
                    <h3 className="text-[11px] font-black uppercase tracking-[0.4em] text-zinc-400 italic">High-Fidelity Captured Leads</h3>
                 </div>
                 <div className="flex items-center gap-4">
                    {isIntelLoading && <Activity className="w-3 h-3 text-blue-500 animate-pulse" />}
                    <span className="text-[9px] font-black text-zinc-700 uppercase tracking-widest tabular-nums font-mono">{intel?.length || 0} LEADS IN VAULT</span>
                 </div>
              </div>
              
              <div className="max-h-[700px] overflow-y-auto custom-scrollbar p-6 space-y-4 bg-zinc-950/20">
                 {intel === undefined ? (
                    <div className="h-64 flex flex-col items-center justify-center opacity-30 gap-4">
                       <Loader2 size={40} className="text-zinc-700 animate-spin" />
                       <p className="text-[10px] font-black uppercase tracking-[0.5em]">Establishing Local Intelligence Link...</p>
                    </div>
                 ) : intel.length === 0 ? (
                    <div className="h-64 flex flex-col items-center justify-center opacity-30 gap-4">
                       <Target size={40} className="text-zinc-700" />
                       <p className="text-[10px] font-black uppercase tracking-[0.5em]">Vault Empty. Synchronize a Cloud Job to Populate.</p>
                    </div>
                 ) : (
                    intel.map((lead) => (
                       <div 
                          key={lead.id} 
                          onClick={() => setSelectedLead(lead)}
                          className={cn(
                             "p-6 rounded-2xl border transition-all cursor-pointer group animate-in slide-in-from-bottom-2",
                             selectedLead?.id === lead.id ? "bg-emerald-500/10 border-emerald-500/30 shadow-[0_0_20px_rgba(16,185,129,0.1)]" : "bg-zinc-900/40 border-zinc-900 hover:border-zinc-700"
                          )}
                       >
                          <div className="flex justify-between items-center">
                             <div className="space-y-4 flex-1">
                                <div className="flex items-center gap-4">
                                   <p className="text-xl font-black text-white uppercase tracking-tight italic group-hover:text-emerald-400 transition-colors">{lead.name}</p>
                                   <div className="flex items-center gap-1.5 px-3 py-1 rounded-md bg-zinc-950 border border-zinc-800 text-[10px] font-black text-amber-500 tabular-nums shadow-inner">
                                      <Star size={10} fill="currentColor" /> {lead.rating?.toFixed(1) || "0.0"}
                                   </div>
                                </div>
                                <div className="flex flex-wrap gap-6 items-center">
                                   <div className="flex items-center gap-2 text-zinc-500">
                                      <MapPin size={14} className="text-blue-500" />
                                      <p className="text-[10px] font-bold uppercase tracking-widest">{lead.address?.split(',').slice(0, 2).join(',')}</p>
                                   </div>
                                   {lead.phone && <div className="flex items-center gap-2 text-zinc-500"><Phone size={14} className="text-emerald-500" /><p className="text-[10px] font-mono tabular-nums">{lead.phone}</p></div>}
                                   {lead.website && <div className="flex items-center gap-2 text-blue-400 font-black text-[9px] uppercase tracking-widest bg-blue-500/10 px-2 py-0.5 rounded border border-blue-500/20"><Globe size={12} /> WEB_SYNCED</div>}
                                </div>
                             </div>
                             <ChevronRight className={cn("w-6 h-6 transition-all", selectedLead?.id === lead.id ? "text-emerald-500 translate-x-1" : "text-zinc-800 group-hover:text-zinc-600")} />
                          </div>
                       </div>
                    ))
                 )}
              </div>
           </div>

           {/* --- Cloud Orchestration Logs --- */}
           <div className="col-span-12 lg:col-span-4 bento-card p-0 overflow-hidden bg-zinc-900/5 backdrop-blur-xl">
              <div className="p-8 border-b border-zinc-900 bg-zinc-900/20 flex justify-between items-center">
                 <div className="flex items-center gap-3">
                    <History className="w-5 h-5 text-zinc-500" />
                    <h3 className="text-[11px] font-black uppercase tracking-[0.4em] text-zinc-400 italic">Cloud Runs</h3>
                 </div>
              </div>
              
              <div className="overflow-x-auto">
                 <table className="w-full text-left text-[11px]">
                    <thead className="bg-black text-zinc-600 uppercase font-black tracking-tighter tabular-nums border-b border-zinc-900">
                       <tr>
                          <th className="px-6 py-4">Job_ID</th>
                          <th className="px-6 py-4 text-center">Status</th>
                          <th className="px-6 py-4 text-right">Action</th>
                       </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-900/50">
                       {runs?.map((run: any) => (
                          <tr key={run.id} className="hover:bg-blue-500/[0.02] transition-all">
                             <td className="px-6 py-5">
                                <p className="font-black text-white font-mono">{run.id.slice(0, 8)}...</p>
                                <p className="text-[8px] text-zinc-700 mt-1">{run.startedAt && run.startedAt !== "---" ? new Date(run.startedAt).toLocaleTimeString() : "PENDING"}</p>
                             </td>
                             <td className="px-6 py-5 text-center">
                                <div className={cn(
                                  "inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[8px] font-black uppercase tracking-widest border",
                                  run.status === "SUCCEEDED" ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400" : (run.status === "RUNNING" ? "bg-blue-500/10 border-blue-500/20 text-blue-400 animate-pulse" : "bg-rose-500/10 border-rose-500/20 text-rose-400")
                                )}>
                                   {run.status}
                                </div>
                             </td>
                             <td className="px-6 py-5 text-right">
                                {run.status === "SUCCEEDED" ? (
                                   <button 
                                      onClick={() => handleManualSync(run.id)}
                                      disabled={isSyncing === run.id}
                                      className="px-3 py-1.5 rounded bg-blue-600 text-white text-[9px] font-black uppercase tracking-widest hover:bg-blue-500 transition-all shadow-lg flex items-center gap-2 ml-auto"
                                   >
                                      {isSyncing === run.id ? <Loader2 size={10} className="animate-spin" /> : <RefreshCw size={10} />}
                                      SYNC
                                   </button>
                                ) : (
                                   <a href={`https://console.apify.com/runs/${run.id}`} target="_blank" className="text-zinc-800 hover:text-white transition-colors">
                                      <ExternalLink size={14} />
                                   </a>
                                )}
                             </td>
                          </tr>
                       ))}
                    </tbody>
                 </table>
              </div>
           </div>
        </div>

        {/* --- Deep Intel Drawer (Overlay when lead selected) --- */}
        {selectedLead && (
          <div className="fixed inset-y-0 right-0 w-full md:w-[600px] bg-zinc-950 border-l border-zinc-900 z-[100] shadow-[-40px_0_80px_rgba(0,0,0,0.9)] animate-in slide-in-from-right duration-500 flex flex-col">
             <div className="p-10 border-b border-zinc-900 bg-zinc-900/20 flex justify-between items-center">
                <div className="flex items-center gap-6">
                   <div className="w-16 h-16 rounded-2xl bg-emerald-600 flex items-center justify-center font-black text-white text-3xl italic shadow-[0_0_40px_rgba(16,185,129,0.3)]">
                      {selectedLead.name[0]}
                   </div>
                   <div>
                      <h2 className="text-4xl font-black italic tracking-tighter text-white uppercase leading-none">{selectedLead.name}</h2>
                      <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-[0.4em] mt-3">Sovereign Intelligence Dossier</p>
                   </div>
                </div>
                <button onClick={() => setSelectedLead(null)} className="w-12 h-12 rounded-full bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-500 hover:text-white transition-all shadow-inner">
                   <X size={24} />
                </button>
             </div>

             <div className="flex-1 overflow-y-auto p-12 space-y-12 custom-scrollbar">
                <div className="grid grid-cols-1 gap-8">
                   <DossierBlock icon={<Phone className="text-emerald-500" />} label="Contact Terminal" value={selectedLead.phone || "VOICE_LINK_UNAVAILABLE"} />
                   <DossierBlock icon={<Globe className="text-blue-500" />} label="Digital Domain" value={selectedLead.website ? <a href={selectedLead.website} target="_blank" className="text-blue-400 hover:underline">{selectedLead.website}</a> : "DIGITAL_VOID"} />
                   <DossierBlock icon={<Mail className="text-amber-500" />} label="Communication Hub" value={selectedLead.email} />
                </div>

                <div className="space-y-6 pt-10 border-t border-zinc-900">
                   <div className="flex items-center gap-2 mb-4">
                      <Briefcase className="w-5 h-5 text-zinc-700" />
                      <h4 className="text-[11px] font-black uppercase tracking-[0.3em] text-zinc-500 italic">Service Taxonomy</h4>
                   </div>
                   <p className="text-[11px] text-zinc-300 leading-relaxed font-black uppercase tracking-widest bg-zinc-900/50 p-6 rounded-xl border border-zinc-800 italic">
                      {selectedLead.services}
                   </p>
                </div>

                <div className="space-y-6 pt-6">
                   <div className="flex items-center gap-2 mb-4">
                      <Info className="w-5 h-5 text-zinc-700" />
                      <h4 className="text-[11px] font-black uppercase tracking-[0.3em] text-zinc-500 italic">About / Metadata</h4>
                   </div>
                   <p className="text-lg text-zinc-300 leading-relaxed italic font-serif leading-snug p-8 bg-zinc-900/20 rounded-2xl border border-zinc-900/50 border-l-4 border-l-emerald-500">
                      "{selectedLead.description}"
                   </p>
                </div>
                
                <div className="pt-10 pb-20">
                   <button 
                      className="w-full py-6 rounded-2xl bg-white text-black text-[12px] font-black uppercase tracking-[0.3em] shadow-2xl hover:bg-zinc-200 transition-all flex items-center justify-center gap-4 active:scale-95"
                      onClick={() => window.open(`https://www.google.com/maps/search/?api=1&query=${selectedLead.lat},${selectedLead.lon}`, '_blank')}
                   >
                      <MapPin size={20} /> VERIFY_PHYSICAL_HQ
                   </button>
                </div>
             </div>
          </div>
        )}
      </main>
    </div>
  );
}

function DossierBlock({ icon, label, value }: any) {
   return (
      <div className="p-8 rounded-2xl bg-zinc-900/30 border border-zinc-900 space-y-4 hover:border-zinc-700 transition-colors">
         <div className="flex items-center gap-3">
            {icon}
            <span className="text-[9px] font-black text-zinc-600 uppercase tracking-widest">{label}</span>
         </div>
         <div className="text-xl font-black text-white tabular-nums tracking-tighter truncate">{value}</div>
      </div>
   );
}
