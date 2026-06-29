"use client";

import { Bar, BarChart, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis, CartesianGrid, Cell, PieChart, Pie, Legend } from "recharts";

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4'];

export function AdvancedCharts({ kpis }: { kpis: any }) {
  const formatCurrency = (val: number) =>
    new Intl.NumberFormat(kpis.locale || "en-US", { 
      style: "currency", 
      currency: kpis.currency_code || "USD", 
      notation: "compact" 
    }).format(val);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* 1. Main Trend + Forecast */}
      <div className="bento-card p-6 lg:col-span-2">
        <div className="flex justify-between items-center mb-6">
           <h3 className="text-sm font-bold uppercase tracking-widest text-zinc-100">Revenue Trend & Projection</h3>
           <div className="text-[10px] bg-blue-500/10 text-blue-400 px-2 py-1 rounded border border-blue-500/20 font-bold">
              Forecast: {formatCurrency(kpis.next_month_forecast)}
           </div>
        </div>
        <div className="h-[300px]">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={kpis.revenue_by_period}>
              <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
              <XAxis dataKey="period" stroke="#52525b" fontSize={10} tickLine={false} axisLine={false} />
              <YAxis stroke="#52525b" fontSize={10} tickLine={false} axisLine={false} tickFormatter={(v) => `$${v/1000}k`} />
              <Tooltip 
                contentStyle={{ backgroundColor: '#09090b', border: '1px solid #27272a' }}
                itemStyle={{ color: '#fff' }}
              />
              <Line type="monotone" dataKey="revenue" stroke="#3b82f6" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* 2. Regional Distribution */}
      <div className="bento-card p-6">
        <h3 className="text-sm font-bold uppercase tracking-widest text-zinc-100 mb-6">Market Share by Region</h3>
        <div className="h-[250px]">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={kpis.revenue_by_region}
                dataKey="revenue"
                nameKey={Object.keys(kpis.revenue_by_region[0] || {}).find(k => k !== 'revenue')}
                cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={5}
              >
                {kpis.revenue_by_region.map((entry: any, index: number) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend verticalAlign="bottom" height={36} wrapperStyle={{ fontSize: '10px' }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* 3. Top Products Ranking */}
      <div className="bento-card p-6">
        <h3 className="text-sm font-bold uppercase tracking-widest text-zinc-100 mb-6">Top Performing Products</h3>
        <div className="space-y-4">
          {kpis.top_products_list.map((item: any, i: number) => {
             const key = Object.keys(item).find(k => k !== 'revenue') || 'product';
             return (
              <div key={i} className="flex items-center justify-between group">
                <div className="flex items-center gap-3">
                  <span className="text-xs font-bold text-zinc-600">0{i+1}</span>
                  <span className="text-xs text-zinc-300 truncate max-w-[150px] group-hover:text-white transition-colors">{item[key]}</span>
                </div>
                <span className="text-xs font-mono font-bold text-zinc-100">{formatCurrency(item.revenue)}</span>
              </div>
             )
          })}
        </div>
        <div className="mt-8 pt-6 border-t border-zinc-800">
           <h4 className="text-[10px] font-bold text-zinc-500 uppercase mb-4">Underperforming Bottom 3</h4>
           <div className="space-y-2 opacity-50">
             {kpis.worst_products_list.slice(0, 3).map((item: any, i: number) => {
                const key = Object.keys(item).find(k => k !== 'revenue') || 'product';
                return (
                  <div key={i} className="flex justify-between text-[10px]">
                    <span className="truncate max-w-[120px]">{item[key]}</span>
                    <span>{formatCurrency(item.revenue)}</span>
                  </div>
                )
             })}
           </div>
        </div>
      </div>
    </div>
  );
}