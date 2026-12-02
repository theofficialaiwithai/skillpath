"use client";

import { Loader2, Search, Sparkles } from "lucide-react";

interface Props {
  value: string;
  onChange: (v: string) => void;
  onSubmit: () => void;
  loading: boolean;
  variant?: "hero" | "inline";
  placeholder?: string;
  buttonLabel?: string;
}

export default function SearchBox({
  value,
  onChange,
  onSubmit,
  loading,
  variant = "inline",
  placeholder = "e.g. 'I want to become a data analyst'",
  buttonLabel,
}: Props) {
  const hero = variant === "hero";
  const label = loading ? "Finding…" : buttonLabel ?? (hero ? "Find my path →" : "Search");

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit();
      }}
      className={
        hero
          ? "flex items-center gap-2.5 bg-white border border-[#F0EBE3] rounded-3xl p-2.5 shadow-xl focus-within:ring-4 focus-within:ring-[#FF4D2E]/20 transition-shadow"
          : "flex gap-3"
      }
    >
      <div className="relative flex-1 min-w-0">
        <Search
          className={`absolute top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none ${hero ? "left-3" : "left-4"}`}
        />
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          aria-label="Describe what you want to learn"
          maxLength={300}
          className={
            hero
              ? "w-full pl-10 pr-3 py-3 bg-transparent text-[#1A1A1A] placeholder:text-gray-400 text-base md:text-lg focus:outline-none"
              : "w-full pl-11 pr-4 py-3.5 rounded-2xl border border-[#F0EBE3] bg-white text-[#1A1A1A] placeholder:text-gray-400 text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-[#FF4D2E]/25"
          }
        />
      </div>
      <button
        type="submit"
        disabled={loading || !value.trim()}
        className={`flex items-center gap-2 bg-[#FF4D2E] hover:bg-orange-600 disabled:opacity-40 disabled:cursor-not-allowed text-white font-semibold transition-colors whitespace-nowrap ${
          hero ? "rounded-full px-6 py-3 text-base" : "rounded-2xl px-5 py-3.5 text-sm"
        }`}
      >
        {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
        {label}
      </button>
    </form>
  );
}
