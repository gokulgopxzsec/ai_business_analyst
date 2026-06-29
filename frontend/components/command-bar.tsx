"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";

interface CommandBarProps {
  onAsk: (query: string) => void;
  disabled?: boolean;
}

export function CommandBar({ onAsk, disabled }: CommandBarProps) {
  const [userInput, setUserInput] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!userInput.trim() || disabled) return;
    onAsk(userInput);
    setUserInput("");
  };

  return (
    <form 
      onSubmit={handleSubmit}
      className="w-full flex items-center gap-3 p-1 rounded-xl bg-zinc-900 border border-zinc-800 shadow-2xl focus-within:border-blue-500/50 transition-all"
    >
      <input
        type="text"
        value={userInput}
        onChange={(e) => setUserInput(e.target.value)}
        placeholder="Ask AI to analyze these technicals (e.g., 'Is this a Golden Cross?')..."
        className="flex-1 bg-transparent border-none text-xs font-medium text-zinc-100 placeholder:text-zinc-600 focus:outline-none px-4"
        disabled={disabled}
      />
      <button
        type="submit"
        disabled={disabled || !userInput.trim()}
        className={cn(
          "px-6 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all",
          disabled || !userInput.trim()
            ? "bg-zinc-800 text-zinc-600 cursor-not-allowed"
            : "bg-blue-600 text-white hover:bg-blue-500 shadow-[0_0_15px_rgba(37,99,235,0.3)] active:scale-95"
        )}
      >
        {disabled ? "Analyzing..." : "Ask Quant AI"}
      </button>
    </form>
  );
}
