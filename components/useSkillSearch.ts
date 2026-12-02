"use client";

import { useState } from "react";
import type { SearchResponse } from "@/lib/search-types";

export interface SearchResult extends SearchResponse {
  query: string;
}

export function useSkillSearch() {
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<SearchResult | null>(null);

  async function run(override?: string) {
    const q = (override ?? query).trim();
    if (!q || loading) return;
    setQuery(q);
    setLoading(true);
    setResult(null);
    setError(null);
    try {
      const res = await fetch("/api/ai/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: q }),
      });
      const data = (await res.json()) as SearchResponse & { error?: string };
      if (!res.ok) throw new Error(data.error ?? "Something went wrong");
      setResult({ ...data, query: q });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Try again.");
    } finally {
      setLoading(false);
    }
  }

  return { query, setQuery, loading, error, result, run };
}
