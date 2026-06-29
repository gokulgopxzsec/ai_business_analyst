"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { 
  LayoutDashboard, 
  Database, 
  LineChart, 
  TableProperties, 
  BrainCircuit, 
  Newspaper, 
  Terminal, 
  Compass,
  Zap,
  Activity,
  Menu,
  X,
  ShieldCheck,
  ChevronLeft,
  ChevronRight,
  Command,
  DatabaseZap
} from "lucide-react";
import { useState, useEffect } from "react";

const NAV_GROUPS = [
  {
    label: "Core Analytics",
    links: [
      { href: "/", label: "Dashboard", icon: LayoutDashboard, color: "text-zinc-400" },
      { href: "/msme-tracker", label: "MSME Tracker", icon: Database, color: "text-emerald-500" },
    ]
  },
  {
    label: "Financial Markets",
    links: [
      { href: "/markets", label: "Markets Hub", icon: LineChart, color: "text-blue-500" },
      { href: "/screener", label: "Stock Screener", icon: TableProperties, color: "text-purple-500" },
      { href: "/command-center", label: "Command Center", icon: Terminal, color: "text-amber-500" },
    ]
  },
  {
    label: "Neural Intelligence",
    links: [
      { href: "/prediction", label: "Neural Predictor", icon: BrainCircuit, color: "text-blue-500" },
      { href: "/news", label: "News Sentiment", icon: Newspaper, color: "text-emerald-500" },
      { href: "/explorer", label: "Opportunity Explorer", icon: Compass, color: "text-blue-500" },
      { href: "/corporate", label: "Corporate Intel", icon: ShieldCheck, color: "text-amber-500" },
      { href: "/strategy", label: "Strategy Simulator", icon: Zap, color: "text-blue-400" },
    ]
  },
  {
    label: "System Orchestration",
    links: [
      { href: "/harvester", label: "Data Harvester", icon: DatabaseZap, color: "text-blue-500" },
    ]
  }
];

export function Sidebar() {
  const pathname = usePathname();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  // Sync state with local storage to persist user preference
  useEffect(() => {
    const saved = localStorage.getItem("sidebar_collapsed");
    if (saved) setIsCollapsed(JSON.parse(saved));
  }, []);

  const toggleSidebar = () => {
    const newState = !isCollapsed;
    setIsCollapsed(newState);
    localStorage.setItem("sidebar_collapsed", JSON.stringify(newState));
  };

  return (
    <>
      {/* Mobile Toggle Button */}
      <button 
        onClick={() => setIsMobileOpen(!isMobileOpen)}
        className="fixed bottom-6 right-6 z-[60] lg:hidden w-14 h-14 rounded-full bg-blue-600 flex items-center justify-center shadow-[0_0_20px_rgba(37,99,235,0.4)] text-white animate-pulse"
      >
        {isMobileOpen ? <X size={24} /> : <Menu size={24} />}
      </button>

      <aside className={cn(
        "relative h-screen bg-zinc-950 border-r border-zinc-900 transition-all duration-500 ease-in-out z-50 flex flex-col shadow-2xl shrink-0",
        isCollapsed ? "w-20" : "w-72",
        isMobileOpen ? "fixed inset-y-0 left-0 translate-x-0" : "lg:translate-x-0 -translate-x-full"
      )}>
        
        {/* Toggle Controller - The "Elegant Glowing Button" */}
        <button 
          onClick={toggleSidebar}
          className="absolute -right-3 top-24 w-6 h-6 rounded-full bg-zinc-950 border border-zinc-800 flex items-center justify-center z-[60] group hover:border-emerald-500/50 transition-all shadow-xl"
        >
           <div className="absolute inset-0 rounded-full bg-emerald-500/20 blur-md opacity-0 group-hover:opacity-100 transition-opacity" />
           {isCollapsed ? (
             <ChevronRight size={12} className="text-zinc-500 group-hover:text-emerald-400" />
           ) : (
             <ChevronLeft size={12} className="text-zinc-500 group-hover:text-emerald-400" />
           )}
        </button>

        {/* Logo Area */}
        <div className={cn(
          "h-20 flex items-center border-b border-zinc-900/50 bg-black/20 overflow-hidden transition-all duration-500",
          isCollapsed ? "px-6" : "px-8"
        )}>
          <div className="min-w-[32px] w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center font-black text-white text-xs shadow-[0_0_20px_rgba(37,99,235,0.4)] uppercase shrink-0">BI</div>
          {!isCollapsed && (
            <div className="ml-3 flex flex-col animate-in fade-in slide-in-from-left-2 duration-500">
              <span className="font-black tracking-tighter text-sm uppercase text-white whitespace-nowrap">Market_Pro.OS</span>
              <span className="text-[8px] font-bold text-zinc-600 uppercase tracking-widest leading-none mt-1">Sovereign_Terminal</span>
            </div>
          )}
        </div>

        {/* Navigation Groups */}
        <div className="flex-1 overflow-y-auto py-8 px-4 space-y-10 custom-scrollbar overflow-x-hidden">
          {NAV_GROUPS.map((group) => (
            <div key={group.label} className="space-y-3">
              {!isCollapsed && (
                <h4 className="px-4 text-[9px] font-black uppercase tracking-[0.4em] text-zinc-700 italic animate-in fade-in duration-700">{group.label}</h4>
              )}
              <div className="space-y-1">
                {group.links.map((link) => {
                  const isActive = pathname === link.href;
                  return (
                    <Link 
                      key={link.href}
                      href={link.href}
                      title={isCollapsed ? link.label : ""}
                      className={cn(
                        "group flex items-center px-4 py-3 rounded-xl transition-all duration-300 relative overflow-hidden",
                        isActive 
                          ? "bg-zinc-900/50 border border-zinc-800 text-white shadow-inner" 
                          : "text-zinc-500 hover:text-zinc-200 hover:bg-zinc-900/30",
                        isCollapsed ? "justify-center" : "gap-3"
                      )}
                    >
                      <link.icon className={cn(
                        "w-4 h-4 transition-all group-hover:scale-110 shrink-0",
                        isActive ? link.color : "text-zinc-600"
                      )} />
                      
                      {!isCollapsed && (
                        <span className="text-[10px] font-black uppercase tracking-[0.2em] whitespace-nowrap animate-in fade-in slide-in-from-left-2 duration-500">{link.label}</span>
                      )}
                      
                      {isActive && !isCollapsed && (
                         <div className={cn("absolute right-0 top-1/2 -translate-y-1/2 h-4 w-1 rounded-l-full", link.color.replace('text', 'bg'))} />
                      )}

                      {/* Tooltip for collapsed mode */}
                      {isCollapsed && (
                         <div className="absolute left-16 px-3 py-1.5 bg-zinc-900 border border-zinc-800 rounded-md text-[10px] font-black text-white uppercase tracking-widest opacity-0 group-hover:opacity-100 translate-x-2 group-hover:translate-x-0 transition-all pointer-events-none z-[100] whitespace-nowrap shadow-2xl border-l-2 border-l-emerald-500">
                            {link.label}
                         </div>
                      )}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {/* Footer Meta */}
        <div className="p-6 border-t border-zinc-900 bg-black/10">
           {isCollapsed ? (
              <div className="flex flex-col items-center gap-4">
                 <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_10px_rgba(16,185,129,0.5)]" />
                 <div className="w-px h-8 bg-zinc-900" />
                 <span className="text-[10px] font-black text-zinc-800 vertical-text uppercase tracking-widest">SVRGN</span>
              </div>
           ) : (
              <div className="bg-zinc-900/50 rounded-xl p-4 border border-zinc-800 space-y-3 animate-in fade-in duration-700">
                <div className="flex justify-between items-center">
                   <span className="text-[8px] font-black text-zinc-600 uppercase tracking-widest">Network Status</span>
                   <div className="flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                      <span className="text-[8px] font-black text-emerald-500 uppercase">SYNC_OK</span>
                   </div>
                </div>
                <div className="h-px bg-zinc-800 w-full" />
                <div className="flex justify-between items-center">
                   <span className="text-[8px] font-black text-zinc-600 uppercase tracking-widest">Kernel_Ver</span>
                   <span className="text-[9px] font-black text-zinc-400 tabular-nums">1.0.8_ALPHA</span>
                </div>
             </div>
           )}
        </div>
      </aside>

      {/* Backdrop for mobile */}
      {isMobileOpen && (
        <div 
          onClick={() => setIsMobileOpen(false)}
          className="fixed inset-0 bg-black/80 backdrop-blur-sm z-40 lg:hidden"
        />
      )}
    </>
  );
}
