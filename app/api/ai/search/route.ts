import { NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import { db } from "@/lib/db";
import { skills, learningPaths } from "@/db/schema";
import type { SearchLevel, SearchMatch, SearchResponse } from "@/lib/search-types";

const client = new Anthropic();

type SkillRow = typeof skills.$inferSelect;
type PathRow = typeof learningPaths.$inferSelect;

interface RawMatch {
  matched_skill_slug?: string;
  matched_path_id?: string;
  match_percent?: number;
  explanation?: string;
}
interface RawResult {
  goal_summary?: string;
  matches?: RawMatch[];
}

export async function POST(req: Request) {
  // ── Stage 1: Parse body ──────────────────────────────────────────────
  let query: string;
  try {
    const body = await req.json() as { query?: string };
    query = body.query ?? "";
  } catch (err) {
    console.error("[ai/search] body parse error:", err);
    return NextResponse.json({ error: "Invalid request body", detail: String(err) }, { status: 400 });
  }

  if (!query.trim()) {
    return NextResponse.json({ error: "Query is required" }, { status: 400 });
  }

  // ── Stage 2: Check API key ─────────────────────────────────────────────
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey || apiKey === "your_key_here") {
    console.error("[ai/search] ANTHROPIC_API_KEY is missing or is still a placeholder");
    return NextResponse.json({ error: "ANTHROPIC_API_KEY not configured", detail: "Key is missing or placeholder" }, { status: 500 });
  }

  // ── Stage 3: DB fetch ──────────────────────────────────────────────────
  let allSkills: SkillRow[];
  let allPaths: PathRow[];
  try {
    const rows = await Promise.all([
      db.select().from(skills),
      db.select().from(learningPaths),
    ]);
    allSkills = rows[0];
    allPaths = rows[1];
  } catch (err) {
    console.error("[ai/search] DB error:", err);
    return NextResponse.json({ error: "Database query failed", detail: String(err) }, { status: 500 });
  }

  const catalog = allSkills.map((skill) => ({
    slug: skill.slug,
    name: skill.name,
    description: skill.description,
    paths: allPaths
      .filter((p) => p.skillId === skill.id)
      .map((p) => ({ id: p.id, title: p.title, level: p.level, totalHours: p.totalHours })),
  }));

  // ── Stage 4: Claude call ─────────────────────────────────────────────
  let rawText: string;
  try {
    const message = await client.messages.create({
      model: "claude-haiku-4-5-20251001",
      max_tokens: 1024,
      system:
        "You are a learning path recommendation engine for SkillPath. " +
        "Given a user's learning goal and the available skills/paths, return ONLY a valid JSON object — " +
        "no markdown, no code fences, no explanation outside the JSON.",
      messages: [
        {
          role: "user",
          content: `User's learning goal: "${query}"

Available skills and paths (JSON):
${JSON.stringify(catalog, null, 2)}

Pick the 3 best-fitting skills (3 different skills, best first). For each, pick the path whose level best fits the goal (prefer beginner unless the goal implies experience).

Return exactly this JSON shape:
{
  "goal_summary": "<the user's goal restated in 8 words or fewer>",
  "matches": [
    {
      "matched_skill_slug": "<slug of the skill>",
      "matched_path_id": "<UUID of the chosen path for that skill>",
      "match_percent": <integer from 0 to 100, how well this fits the goal>,
      "explanation": "<2 sentences on why this fits, referring to the user's own words>"
    }
  ]
}`,
        },
      ],
    });

    const block = message.content[0];
    if (block.type !== "text") throw new Error(`Unexpected content type: ${block.type}`);
    rawText = block.text;
  } catch (err) {
    console.error("[ai/search] Anthropic API error:", err);
    return NextResponse.json({ error: "Claude API call failed", detail: String(err) }, { status: 500 });
  }

  // ── Stage 5: Parse and validate against the catalog ────────────────────
  let raw: RawResult;
  try {
    let jsonText = rawText.trim();
    const fenced = jsonText.match(/```(?:json)?\s*([\s\S]*?)```/);
    if (fenced) jsonText = fenced[1].trim();
    raw = JSON.parse(jsonText) as RawResult;
  } catch (err) {
    console.error("[ai/search] JSON parse error. Raw text was:", rawText);
    console.error("[ai/search] parse error:", err);
    return NextResponse.json(
      { error: "Failed to parse Claude response", detail: String(err), raw: rawText },
      { status: 500 }
    );
  }

  const seen = new Set<string>();
  const matches: SearchMatch[] = [];
  for (const m of raw.matches ?? []) {
    const skill = allSkills.find((s) => s.slug === m.matched_skill_slug);
    if (!skill || seen.has(skill.id)) continue;
    const skillPaths = allPaths.filter((p) => p.skillId === skill.id);
    const path =
      skillPaths.find((p) => p.id === m.matched_path_id) ??
      skillPaths.find((p) => p.level === "beginner") ??
      skillPaths[0];
    if (!path) continue;
    seen.add(skill.id);
    const pct = Number(m.match_percent);
    matches.push({
      skill_name: skill.name,
      skill_slug: skill.slug,
      icon: skill.icon,
      card_color: skill.cardColor,
      path_id: path.id,
      path_title: path.title,
      level: path.level as SearchLevel,
      total_hours: path.totalHours,
      match_percent: Number.isFinite(pct) ? Math.max(0, Math.min(100, Math.round(pct))) : 50,
      explanation: (m.explanation ?? "").trim(),
    });
  }

  if (matches.length === 0) {
    console.error("[ai/search] no valid matches in Claude response:", rawText);
    return NextResponse.json({ error: "No matching paths found. Try rephrasing your goal." }, { status: 422 });
  }

  matches.sort((a, b) => b.match_percent - a.match_percent);
  const result: SearchResponse = {
    goal_summary: (raw.goal_summary ?? query).trim() || query,
    matches: matches.slice(0, 3),
  };
  return NextResponse.json(result);
}
