"use client";

import SearchBox from "./SearchBox";
import MatchResults from "./MatchResults";
import { useSkillSearch } from "./useSkillSearch";

export default function AISearch() {
  const { query, setQuery, loading, error, result, run } = useSkillSearch();

  return (
    <div className="w-full">
      <div className="max-w-2xl mx-auto">
        <SearchBox
          value={query}
          onChange={setQuery}
          onSubmit={() => run()}
          loading={loading}
          placeholder="e.g. 'automate my business with AI in 2 weeks'"
          buttonLabel="Find my path"
        />
        {loading && <p className="text-center text-sm text-gray-400 mt-3 animate-pulse">Finding your path…</p>}
        {error && !loading && (
          <div className="mt-3 px-4 py-3 bg-red-50 border border-red-100 rounded-2xl text-sm text-red-600">{error}</div>
        )}
      </div>
      {result && !loading && (
        <div className="mt-6">
          <MatchResults query={result.query} goalSummary={result.goal_summary} matches={result.matches} />
        </div>
      )}
    </div>
  );
}
