"use client";

import { useState } from "react";
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis, CartesianGrid, LineChart, Line } from "recharts";

export function RevenueChart({ data, kpis }: { data: { period: string; revenue: number }[], kpis: any }) {
  const [chartType, setChartType] = useState<"bar" | "line">("bar");

  const formatCurrency = (val: number) =>
    new Intl.NumberFormat(kpis?.locale || "en-US", { 
      style: "currency", 
      currency: kpis?.currency_code || "USD", 
      notation: "compact" 
    }).format(val);

  return (
    <div className="w-full h-full flex flex-col min-h-[400px]">
      <div className="flex items-center justify-between mb-10">
        <div>
          <h3 className="text-xl font-bold tracking-tight text-white uppercase italic">Revenue Analysis</h3>
          <p className="text-[10px] text-zinc-500 mt-1 uppercase tracking-widest font-bold">Gross Volume Velocity Breakdown</p>
        </div>
        <div className="flex bg-zinc-950 rounded-lg p-1 border border-zinc-800 shadow-inner">
          <button
            onClick={() => setChartType("bar")}
            className={`px-4 py-1.5 text-[9px] font-black uppercase tracking-widest rounded-md transition-all ${chartType === "bar" ? "bg-zinc-800 text-white shadow-lg" : "text-zinc-600 hover:text-zinc-400"}`}
          >
            Bars
          </button>
          <button
            onClick={() => setChartType("line")}
            className={`px-4 py-1.5 text-[9px] font-black uppercase tracking-widest rounded-md transition-all ${chartType === "line" ? "bg-zinc-800 text-white shadow-lg" : "text-zinc-600 hover:text-zinc-400"}`}
          >
            Line
          </button>
        </div>
      </div>
      
      <div className="flex-1 w-full h-full min-h-[320px]">
        <ResponsiveContainer width="100%" height={320}>
          {chartType === "bar" ? (
            <BarChart data={data} margin={{ top: 0, right: 0, left: -25, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
              <XAxis dataKey="period" stroke="#52525b" fontSize={10} tickLine={false} axisLine={false} tickMargin={12} fontVariant="tabular-nums" />
              <YAxis stroke="#52525b" fontSize={10} tickLine={false} axisLine={false} tickFormatter={(v) => formatCurrency(v)} />
              <Tooltip 
                cursor={{ fill: 'white', opacity: 0.04 }}
                contentStyle={{ backgroundColor: '#09090b', border: '1px solid #27272a', borderRadius: '8px', padding: '12px', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.5)' }}
                itemStyle={{ color: '#3b82f6', fontWeight: '800', fontSize: '12px' }}
                labelStyle={{ color: '#71717a', marginBottom: '6px', textTransform: 'uppercase', fontSize: '9px', fontWeight: 'bold', letterSpacing: '0.1em' }}
                formatter={(val: number) => [formatCurrency(val), "REVENUE"]}
              />
              <Bar dataKey="revenue" fill="#3b82f6" radius={[2, 2, 0, 0]} animationDuration={1500} />
            </BarChart>
          ) : (
            <LineChart data={data} margin={{ top: 0, right: 0, left: -25, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
              <XAxis dataKey="period" stroke="#52525b" fontSize={10} tickLine={false} axisLine={false} tickMargin={12} fontVariant="tabular-nums" />
              <YAxis stroke="#52525b" fontSize={10} tickLine={false} axisLine={false} tickFormatter={(v) => formatCurrency(v)} />
              <Tooltip 
                contentStyle={{ backgroundColor: '#09090b', border: '1px solid #27272a', borderRadius: '8px', padding: '12px', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.5)' }}
                itemStyle={{ color: '#3b82f6', fontWeight: '800', fontSize: '12px' }}
                labelStyle={{ color: '#71717a', marginBottom: '6px', textTransform: 'uppercase', fontSize: '9px', fontWeight: 'bold', letterSpacing: '0.1em' }}
                formatter={(val: number) => [formatCurrency(val), "REVENUE"]}
              />
              <Line type="monotone" dataKey="revenue" stroke="#3b82f6" strokeWidth={3} dot={{ r: 4, fill: '#3b82f6', strokeWidth: 0 }} activeDot={{ r: 6, strokeWidth: 0 }} animationDuration={1500} />
            </LineChart>
          )}
        </ResponsiveContainer>
      </div>
    </div>
  );
}