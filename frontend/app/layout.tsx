import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Sidebar } from "@/components/sidebar";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "AI BI Analyst",
  description: "Data-to-Insight pipeline powered by Pandas + Ollama",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${inter.className} bg-zinc-950 text-zinc-50 antialiased selection:bg-blue-500/30 overflow-hidden`}>
        <div className="flex h-screen w-screen overflow-hidden">
           {/* Primary Navigation Sidebar */}
           <Sidebar />
           
           {/* Main Workspace Area */}
           <div className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
              {children}
              
              {/* Decorative Global Background Layers */}
              <div className="fixed inset-0 -z-50 pointer-events-none opacity-20">
                 <div className="absolute top-0 right-0 w-[1000px] h-[1000px] bg-blue-600/5 blur-[250px] rounded-full" />
                 <div className="absolute bottom-0 left-0 w-[800px] h-[800px] bg-emerald-600/5 blur-[200px] rounded-full" />
              </div>
           </div>
        </div>
      </body>
    </html>
  );
}
