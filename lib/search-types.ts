export type SearchLevel = "beginner" | "intermediate" | "advanced";

export interface SearchMatch {
  skill_name: string;
  skill_slug: string;
  icon: string;
  card_color: string;
  path_id: string;
  path_title: string;
  level: SearchLevel;
  total_hours: number;
  match_percent: number;
  explanation: string;
}

export interface SearchResponse {
  goal_summary: string;
  matches: SearchMatch[];
}
