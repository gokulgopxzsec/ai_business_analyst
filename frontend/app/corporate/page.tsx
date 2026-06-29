"use client";

import React, { useState, useEffect } from "react";
import useSWR from "swr";
import { PlatformNav } from "@/components/platform-nav";
import { cn } from "@/lib/utils";
import { 
  ShieldCheck, 
  Search, 
  Building2, 
  Users, 
  Network, 
  Calendar, 
  MapPin, 
  Activity,
  History,
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  ChevronRight,
  X,
  LayoutGrid,
  Clock,
  Briefcase,
  Globe,
  Mail,
  Coins,
  Megaphone,
  Code,
  Zap,
  Target,
  FileText,
  Map as MapIcon
} from "lucide-react";

const fetcher = (url: string) => fetch(url).then((res) => res.json());

interface Company {
  cin: string;
  company_name: string;
  incorporation_date: string;
  compliance_status: string;
  registered_address: string;
  industry_category: string;
  last_filing_date: string;
  has_website: number;
  digital_presence_score: number;
  latitude: number;
  longitude: number;
  contact_email: string;
  authorized_capital: number;
  primary_service_need?: string;
}

interface LeadEnrichment {
  profile: Company;
  directors: any[];
  network_linkages: any[];
  compliance_score: number;
  digital_pitch: string;
}

export default function CorporateIntelPage() {
  const [activeView, setActiveTab] = useState<"SEARCH" | "REGISTRY" | "RECENT" | "SALES">("SEARCH");
  const [searchName, setSearchName] = useState("");
  
  // Data Fetching
  const { data: lead, error: enrichError, isValidating: isEnriching } = useSWR<LeadEnrichment>(
    searchName ? `http://localhost:8000/api/corporate/enrich?name=${searchName}` : null,
    fetcher,
    { revalidateOnFocus: false }
  );

  const { data: registry } = useSWR<Company[]>(
    "http://localhost:8000/api/corporate/list",
    fetcher
  );

  const { data: recent } = useSWR<Company[]>(
    "http://localhost:8000/api/corporate/recent",
    fetcher
  );

  const { data: outreachLeads } = useSWR<Company[]>(
    "http://localhost:8000/api/corporate/outreach-leads",
    fetcher
  );

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const formData = new FormData(e.target as HTMLFormElement);
    const query = formData.get("company_name") as string;
    if (query) {
      setSearchName(query);
      setActiveTab("SEARCH");
    }
  };

  const selectCompany = (name: string) => {
    setSearchName(name);
    setActiveTab("SEARCH");
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-50 flex flex-col font-sans selection:bg-amber-500/20">
      <PlatformNav />

      <main className="flex-1 p-6 lg:p-10 space-y-10 max-w-[1700px] mx-auto w-full animate-fade-in pb-24 overflow-x-hidden">
        
        {/* Header Section */}
        <header className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-10 border-b border-zinc-900 pb-12">
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/20">
               <ShieldCheck className="w-3.5 h-3.5 text-amber-500" />
               <span className="text-[9px] font-black uppercase tracking-[0.2em] text-amber-500">Verified MCA-Grade Intelligence Active</span>
            </div>
            <h1 className="text-7xl font-black tracking-tighter text-white uppercase italic leading-none">
              Corporate <span className="text-zinc-800 font-normal underline decoration-amber-500 decoration-8 underline-offset-[12px]">Ledger</span>
            </h1>
          </div>
          
          <div className="flex flex-col gap-4 w-full lg:max-w-md">
            {/* View Tabs */}
            <div className="flex bg-zinc-900/50 p-1 rounded-xl border border-zinc-800 overflow-x-auto custom-scrollbar">
               {[
                 { id: "SEARCH", label: "DEEP_ENRICH", icon: Search },
                 { id: "REGISTRY", label: "LEDGER_VIEW", icon: LayoutGrid },
                 { id: "RECENT", label: "NEW_INCORP", icon: Clock },
                 { id: "SALES", label: "SALES_INTEL", icon: Megaphone }
               ].map((tab) => (
                 <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as any)}
                    className={cn(
                      "flex-1 flex items-center justify-center gap-2 py-2 px-4 text-[9px] font-black uppercase tracking-widest rounded-lg transition-all min-w-max",
                      activeView === tab.id ? "bg-white text-black shadow-xl" : "text-zinc-500 hover:text-zinc-300"
                    )}
                 >
                   <tab.icon className="w-3 h-3" />
                   {tab.label}
                 </button>
               ))}
            </div>

            <form onSubmit={handleSearch} className="flex gap-3">
               <input 
                 name="company_name"
                 type="text" 
                 placeholder="ENTER COMPANY NAME..."
                 className="flex-1 bg-zinc-900 border border-zinc-800 rounded-xl px-6 py-4 text-sm font-black text-white focus:outline-none focus:border-amber-600 transition-all shadow-inner uppercase tracking-widest"
               />
               <button disabled={isEnriching} className="px-8 py-4 rounded-xl bg-white text-black text-[10px] font-black uppercase tracking-[0.2em] hover:bg-zinc-200 transition-all shadow-2xl disabled:opacity-50">
                 {isEnriching ? "SYNCING..." : "ENRICH"}
               </button>
            </form>
          </div>
        </header>

        {/* --- VIEW: SEARCH / ENRICHMENT --- */}
        {activeView === "SEARCH" && (
          <>
            {enrichError && (
              <div className="bento-card p-12 bg-rose-500/5 border-rose-500/20 flex flex-col items-center text-center space-y-4">
                 <AlertTriangle className="w-12 h-12 text-rose-500" />
                 <h2 className="text-rose-500 text-xs font-black uppercase tracking-widest">Sovereign Registry Breach</h2>
                 <p className="text-zinc-500 text-sm max-w-lg leading-relaxed italic">{enrichError.detail || "Company name not found in the official registry vault."}</p>
              </div>
            )}

            {!lead && !enrichError && !isEnriching && (
              <div className="h-96 flex flex-col items-center justify-center text-center space-y-6 opacity-30">
                 <Building2 className="w-16 h-16 text-zinc-700" />
                 <p className="text-[10px] font-black uppercase tracking-[0.5em] text-zinc-500">Initiate Corporate Search to Begin Enrichment</p>
              </div>
            )}

            {lead && (
              <div className="space-y-12 animate-slide-up">
                {/* 1. Deep Dive Snapshot */}
                <div className="grid grid-cols-12 gap-8">
                   <div className="col-span-12 lg:col-span-8 bento-card p-12 bg-zinc-900/10 flex flex-col justify-between relative overflow-hidden group border-l-4 border-l-amber-500">
                      <div className="space-y-8 relative z-10">
                         <div className="flex justify-between items-start">
                            <div className="space-y-2">
                               <h2 className="text-5xl font-black italic tracking-tighter text-white uppercase leading-none">{lead.profile.company_name}</h2>
                               <div className="flex items-center gap-4 mt-4">
                                  <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-[0.4em]">CIN: {lead.profile.cin}</p>
                                  <span className="h-3 w-px bg-zinc-800" />
                                  <div className={cn(
                                    "flex items-center gap-2 px-3 py-1 rounded-md text-[9px] font-black tracking-widest border",
                                    lead.profile.compliance_status === "ACTIVE" ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400" : "bg-rose-500/10 border-rose-500/20 text-rose-400"
                                  )}>
                                     <CheckCircle2 className="w-3 h-3" /> {lead.profile.compliance_status}
                                  </div>
                               </div>
                            </div>
                            <div className="hidden sm:flex flex-col items-end">
                               <span className="text-[9px] font-black text-zinc-600 uppercase tracking-widest mb-1">Entity Rating</span>
                               <div className="flex gap-1">
                                  {[...Array(5)].map((_, i) => <Zap key={i} size={10} className={cn(i < 4 ? "text-amber-500 fill-amber-500" : "text-zinc-800")} />)}
                               </div>
                            </div>
                         </div>
                         
                         <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 pt-10 border-t border-zinc-900">
                            <InfoItem icon={<Calendar />} label="Incorporation" value={lead.profile.incorporation_date} />
                            <InfoItem icon={<Activity />} label="Industry" value={lead.profile.industry_category} />
                            <InfoItem icon={<Coins />} label="Authorized Capital" value={`₹${lead.profile.authorized_capital?.toLocaleString()}`} />
                            <div className="space-y-4">
                               <div className="flex items-center gap-2">
                                  <MapIcon className="text-zinc-600 w-4 h-4" />
                                  <span className="text-[9px] font-black text-zinc-700 uppercase tracking-widest">Map Link</span>
                               </div>
                               <a 
                                  href={`https://www.google.com/maps/search/?api=1&query=${lead.profile.latitude},${lead.profile.longitude}`}
                                  target="_blank"
                                  className="text-xs font-black text-blue-400 uppercase tracking-tight flex items-center gap-2 hover:text-white transition-colors"
                                >
                                  VIEW ON GOOGLE MAPS <ExternalLink size={10} />
                               </a>
                            </div>
                         </div>

                         <div className="pt-8 border-t border-zinc-900">
                            <div className="flex items-center gap-2 mb-4">
                               <MapPin className="text-zinc-600 w-4 h-4" />
                               <span className="text-[9px] font-black text-zinc-700 uppercase tracking-widest">Registered Headquarters</span>
                            </div>
                            <p className="text-sm font-medium text-zinc-300 uppercase leading-relaxed max-w-2xl italic font-serif">
                               {lead.profile.registered_address}
                            </p>
                         </div>
                      </div>
                      <Building2 className="absolute -bottom-20 -right-20 w-80 h-80 text-white/[0.02] -rotate-12" />
                   </div>

                   <div className="col-span-12 lg:col-span-4 space-y-8">
                      {/* Digital Pitch - THE NEW FEATURE */}
                      <div className="bento-card p-10 bg-blue-600/5 border-blue-500/20 relative overflow-hidden group">
                         <div className="flex items-center gap-3 mb-6">
                            <Megaphone className="w-5 h-5 text-blue-500" />
                            <h3 className="text-xs font-black uppercase tracking-[0.3em] text-white italic">Tactical Sales Pitch</h3>
                         </div>
                         <p className="text-xl text-zinc-200 font-medium leading-relaxed italic font-serif mb-8">
                            "{lead.digital_pitch}"
                         </p>
                         <button className="w-full py-4 rounded-xl bg-white text-black text-[10px] font-black uppercase tracking-[0.2em] shadow-2xl hover:bg-zinc-200 transition-all flex items-center justify-center gap-2">
                            <FileText size={14} /> DRAFT_SALES_PROPOSAL
                         </button>
                         <div className="absolute top-0 right-0 p-2 opacity-10"><Code className="w-12 h-12" /></div>
                      </div>

                      <div className="bento-card p-10 flex flex-col justify-center items-center text-center relative overflow-hidden group bg-zinc-900/10">
                         <span className="text-[10px] font-black text-zinc-600 uppercase tracking-[0.5em] mb-4">Compliance Confidence</span>
                         <div className="relative">
                            <p className={cn(
                               "text-8xl font-black italic tracking-tighter tabular-nums leading-none transition-colors",
                               lead.compliance_score > 80 ? "text-emerald-500" : "text-amber-500"
                            )}>
                               {lead.compliance_score}
                            </p>
                            <span className="absolute -top-4 -right-8 text-2xl font-black text-zinc-800">/100</span>
                         </div>
                         <p className="text-[9px] font-bold text-zinc-500 uppercase tracking-[0.4em] mt-8">Last Filing: {lead.profile.last_filing_date}</p>
                         <div className="absolute bottom-0 left-0 h-1 bg-zinc-900 w-full"><div style={{ width: `${lead.compliance_score}%` }} className="h-full bg-amber-500" /></div>
                      </div>
                   </div>
                </div>

                {/* 2. Director Network Map (Existing) */}
                <div className="grid grid-cols-12 gap-8">
                   <div className="col-span-12 lg:col-span-9 bento-card p-0 overflow-hidden bg-zinc-900/5 backdrop-blur-sm">
                      <div className="p-8 border-b border-zinc-900 bg-zinc-900/20 flex justify-between items-center">
                         <div className="flex items-center gap-3">
                            <Network className="w-5 h-5 text-blue-500" />
                            <h3 className="text-[11px] font-black uppercase tracking-[0.4em] text-zinc-400 italic">Director Network Intelligence</h3>
                         </div>
                         <span className="text-[9px] font-black text-zinc-700 uppercase tracking-widest tabular-nums font-mono">{lead.directors.length} Board Members Verified</span>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 divide-x divide-y divide-zinc-900/50">
                         {lead.directors.map((director: any, i: number) => {
                            const networkLink = lead.network_linkages.find((n: any) => n.din === director.din);
                            return (
                               <div key={i} className="p-8 space-y-6 group hover:bg-white/[0.02] transition-all">
                                  <div className="flex items-center gap-4">
                                     <div className="w-12 h-12 rounded-full bg-zinc-900 border border-zinc-800 flex items-center justify-center text-xs font-black text-zinc-500 group-hover:border-blue-500/50 transition-colors">
                                        {director.name.split(' ').map((n: string) => n[0]).join('')}
                                     </div>
                                     <div>
                                        <p className="text-sm font-black text-white group-hover:text-blue-400 transition-colors uppercase tracking-tight leading-tight">{director.name}</p>
                                        <p className="text-[9px] font-bold text-zinc-600 uppercase tracking-widest mt-1 italic">{director.designation}</p>
                                     </div>
                                  </div>
                                  
                                  <div className="space-y-3">
                                     <div className="flex items-center justify-between">
                                        <span className="text-[8px] font-black text-zinc-700 uppercase tracking-widest">Other Board Seats</span>
                                        <span className="px-2 py-0.5 rounded bg-zinc-950 text-[8px] font-black text-blue-500 tabular-nums border border-zinc-900">{networkLink ? networkLink.connections.length : 0}</span>
                                     </div>
                                     {networkLink && networkLink.connections.map((conn: any, j: number) => (
                                        <div key={j} className="p-3 rounded-lg bg-zinc-950/50 border border-zinc-900 flex justify-between items-center group/link">
                                           <div className="space-y-1">
                                              <p className="text-[9px] font-black text-zinc-300 uppercase tracking-tight line-clamp-1">{conn.company_name}</p>
                                              <p className="text-[8px] font-bold text-zinc-600 uppercase tracking-tighter italic">{conn.designation}</p>
                                           </div>
                                           <ChevronRight className="w-3 h-3 text-zinc-800 group-hover/link:text-blue-500 transition-colors" />
                                        </div>
                                     ))}
                                  </div>
                               </div>
                            );
                         })}
                      </div>
                   </div>

                   <div className="col-span-12 lg:col-span-3 space-y-6">
                      <div className="bento-card p-10 space-y-6 bg-amber-500/5 border-amber-500/10 h-full flex flex-col justify-center">
                         <div className="flex items-center gap-3 mb-4">
                            <Target className="w-5 h-5 text-amber-500" />
                            <h3 className="text-[11px] font-black uppercase tracking-[0.3em] text-white italic">Lead Fidelity</h3>
                         </div>
                         <div className="space-y-6 pt-4 border-t border-zinc-900">
                            <RiskPoint label="MCA_VERIFIED" status="TRUE" color="text-emerald-500" />
                            <RiskPoint label="GEOSPATIAL_MATCH" status="TRUE" color="text-emerald-500" />
                            <RiskPoint label="NEW_CYCLE_ENTITY" status="TRUE" color="text-emerald-500" />
                            <RiskPoint label="DIGITAL_VOID" status={lead.profile.has_website === 0 ? "YES" : "NO"} color={lead.profile.has_website === 0 ? "text-rose-500" : "text-emerald-500"} />
                         </div>
                      </div>
                   </div>
                </div>

                {/* 3. AI Agent Reasoning */}
                <div className="bento-card p-12 bg-zinc-900/20 relative overflow-hidden">
                   <div className="flex items-center gap-4 mb-10 pb-6 border-b border-zinc-900">
                      <BrainCircuit className="w-8 h-8 text-blue-500" />
                      <h3 className="text-xl font-black uppercase italic tracking-tighter text-white underline decoration-blue-500 decoration-4">Sovereign Intelligence Analysis</h3>
                   </div>
                   <p className="text-3xl text-zinc-200 font-medium leading-relaxed italic font-serif max-w-6xl">
                      "Entity analysis for <strong>{lead.profile.company_name}</strong> indicates a {lead.compliance_score > 90 ? "High-Trust" : "Risk-Aware"} profile. The integration of real-world coordinates ({lead.profile.latitude}, {lead.profile.longitude}) with the {lead.profile.industry_category} vertical suggests a targeted regional strategy. Recommendation: {lead.profile.has_website === 0 ? "High-priority outreach for digital identity architecture." : "Monitor for industrial cluster expansion via director network seats."}"
                   </p>
                </div>
              </div>
            )}
          </>
        )}

        {/* --- VIEW: REGISTRY LIST (Existing) --- */}
        {activeView === "REGISTRY" && (
           <div className="bento-card overflow-hidden shadow-2xl border-zinc-900 bg-zinc-900/5 backdrop-blur-xl animate-slide-up">
              <div className="p-8 border-b border-zinc-900 bg-zinc-900/20 flex justify-between items-center">
                 <div className="flex items-center gap-3">
                    <LayoutGrid className="w-5 h-5 text-blue-500" />
                    <h3 className="text-[11px] font-black uppercase tracking-[0.4em] text-zinc-400 italic">Corporate Registry Horizon</h3>
                 </div>
                 <span className="text-[9px] font-black text-zinc-700 uppercase tracking-widest">{registry?.length || 0} VERIFIED ENTITIES</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 divide-x divide-y divide-zinc-900/50">
                 {registry?.map((company: Company) => (
                    <div 
                       key={company.cin} 
                       onClick={() => selectCompany(company.company_name)}
                       className="p-8 space-y-6 hover:bg-white/[0.02] transition-all cursor-pointer group border-transparent hover:border-blue-500/30 border-l-2"
                    >
                       <div className="flex justify-between items-start">
                          <div className="w-10 h-10 rounded-lg bg-zinc-900 border border-zinc-800 flex items-center justify-center text-xs font-black text-zinc-600 group-hover:border-blue-500/50 transition-colors">
                             {company.company_name[0]}
                          </div>
                          <span className={cn(
                            "px-2 py-0.5 rounded text-[7px] font-black uppercase tracking-tighter border",
                            company.compliance_status === "ACTIVE" ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-500" : "bg-rose-500/10 border-rose-500/20 text-rose-400"
                          )}>
                             {company.compliance_status}
                          </span>
                       </div>
                       <div>
                          <p className="text-sm font-black text-white group-hover:text-blue-400 transition-colors uppercase tracking-tight leading-tight">{company.company_name}</p>
                          <p className="text-[8px] font-bold text-zinc-700 uppercase tracking-widest mt-2">CIN: {company.cin}</p>
                       </div>
                       <div className="flex items-center justify-between pt-4 border-t border-zinc-900/50">
                          <div className="flex items-center gap-2 text-zinc-600">
                             <Briefcase size={10} />
                             <span className="text-[8px] font-black uppercase">{company.industry_category}</span>
                          </div>
                          <ChevronRight size={12} className="text-zinc-800 group-hover:text-blue-500" />
                       </div>
                    </div>
                 ))}
              </div>
           </div>
        )}

        {/* --- VIEW: SALES INTELLIGENCE (ENHANCED) --- */}
        {activeView === "SALES" && (
           <div className="space-y-12 animate-slide-up">
              <div className="bento-card p-12 bg-blue-600/5 border-blue-500/20 relative overflow-hidden group">
                 <div className="space-y-6 relative z-10">
                    <div className="flex items-center gap-4">
                       <div className="w-12 h-12 rounded-2xl bg-blue-600 flex items-center justify-center shadow-[0_0_30px_rgba(37,99,235,0.4)]">
                          <Megaphone className="w-6 h-6 text-white" />
                       </div>
                       <div>
                          <h3 className="text-2xl font-black uppercase italic tracking-tighter text-white">B2B Outreach Accelerator</h3>
                          <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-[0.4em] mt-2">Real-time Lead Enrichment & Gap Detection</p>
                       </div>
                    </div>
                    <p className="text-zinc-300 text-sm max-w-4xl leading-relaxed italic font-serif">
                       Analyzing the latest 2026 registration cycle. The following entities have been identified as high-value targets for digital expansion services due to their active status but lack of verified web architecture.
                    </p>
                 </div>
                 <Globe className="absolute -bottom-10 -right-10 w-64 h-64 text-blue-500/[0.03] animate-spin-slow" />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                 {outreachLeads?.map((lead: Company) => (
                    <div key={lead.cin} className="bento-card p-8 space-y-6 hover:border-blue-500/40 transition-all group bg-zinc-900/10 border-t-4 border-t-amber-500">
                       <div className="flex justify-between items-start">
                          <div className="flex flex-col gap-1">
                             <span className="text-[7px] font-black text-zinc-700 uppercase tracking-widest">Priority Service</span>
                             <div className="px-3 py-1 rounded bg-blue-500/10 border border-blue-500/20 text-blue-400 text-[9px] font-black uppercase tracking-widest flex items-center gap-2">
                                {lead.primary_service_need === "WEBSITE_DEV" ? <Code size={10} /> : <Megaphone size={10} />}
                                {lead.primary_service_need}
                             </div>
                          </div>
                          <div className="flex flex-col items-end">
                             <span className="text-[7px] font-black text-zinc-700 uppercase tracking-widest">Registry Date</span>
                             <span className="text-[10px] font-black text-amber-500 tabular-nums">{lead.incorporation_date}</span>
                          </div>
                       </div>
                       
                       <div className="space-y-2 pt-4">
                          <h4 className="text-xl font-black text-white uppercase tracking-tight leading-tight group-hover:text-blue-400 transition-colors">{lead.company_name}</h4>
                          <div className="flex items-center gap-2">
                             <Briefcase size={10} className="text-zinc-700" />
                             <p className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest">{lead.industry_category}</p>
                          </div>
                       </div>

                       <div className="grid grid-cols-2 gap-4 py-6 border-y border-zinc-900 bg-black/20 px-4 rounded-xl">
                          <div className="space-y-1">
                             <span className="text-[7px] font-black text-zinc-700 uppercase">Digi_Void</span>
                             <p className={cn("text-sm font-black italic tabular-nums", lead.digital_presence_score < 20 ? "text-rose-500" : "text-amber-500")}>
                                {100 - lead.digital_presence_score}% GAP
                             </p>
                          </div>
                          <div className="space-y-1">
                             <span className="text-[7px] font-black text-zinc-700 uppercase">Auth_Capital</span>
                             <p className="text-sm font-black text-zinc-300 tabular-nums tracking-tighter">₹{lead.authorized_capital?.toLocaleString()}</p>
                          </div>
                       </div>

                       <div className="space-y-3">
                          <button 
                             onClick={() => selectCompany(lead.company_name)}
                             className="w-full py-4 rounded-xl bg-white text-black text-[10px] font-black uppercase tracking-[0.2em] hover:bg-zinc-200 transition-all flex items-center justify-center gap-2 shadow-2xl"
                          >
                             <Search size={14} /> DEEP_ENRICH_LEAD
                          </button>
                          <a 
                             href={`https://www.google.com/maps/search/?api=1&query=${lead.latitude},${lead.longitude}`}
                             target="_blank"
                             className="w-full py-4 rounded-xl bg-zinc-900 border border-zinc-800 text-[10px] font-black text-blue-500 uppercase tracking-[0.2em] hover:text-white hover:bg-zinc-800 transition-all flex items-center justify-center gap-2"
                          >
                             <MapIcon size={14} /> VERIFY_LOCATION
                          </a>
                       </div>
                    </div>
                 ))}
              </div>
           </div>
        )}

        {/* --- VIEW: RECENT (Existing style) --- */}
        {activeView === "RECENT" && (
           <div className="bento-card p-0 overflow-hidden animate-slide-up">
              <div className="p-8 border-b border-zinc-900 bg-zinc-900/20 flex items-center gap-3">
                 <Clock className="w-5 h-5 text-amber-500" />
                 <h3 className="text-[11px] font-black uppercase tracking-[0.4em] text-zinc-400 italic">May 2026 Cycle: Recently Verified Incorporations</h3>
              </div>
              <div className="overflow-x-auto">
                 <table className="w-full text-left text-[11px]">
                    <thead className="bg-black text-zinc-600 uppercase font-black tracking-tighter tabular-nums border-b border-zinc-900">
                       <tr>
                          <th className="px-8 py-5">Company_Identity</th>
                          <th className="px-8 py-5">Registration_Date</th>
                          <th className="px-8 py-5">Sector_Vertical</th>
                          <th className="px-8 py-5">Regional_Hub</th>
                          <th className="px-8 py-5 text-right">Action</th>
                       </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-900/50">
                       {recent?.map((company: Company) => (
                          <tr key={company.cin} className="hover:bg-blue-500/[0.02] group transition-all">
                             <td className="px-8 py-6">
                                <p className="font-black text-white uppercase tracking-tight">{company.company_name}</p>
                                <p className="text-[8px] text-zinc-700 font-bold tracking-widest mt-1">CIN: {company.cin}</p>
                             </td>
                             <td className="px-8 py-6 font-mono text-blue-400 font-bold">{company.incorporation_date}</td>
                             <td className="px-8 py-6 text-zinc-500 font-bold uppercase tracking-widest">{company.industry_category}</td>
                             <td className="px-8 py-6 text-zinc-600 font-medium italic">{company.registered_address.split(',')[0]}</td>
                             <td className="px-8 py-6 text-right">
                                <button 
                                   onClick={() => selectCompany(company.company_name)}
                                   className="px-4 py-2 rounded-lg bg-zinc-900 border border-zinc-800 text-[8px] font-black text-zinc-400 uppercase tracking-widest hover:text-white hover:border-blue-500/50 transition-all"
                                >
                                   DEEP_SCAN
                                </button>
                             </td>
                          </tr>
                       ))}
                    </tbody>
                 </table>
              </div>
           </div>
        )}

      </main>
    </div>
  );
}

function InfoItem({ icon, label, value }: { icon: React.ReactNode, label: string, value: string }) {
   return (
      <div className="space-y-4 group">
         <div className="flex items-center gap-2">
            <div className="text-zinc-600 group-hover:text-amber-500 transition-colors">{icon}</div>
            <span className="text-[9px] font-black text-zinc-700 uppercase tracking-widest">{label}</span>
         </div>
         <p className="text-xs font-black text-zinc-300 uppercase leading-relaxed tracking-tight">{value}</p>
      </div>
   );
}

function RiskPoint({ label, status, color }: { label: string, status: string, color: string }) {
   return (
      <div className="flex justify-between items-center">
         <span className="text-[8px] font-black text-zinc-600 uppercase tracking-widest">{label}</span>
         <span className={cn("text-[9px] font-black tracking-widest", color)}>{status}</span>
      </div>
   );
}
