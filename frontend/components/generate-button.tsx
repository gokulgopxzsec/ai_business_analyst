"use client";

interface GenerateButtonProps {
  onClick: () => void;
  disabled: boolean;
  loading: boolean;
}

export function GenerateButton({ onClick, disabled, loading }: GenerateButtonProps) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`w-full py-4 rounded-lg text-xs font-bold uppercase tracking-widest transition-all relative overflow-hidden group ${
        disabled 
          ? "bg-zinc-800 text-zinc-500 cursor-not-allowed" 
          : "bg-white text-black hover:bg-zinc-200 active:scale-[0.98]"
      }`}
    >
      <span className="relative z-10 flex items-center justify-center gap-2">
        {loading ? (
          <>
            <div className="animate-spin rounded-full h-3 w-3 border-2 border-zinc-400 border-t-black" />
            Synthesizing Insight...
          </>
        ) : (
          <>
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
            Generate Executive Summary
          </>
        )}
      </span>
      {!disabled && (
        <div className="absolute inset-0 bg-gradient-to-tr from-white/0 via-white/10 to-white/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000" />
      )}
    </button>
  );
}