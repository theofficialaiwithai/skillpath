"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@clerk/nextjs";
import {
  Code2, Table2, Database, Globe, BarChart2, PenTool,
  Pencil, Video, DollarSign, Cpu, Loader2, ChevronRight,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import UpgradeModal from "./UpgradeModal";
import type { SearchMatch } from "@/lib/search-types";

const ICON_MAP: Record<string, LucideIcon> = {
  "code-2": Code2, "table-2": Table2, "database": Database,
  "globe": Globe, "bar-chart-2": BarChart2, "pen-tool": PenTool,
  "pencil": Pencil, "video": Video, "dollar-sign": DollarSign, "cpu": Cpu,
};

const LEVEL_LABEL = { beginner: "Beginner", intermediate: "Intermediate", advanced: "Advanced" } as const;
const RANK_PILL = [
  { label: "Best match", cls: "bg-[#FF4D2E] text-white" },
  { label: "Good match", cls: "bg-green-50 text-green-700" },
  { label: "Closest match", cls: "bg-yellow-50 text-yellow-700" },
];

interface Props {
  query: string;
  goalSummary: string;
  matches: SearchMatch[];
}

export default function MatchResults({ query, goalSummary, matches }: Props) {
  const router = useRouter();
  const { isSignedIn } = useAuth();
  const [startingSlug, setStartingSlug] = useState<string | null>(null);
  const [showUpgrade, setShowUpgrade] = useState(false);

  async function handleStart(slug: string) {
    // Guests use the guest wizard; signed-in users get a limit check first.
    if (!isSignedIn) {
      router.push(`/explore?skill=${slug}`);
      return;
    }
    setStartingSlug(slug);
    try {
      const res = await fetch("/api/paths/check-limit");
      const data = (await res.json()) as { atLimit: boolean; isSubscribed: boolean };
      if (data.atLimit && !data.isSubscribed) {
        setShowUpgrade(true);
        return;
      }
      router.push(`/onboarding?skill=${slug}`);
    } catch {
      router.push(`/onboarding?skill=${slug}`);
    } finally {
      setStartingSlug(null);
    }
  }

  return (
    <>
      <p className="text-[15px] text-gray-600 mb-4">
        <span className="font-semibold text-[#1A1A1A]">
          Claude found {matches.length} {matches.length === 1 ? "match" : "matches"}
        </span>{" "}
        for “{query}”. Pick one to continue.
      </p>
      <div
        className={`grid gap-4 ${
          matches.length === 3 ? "md:grid-cols-[1.35fr_1fr_1fr]" : matches.length === 2 ? "md:grid-cols-2" : ""
        }`}
      >
        {matches.map((m, i) => {
          const best = i === 0;
          const Icon = ICON_MAP[m.icon] ?? Code2;
          const rank = RANK_PILL[i] ?? RANK_PILL[2];
          const loading = startingSlug === m.skill_slug;
          const weeks = Math.max(1, Math.ceil(m.total_hours / 6));
          return (
            <div
              key={m.skill_slug}
              className={`bg-white rounded-3xl border-2 p-6 flex flex-col gap-3 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg ${
                best ? "border-[#FF4D2E] shadow-md" : "border-[#F0EBE3]"
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex flex-col gap-2">
                  <span className={`w-11 h-11 rounded-2xl flex items-center justify-center ${m.card_color}`}>
                    <Icon className="w-5 h-5 text-zinc-700" />
                  </span>
                  <span className={`self-start text-xs font-semibold px-2.5 py-1 rounded-full ${rank.cls}`}>
                    {rank.label}
                  </span>
                </div>
                <div
                  className="w-14 h-14 rounded-full grid place-items-center flex-shrink-0"
                  style={{ background: `conic-gradient(#FF4D2E ${m.match_percent}%, #f1ebe3 0)` }}
                  aria-label={`${m.match_percent}% match`}
                >
                  <span className="w-11 h-11 rounded-full bg-white grid place-items-center text-[13px] font-bold">
                    {m.match_percent}%
                  </span>
                </div>
              </div>

              <div>
                <h3 className="font-fraunces font-bold text-xl text-[#1A1A1A] leading-snug">{m.path_title}</h3>
                <p className="text-sm text-gray-500 mt-0.5">{m.skill_name}</p>
              </div>

              <p className="text-sm text-gray-600 leading-relaxed flex-1">{m.explanation}</p>

              {best && (
                <div className="grid grid-cols-3 gap-3 bg-[#FFF3E0] border border-[#FFD5C2] rounded-2xl p-3.5">
                  <div>
                    <p className="text-[10px] uppercase tracking-wider font-bold text-orange-700 mb-0.5">Your goal</p>
                    <p className="text-[13px] font-semibold leading-snug">{goalSummary}</p>
                  </div>
                  <div>
                    <p className="text-[10px] uppercase tracking-wider font-bold text-orange-700 mb-0.5">Likely start</p>
                    <p className="text-[13px] font-semibold leading-snug">{LEVEL_LABEL[m.level]}</p>
                  </div>
                  <div>
                    <p className="text-[10px] uppercase tracking-wider font-bold text-orange-700 mb-0.5">Fastest pace</p>
                    <p className="text-[13px] font-semibold leading-snug">{weeks} wk at 6 hrs/wk</p>
                  </div>
                </div>
              )}

              <div className="flex flex-wrap gap-1.5">
                <span className="text-xs bg-[#F9F8F4] border border-[#F0EBE3] rounded-full px-2.5 py-1 text-zinc-600">
                  {m.total_hours} hrs
                </span>
                <span className="text-xs bg-[#F9F8F4] border border-[#F0EBE3] rounded-full px-2.5 py-1 text-zinc-600">
                  {LEVEL_LABEL[m.level]}
                </span>
              </div>

              <button
                onClick={() => handleStart(m.skill_slug)}
                disabled={startingSlug !== null}
                className={`self-start flex items-center gap-2 text-sm font-semibold rounded-xl px-5 py-2.5 transition-colors disabled:opacity-60 disabled:cursor-not-allowed ${
                  best
                    ? "bg-[#FF4D2E] hover:bg-orange-600 text-white"
                    : "border-2 border-[#FF4D2E] text-[#FF4D2E] hover:bg-[#FF4D2E] hover:text-white"
                }`}
              >
                {loading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                {best ? "Build my path" : "Build this path"}
                {!loading && <ChevronRight className="w-4 h-4" />}
              </button>
            </div>
          );
        })}
      </div>
      <UpgradeModal isOpen={showUpgrade} onClose={() => setShowUpgrade(false)} />
    </>
  );
}
