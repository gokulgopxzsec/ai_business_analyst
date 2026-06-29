"use client";

import { useState } from "react";
import { Dropzone } from "@/components/dropzone";
import { KPIBanner } from "@/components/kpi-banner";
import { AdvancedCharts } from "@/components/advanced-charts";
import { RevenueChart } from "@/components/revenue-chart";
import { InsightPanel } from "@/components/insight-panel";
import { GenerateButton } from "@/components/generate-button";
import { DataTable } from "@/components/data-table";
import { ChatInterface } from "@/components/chat-interface";
import { AnomalyPanel } from "@/components/anomaly-panel";
import { ExplorerView } from "@/components/explorer-view";
import { ForecastView } from "@/components/forecast-view";
import { DataHubView } from "@/components/data-hub-view";
import { PlatformNav } from "@/components/platform-nav";
import { fetchAnalytics, createInsightStream, downloadPDFReport } from "@/lib/api";
import { cn } from "@/lib/utils";
import type { UploadResponse, AnalyticsResponse } from "@/lib/types";

type ViewTab = "DASHBOARD" | "EXPLORER" | "FORECASTS" | "DATA_HUB";

export default function Dashboard() {
  const [activeTab, setActiveTab] = useState<ViewTab>("DASHBOARD");
  const [upload, setUpload] = useState<UploadResponse | null>(null);
  const [analytics, setAnalytics] = useState<AnalyticsResponse | null>(null);
  const [insight, setInsight] = useState<string>("");
  const [streaming, setStreaming] = useState(false);
  const [loading, setLoading] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleUpload = async (data: UploadResponse) => {
    setLoading(true);
    setError(null);
    try {
      setUpload(data);
      const analyticsData = await fetchAnalytics(data.session_id);
      setAnalytics(analyticsData);
    } catch (err: any) {
      setError(err.message || "Failed to load analytics engine.");
      setUpload(null);
    } finally {
      setLoading(false);
    }
  };

  const handleGenerate = () => {
    if (!upload) return;
    setInsight("");
    setStreaming(true);
    createInsightStream(
      upload.session_id,
      (token) => setInsight((prev) => prev + token),
      () => setStreaming(false)
    );
  };

  const handleExport = async () => {
    if (!upload || !insight) return;
    setIsExporting(true);
    try {
      await downloadPDFReport(upload.session_id, insight);
    } catch (err: any) {
      console.error(err);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col min-h-0">
      <PlatformNav />

      {/* Sub-tab Navigation for Dashboard Context */}
      {upload && (
        <div className="h-10 bg-zinc-900/20 border-b border-zinc-900 px-6 flex items-center gap-6">
           {(["DASHBOARD", "EXPLORER", "FORECASTS", "DATA_HUB"] as ViewTab[]).map(tab => (
             <button 
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={cn(
                  "text-[9px] font-bold tracking-[0.2em] transition-all uppercase h-full border-b-2 flex items-center",
                  activeTab === tab ? "text-blue-400 border-blue-500" : "text-zinc-600 border-transparent hover:text-zinc-400"
                )}
             >
               {tab.replace('_', ' ')}
             </button>
           ))}
        </div>
      )}

      <main className="flex-1 overflow-y-auto p-6 md:p-8 max-w-[1600px] mx-auto w-full custom-scrollbar">
        {!upload ? (
          <div className="max-w-xl mx-auto pt-32 flex flex-col items-center text-center">
             <div className="w-12 h-12 bg-blue-600/10 border border-blue-500/20 rounded-2xl flex items-center justify-center mb-8 shadow-2xl">
                <DatabaseZap className="w-6 h-6 text-blue-500" />
             </div>
             <h1 className="text-5xl font-black italic tracking-tighter text-white uppercase leading-none">BI <span className="text-zinc-800 font-normal underline decoration-blue-500 decoration-4 underline-offset-8">Analyst</span></h1>
             <p className="text-zinc-500 text-[10px] font-black uppercase tracking-[0.4em] mt-8 opacity-70">Unified Intelligence Infrastructure</p>
            
            <div className="w-full mt-16">
              <Dropzone onUploadSuccess={handleUpload} loading={loading} />
            </div>
          </div>
        ) : (
          <div className="animate-fade-in space-y-12 pb-20">
            {activeTab === "DASHBOARD" && analytics && (
              <>
                <div className="flex justify-between items-end border-b border-zinc-900 pb-8">
                  <div>
                      <h2 className="text-2xl font-black italic tracking-tighter text-white uppercase">Analytical <span className="text-zinc-800 font-normal underline decoration-blue-500">Executive_Brief</span></h2>
                      <div className="flex items-center gap-4 text-[9px] font-black text-zinc-600 uppercase tracking-[0.2em] mt-3">
                        <span className="flex items-center gap-1.5"><span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.4)]" />{upload.rows.toLocaleString()} Records</span>
                        <span>•</span>
                        <span>Session: {upload.session_id.slice(0, 8)}</span>
                        <span>•</span>
                        <button onClick={() => window.location.reload()} className="text-zinc-500 hover:text-white transition-colors underline underline-offset-4">Reset Workset</button>
                      </div>
                  </div>
                  <div className="flex gap-3">
                    <button 
                        onClick={handleExport}
                        disabled={isExporting || !insight}
                        className="h-10 px-8 rounded-lg bg-white text-black text-[9px] font-black uppercase tracking-[0.2em] hover:bg-zinc-200 transition-all flex items-center gap-2 disabled:opacity-50 shadow-2xl"
                    >
                        <ExternalLink className="w-3 h-3" /> {isExporting ? "Compiling..." : "Export Official Report"}
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-12 gap-8">
                  <div className="col-span-12 xl:col-span-8 space-y-12">
                    <KPIBanner kpis={analytics.kpis} />
                    <div className="pt-8 border-t border-zinc-900">
                      <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-zinc-700 mb-6 ml-1">Visualization Hub</h4>
                      <AdvancedCharts kpis={analytics.kpis} />
                    </div>

                    <div className="premium-card p-6 bg-zinc-900/20">
                       <RevenueChart data={analytics.chart_data} kpis={analytics.kpis} />
                    </div>
                    <div className="pt-8 border-t border-zinc-900">
                      <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-zinc-700 mb-6 ml-1">Ingestion Source Preview</h4>
                      <DataTable columns={upload.columns} data={upload.preview} />
                    </div>
                  </div>

                  <div className="col-span-12 xl:col-span-4 space-y-6">
                    <div className="sticky top-20 space-y-6">
                      <div className="bento-card p-8 bg-blue-600/5 border-blue-500/20 shadow-2xl overflow-hidden relative">
                        <div className="mb-8">
                          <GenerateButton onClick={handleGenerate} disabled={streaming} loading={streaming} />
                        </div>
                        {(insight || streaming) && (
                          <InsightPanel text={insight} streaming={streaming} />
                        )}
                        <div className="absolute top-0 right-0 p-2"><BrainCircuit className="w-12 h-12 text-blue-500/10" /></div>
                      </div>
                      {analytics.kpis.anomalies && analytics.kpis.anomalies.length > 0 && (
                        <AnomalyPanel anomalies={analytics.kpis.anomalies} />
                      )}
                      <ChatInterface sessionId={upload.session_id} />
                    </div>
                  </div>
                </div>
              </>
            )}

            {activeTab === "EXPLORER" && <ExplorerView />}
            
            {activeTab === "FORECASTS" && analytics && <ForecastView kpis={analytics.kpis} />}

            {activeTab === "DATA_HUB" && upload && <DataHubView upload={upload} />}
          </div>
        )}
      </main>
    </div>
  );
}

import { DatabaseZap, ExternalLink, BrainCircuit } from "lucide-react";
