"use client";

import { KPIData } from "@/lib/types";
import { cn } from "@/lib/utils";

export function KPIBanner({ kpis }: { kpis: KPIData }) {
  const formatCurrency = (val: number) =>
    new Intl.NumberFormat(kpis.locale || "en-US", { 
      style: "currency", 
      currency: kpis.currency_code || "USD", 
      notation: "compact" 
    }).format(val);

  const formatNumber = (val: number) =>
    new Intl.NumberFormat(kpis.locale || "en-US", { notation: "compact" }).format(val);

  return (
    <div className="space-y-8">
      {/* 1. Financial Performance */}
      <section>
        <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-zinc-600 mb-4 ml-1">Financial Performance</h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <MetricCard title="Gross Revenue" value={formatCurrency(kpis.total_revenue)} sub="Total Sales" />
          <MetricCard title="Average Ticket" value={formatCurrency(kpis.average_order_value)} sub="Per Transaction" />
          <MetricCard title="Top Market" value={kpis.top_region} sub="Dominant Region" isText />
          <MetricCard title="Momentum" value={`${kpis.revenue_growth_rate >= 0 ? '+' : ''}${kpis.revenue_growth_rate.toFixed(1)}%`} sub="Period Delta" trend={kpis.revenue_growth_rate >= 0 ? 'up' : 'down'} />
        </div>
      </section>

      {/* 2. Operational Efficiency */}
      <section>
        <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-zinc-600 mb-4 ml-1">Operational Efficiency</h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <MetricCard title="Transaction Vol" value={formatNumber(kpis.total_orders)} sub="Unique Orders" />
          <MetricCard title="Unit Volume" value={formatNumber(kpis.total_quantity)} sub="Items Moved" />
          <MetricCard title="Order Velocity" value={`${kpis.order_velocity.toFixed(1)}`} sub="Orders / Day" />
          <MetricCard title="Top Product" value={kpis.top_product} sub="Best Seller" isText />
        </div>
      </section>

      {/* 3. Diagnostic & Scientific */}
      <section>
        <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-zinc-600 mb-4 ml-1">Scientific Insights</h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <MetricCard title="Price Volatility" value={formatCurrency(kpis.std_dev_price)} sub="Standard Deviation" />
          <MetricCard title="Smart Forecast" value={formatCurrency(kpis.next_month_forecast)} sub="Next Month Est." isGold />
          <MetricCard title="Risk Level" value={kpis.anomalies.length > 0 ? "ATTENTION" : "STABLE"} sub={`${kpis.anomalies.length} Flagged`} trend={kpis.anomalies.length > 0 ? 'down' : 'up'} />
          <MetricCard title="Horizon" value={`${kpis.period_end}`} sub="Analysis Cut-off" isText />
        </div>
      </section>
    </div>
  );
}

function MetricCard({ title, value, sub, trend, isText, isGold }: any) {
  return (
    <div className={cn(
      "bento-card p-5 group relative",
      isGold && "border-amber-500/30 bg-amber-500/5"
    )}>
      <div className="flex justify-between items-start mb-3">
        <span className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest">{title}</span>
        {trend && (
          <span className={cn("text-[9px] font-black", trend === 'up' ? 'text-emerald-500' : 'text-rose-500')}>
            {trend === 'up' ? '↑' : '↓'}
          </span>
        )}
      </div>
      <div className="space-y-1">
        <p className={cn(
           "font-bold tracking-tighter tabular-nums truncate",
           isText ? "text-lg text-zinc-200" : "text-2xl text-white",
           isGold && "text-amber-400"
        )}>
          {value}
        </p>
        <p className="text-[10px] text-zinc-600 font-medium uppercase tracking-tighter">{sub}</p>
      </div>
    </div>
  );
}