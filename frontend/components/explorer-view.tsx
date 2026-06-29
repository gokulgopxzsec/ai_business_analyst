"use client";

import { cn } from "@/lib/utils";

const EXPLORER_PLUGINS = [
  { id: "pareto", name: "Pareto (80/20) Optimizer", desc: "Identify the 20% of products driving 80% of revenue.", category: "Strategy" },
  { id: "cohort", name: "Cohort Retention Tracker", desc: "Analyze customer behavior based on acquisition month.", category: "Operations" },
  { id: "churn", name: "Predictive Churn Scanner", desc: "Flag customers likely to stop ordering based on frequency.", category: "AI" },
  { id: "basket", name: "Market Basket Analysis", desc: "Discover products frequently bought together.", category: "Sales" },
  { id: "elasticity", name: "Price Elasticity Engine", desc: "Measure how price changes impact demand.", category: "Finance" },
  { id: "geo", name: "Geo-Spatial Heatmap", desc: "Visualize sales density across global coordinates.", category: "Visuals" },
  { id: "sentiment", name: "LLM Sentiment Audit", desc: "Scan review columns for customer emotional trends.", category: "AI" },
  { id: "unit", name: "Unit Economics (LTV/CAC)", desc: "Deep-dive into contribution margins per order.", category: "Finance" },
  { id: "tax", name: "Global Tax Estimator", desc: "Automated VAT/GST calculation per region.", category: "Finance" },
  { id: "lead", name: "Lead Time Bottlenecks", desc: "Identify delays in the order fulfillment cycle.", category: "Operations" },
  { id: "inventory", name: "Inventory Velocity", desc: "Speed of stock depletion per SKU.", category: "Operations" },
  { id: "ab", name: "A/B Test Statistical Evaluator", desc: "Measure significance between two data segments.", category: "Strategy" },
  { id: "quality", name: "Data Quality Auditor", desc: "Heatmap of missing or corrupt data points.", category: "Dev" },
  { id: "currency", name: "FX Multi-Currency Converter", desc: "Normalize all revenue into global currencies.", category: "Finance" },
  { id: "duplicate", name: "Transaction Deduplicator", desc: "Clean redundant entries from the dataset.", category: "Dev" },
  { id: "season", name: "Seasonality Index", desc: "Calculate weight of performance per month.", category: "Strategy" },
  { id: "script", name: "Python Script Sandbox", desc: "Run raw Python snippets against the active DF.", category: "AI" },
  { id: "social", name: "Social Proof Score", desc: "Correlate product ratings with revenue spikes.", category: "Sales" },
  { id: "rfm", name: "RFM Segmentation", desc: "Recency, Frequency, Monetary scoring engine.", category: "Strategy" },
  { id: "alert", name: "Smart Alert Webhooks", desc: "Trigger notifications when KPIs hit thresholds.", category: "Dev" }
];

export function ExplorerView() {
  return (
    <div className="space-y-10 animate-fade-in">
      <div className="flex justify-between items-end">
        <div>
           <h2 className="text-3xl font-bold tracking-tight text-white mb-2">Extension Marketplace</h2>
           <p className="text-zinc-500 text-sm">Enhance your analytical workbench with specialized logic modules.</p>
        </div>
        <div className="flex gap-2">
           <span className="px-2 py-1 rounded bg-blue-500/10 text-blue-400 text-[10px] font-bold border border-blue-500/20">20 AVAILABLE</span>
           <span className="px-2 py-1 rounded bg-zinc-800 text-zinc-400 text-[10px] font-bold border border-zinc-700">v1.2.0-STABLE</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        {EXPLORER_PLUGINS.map((plugin) => (
          <div key={plugin.id} className="bento-card p-5 group flex flex-col justify-between hover:border-blue-500/50 transition-all cursor-pointer">
            <div>
              <div className="flex justify-between items-start mb-4">
                <span className="text-[9px] font-black text-blue-500 uppercase tracking-[0.2em]">{plugin.category}</span>
                <div className="w-2 h-2 rounded-full bg-zinc-800 group-hover:bg-blue-500 transition-colors" />
              </div>
              <h4 className="text-sm font-bold text-white mb-2 group-hover:text-blue-400 transition-colors">{plugin.name}</h4>
              <p className="text-xs text-zinc-500 leading-relaxed">{plugin.desc}</p>
            </div>
            <div className="mt-6 pt-4 border-t border-zinc-800/50 flex justify-between items-center opacity-0 group-hover:opacity-100 transition-opacity">
               <span className="text-[10px] font-bold text-zinc-400">Status: Standby</span>
               <button className="text-[10px] font-black text-white uppercase tracking-widest bg-blue-600 px-3 py-1 rounded">Initialize</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}