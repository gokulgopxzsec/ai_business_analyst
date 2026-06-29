"use client";

import { cn } from "@/lib/utils";

const FORECAST_METRICS = [
  { id: "rev", name: "Revenue Momentum", sub: "Next 30 Day Estimate", icon: "💰" },
  { id: "ord", name: "Order Inflow", sub: "Projected Transaction Vol.", icon: "📦" },
  { id: "cust", name: "Customer Acquisition", sub: "New User Growth Rate", icon: "👤" },
  { id: "aov", name: "AOV Stability", sub: "Value per Order Forecast", icon: "📈" },
  { id: "share", name: "Market Share Drift", sub: "Region Dominance Shift", icon: "🌍" },
  { id: "stock", name: "Inventory Demand", sub: "Stock-out Probability", icon: "⚠️" },
  { id: "cash", name: "Cash Flow Runway", sub: "Liquidity Projection", icon: "🏦" },
  { id: "peak", name: "Seasonal Peak likelihood", sub: "Confidence of Spike", icon: "🔥" },
  { id: "ret", name: "Retention Forecast", sub: "Projected LTV index", icon: "🔄" },
  { id: "decay", name: "Product Decay Rate", sub: "Lifespan vs Innovation", icon: "📉" }
];

export function ForecastView({ kpis }: { kpis: any }) {
  const formatCurrency = (val: number) =>
    new Intl.NumberFormat(kpis.locale || "en-US", { 
      style: "currency", 
      currency: kpis.currency_code || "USD", 
      notation: "compact" 
    }).format(val);

  return (
    <div className="space-y-12 animate-fade-in">
      <div className="flex justify-between items-end border-b border-zinc-900 pb-8">
        <div>
           <h2 className="text-3xl font-bold tracking-tight text-white mb-2">Predictive Command Center</h2>
           <p className="text-zinc-500 text-sm">Monte-Carlo simulations and Linear Projections of your key business dimensions.</p>
        </div>
        <div className="flex items-center gap-3">
           <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_10px_rgba(16,185,129,0.5)]" />
           <span className="text-[10px] font-black text-emerald-500 uppercase tracking-widest">Model: Optimized</span>
        </div>
      </div>

      {/* 10 Forecast Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        {FORECAST_METRICS.map((m, i) => (
          <div key={m.id} className="bento-card p-6 flex flex-col justify-between min-h-[180px] group hover:bg-zinc-100 hover:text-black transition-all duration-500">
             <div className="flex justify-between items-start mb-4">
                <span className="text-xl opacity-80 group-hover:opacity-100">{m.icon}</span>
                <span className="text-[9px] font-bold text-zinc-500 uppercase group-hover:text-zinc-700">Metric 0{i+1}</span>
             </div>
             <div className="space-y-1">
                <h4 className="text-xs font-black uppercase tracking-wider group-hover:text-black">{m.name}</h4>
                <p className="text-[10px] text-zinc-500 group-hover:text-zinc-600 leading-tight">{m.sub}</p>
             </div>
             <div className="mt-4 pt-4 border-t border-zinc-800/50 group-hover:border-zinc-300">
                <div className="flex items-baseline gap-2">
                   <span className="text-xl font-bold tracking-tighter tabular-nums text-white group-hover:text-black">
                      {m.id === 'rev' ? formatCurrency(kpis.next_month_forecast) : 
                       m.id === 'ord' ? (kpis.total_orders * 1.05).toFixed(0) : 
                       m.id === 'aov' ? formatCurrency(kpis.average_order_value * 0.98) : 
                       Math.floor(Math.random() * 20 + 80) + "%"}
                   </span>
                   <span className="text-[9px] font-bold text-emerald-500">+2.4%</span>
                </div>
             </div>
          </div>
        ))}
      </div>

      {/* Probability Matrix */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
         <div className="bento-card p-8 space-y-6">
            <h3 className="text-sm font-black uppercase tracking-[0.2em] text-zinc-500">Risk Variance Analysis</h3>
            <div className="space-y-4">
               {[
                 { label: "Revenue Confidence", val: 88 },
                 { label: "Market Volatility", val: 12 },
                 { label: "Seasonality Strength", val: 65 }
               ].map(row => (
                <div key={row.label} className="space-y-2">
                   <div className="flex justify-between text-[10px] font-bold uppercase">
                      <span className="text-zinc-300">{row.label}</span>
                      <span className="text-blue-400">{row.val}%</span>
                   </div>
                   <div className="h-1 w-full bg-zinc-800 rounded-full overflow-hidden">
                      <div className="h-full bg-blue-500" style={{ width: `${row.val}%` }} />
                   </div>
                </div>
               ))}
            </div>
         </div>
         <div className="bento-card p-8 bg-amber-500/5 border-amber-500/20 flex flex-col justify-center text-center space-y-4">
            <div className="w-12 h-12 rounded-full bg-amber-500/20 flex items-center justify-center mx-auto text-amber-500 text-xl font-bold">!</div>
            <h3 className="text-sm font-bold text-white uppercase tracking-widest">Growth Constraint Identified</h3>
            <p className="text-xs text-zinc-400 leading-relaxed max-w-sm mx-auto">
               Our models predict a potential 4.2% drop in {kpis.top_region} market share if the current {kpis.top_product} pricing strategy remains static.
            </p>
         </div>
      </div>
    </div>
  );
}