"use client";

import { useState, useRef, useEffect } from "react";
import { sendMessage } from "@/lib/api";
import { cn } from "@/lib/utils";

interface Message {
  role: "user" | "ai";
  content: string;
  image?: string;
}

export function ChatInterface({ sessionId }: { sessionId: string }) {
  const [messages, setMessages] = useState<Message[]>([
    { role: "ai", content: "I am ready. Ask me anything about this dataset or ask me to draw a chart." }
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMsg = input.trim();
    setInput("");
    setMessages((prev) => [...prev, { role: "user", content: userMsg }]);
    setIsLoading(true);

    try {
      const res = await sendMessage(sessionId, userMsg);
      setMessages((prev) => [...prev, { role: "ai", content: res.answer, image: res.image_base64 }]);
    } catch (err: any) {
      setMessages((prev) => [...prev, { role: "ai", content: `Error: ${err.message}` }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-[500px] bento-card border border-zinc-800 bg-zinc-950/50 relative overflow-hidden">
      {/* Header */}
      <div className="h-12 border-b border-zinc-800 bg-zinc-900/50 flex items-center px-4 justify-between shrink-0">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.8)] animate-pulse" />
          <h3 className="text-xs font-bold text-zinc-300 uppercase tracking-widest">Conversational Data</h3>
        </div>
        <span className="text-[9px] text-zinc-500 font-mono tracking-tighter">OLLAMA // LLAMA3</span>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg, i) => (
          <div 
            key={i} 
            className={cn(
              "flex w-full",
              msg.role === "user" ? "justify-end" : "justify-start"
            )}
          >
            <div 
              className={cn(
                "max-w-[85%] rounded-lg px-4 py-3 text-sm leading-relaxed",
                msg.role === "user" 
                  ? "bg-white text-black font-medium" 
                  : "bg-zinc-900 border border-zinc-800 text-zinc-300 font-serif flex flex-col gap-3"
              )}
            >
              <span>{msg.content}</span>
              {msg.image && (
                <div className="mt-2 bg-white p-2 rounded-md shadow-inner overflow-hidden">
                   <img src={`data:image/png;base64,${msg.image}`} alt="Generated Chart" className="max-w-full h-auto rounded" />
                </div>
              )}
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start w-full">
            <div className="max-w-[85%] rounded-lg px-4 py-4 bg-zinc-900 border border-zinc-800 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-zinc-500 animate-bounce" style={{ animationDelay: '0ms' }} />
              <span className="w-1.5 h-1.5 rounded-full bg-zinc-500 animate-bounce" style={{ animationDelay: '150ms' }} />
              <span className="w-1.5 h-1.5 rounded-full bg-zinc-500 animate-bounce" style={{ animationDelay: '300ms' }} />
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <form onSubmit={handleSubmit} className="p-3 bg-zinc-900/80 border-t border-zinc-800 shrink-0">
        <div className="relative flex items-center">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask a question or request a chart..."
            className="w-full bg-zinc-950 border border-zinc-800 rounded-md py-2.5 pl-4 pr-10 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all"
            disabled={isLoading}
          />
          <button 
            type="submit" 
            disabled={!input.trim() || isLoading}
            className="absolute right-2 p-1.5 rounded text-zinc-400 hover:text-white hover:bg-zinc-800 disabled:opacity-50 disabled:hover:bg-transparent disabled:hover:text-zinc-400 transition-colors"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
               <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 12h14M12 5l7 7-7 7" />
            </svg>
          </button>
        </div>
        <p className="text-[9px] text-zinc-600 text-center mt-2 uppercase tracking-widest">Natural language is converted to Python and Visuals</p>
      </form>
    </div>
  );
}