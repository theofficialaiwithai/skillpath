"use client";

import { useEffect, useRef } from "react";
import SearchBox from "./SearchBox";
import MatchResults from "./MatchResults";
import { useSkillSearch } from "./useSkillSearch";

const EXAMPLES = [
  "I want to become a data analyst",
  "Build my own website",
  "Get better with money",
  "Design logos for clients",
];

export default function HeroSearch() {
  const { query, setQuery, loading, error, result, run } = useSkillSearch();
  const resultsRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if ((loading || result) && resultsRef.current) {
      resultsRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [loading, result]);

  return (
    <>
      {/* ── HERO ─────────────────────────────────────────────────────── */}
      <section className="bg-gradient-to-br from-[#FFF3E0] via-[#FFFDF7] to-[#F3F0FF] px-6 py-16 md:py-24">
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-[1.1fr_0.9fr] gap-12 items-center">
          <div className="flex flex-col gap-6">
            <span className="self-start bg-[#FFC629] text-[#1A1A1A] rounded-full px-4 py-1 text-sm font-medium">
              ✨ Social learning, reimagined
            </span>
            <h1 className="font-fraunces text-5xl md:text-6xl font-bold text-[#1A1A1A] leading-tight">
              Stop picking courses.<br />
              <span className="italic text-[#FF4D2E]">Start finishing them.</span>
            </h1>
            <p className="text-lg text-gray-600 max-w-lg leading-relaxed">
              Tell us what you want to learn or become. We&apos;ll match you to the right skill, build your path, and
              find your people.
            </p>

            <div className="max-w-xl">
              <SearchBox
                variant="hero"
                value={query}
                onChange={setQuery}
                onSubmit={() => run()}
                loading={loading}
              />
              <div className="flex flex-wrap items-center gap-2 mt-4 text-sm text-gray-500">
                <span>Try:</span>
                {EXAMPLES.map((ex) => (
                  <button
                    key={ex}
                    type="button"
                    onClick={() => run(ex)}
                    disabled={loading}
                    className="border border-[#F0EBE3] bg-white rounded-full px-3.5 py-1.5 text-[13px] font-medium text-[#1A1A1A] hover:border-[#FF4D2E] hover:text-[#FF4D2E] transition-colors disabled:opacity-50"
                  >
                    {ex}
                  </button>
                ))}
              </div>
              <p className="text-xs text-gray-400 mt-4">
                Free to try · No credit card required · 10 skills, every level
              </p>
            </div>
          </div>

          {/* Right — preview of what search returns */}
          <div
            aria-hidden="true"
            className="hidden md:block relative h-[400px] rounded-[2rem] bg-gradient-to-br from-[#FFD0BD] via-[#F3E8FF] to-[#FFE7A8] shadow-xl overflow-hidden"
          >
            <div className="absolute left-6 top-8 w-64 bg-white rounded-2xl p-4 shadow-lg -rotate-3">
              <span className="text-[11px] font-semibold bg-[#FF4D2E] text-white rounded-full px-2.5 py-0.5">
                Best match · 96%
              </span>
              <p className="font-fraunces font-bold text-lg mt-2">Data Analysis</p>
              <p className="text-xs text-gray-500">Because you said “data analyst”</p>
            </div>
            <div className="absolute right-5 top-40 w-60 bg-white rounded-2xl p-4 shadow-lg rotate-2">
              <span className="text-[11px] font-semibold bg-green-50 text-green-700 rounded-full px-2.5 py-0.5">
                88% match
              </span>
              <p className="font-fraunces font-bold text-lg mt-2">SQL</p>
              <p className="text-xs text-gray-500">Every analyst job asks for it</p>
            </div>
            <div className="absolute left-10 bottom-8 w-60 bg-white rounded-2xl p-4 shadow-lg -rotate-1">
              <span className="text-[11px] font-semibold bg-purple-100 text-purple-700 rounded-full px-2.5 py-0.5">
                Path built for you
              </span>
              <p className="font-fraunces font-bold text-lg mt-2">3 steps · 2 weeks</p>
              <p className="text-xs text-gray-500">Videos, practice and a project</p>
            </div>
          </div>
        </div>
      </section>

      {/* ── MATCHES ──────────────────────────────────────────────────── */}
      {(loading || error || result) && (
        <section ref={resultsRef} className="bg-[#FFFDF7] px-6 py-12 scroll-mt-20">
          <div className="max-w-6xl mx-auto">
            {loading && (
              <div aria-live="polite">
                <p className="text-sm text-gray-500 animate-pulse mb-4">Finding your path…</p>
                <div className="grid gap-4 md:grid-cols-[1.35fr_1fr_1fr]">
                  {[0, 1, 2].map((i) => (
                    <div key={i} className="h-64 rounded-3xl bg-[#FFF3E0] border border-[#F0EBE3] animate-pulse" />
                  ))}
                </div>
              </div>
            )}
            {error && !loading && (
              <div className="px-4 py-3 bg-red-50 border border-red-100 rounded-2xl text-sm text-red-600">{error}</div>
            )}
            {result && !loading && (
              <MatchResults query={result.query} goalSummary={result.goal_summary} matches={result.matches} />
            )}
          </div>
        </section>
      )}
    </>
  );
}
