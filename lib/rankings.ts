import { z } from "zod";

const LeaderboardEntrySchema = z.object({
  rank: z.number(),
  name: z.string(),
  dupr: z.number(),
  adjustedDupr: z.number(),
  displayDupr: z.number(),
  confidence: z.number(),
  displayConfidence: z.number(),
  reliability: z.number(),
  status: z.enum(["Provisional", "Developing", "Established"]),
  tournaments: z.number(),
  matches: z.number(),
  wins: z.number(),
  losses: z.number(),
  winPct: z.number(),
  pointDiff: z.number(),
  glickoRating: z.number(),
  glickoRd: z.number(),
});

export type LeaderboardEntry = z.infer<typeof LeaderboardEntrySchema>;

// Cache rankings API responses for 15 minutes.
const RANKINGS_REVALIDATE_SECONDS = 900;

// The leaderboard API requires this key. It's read on the server only and never sent to the browser.
function apiHeaders(): HeadersInit {
  const key = process.env.LEADERBOARD_API_KEY;
  return key ? { Authorization: `Bearer ${key}` } : {};
}

// Derive the rankings API base URL from the leaderboard URL, so the API key only goes to that host.
// e.g. https://cambriandupr.vercel.app/api/leaderboard -> https://cambriandupr.vercel.app
function rankingsApiBase(): string | null {
  const baseUrl = process.env.RANKINGS_API_URL;
  if (!baseUrl) return null;
  return baseUrl.replace(/\/api\/leaderboard\/?$/, "").replace(/\/+$/, "");
}

export async function getLeaderboard(): Promise<LeaderboardEntry[] | null> {
  const url = process.env.RANKINGS_API_URL;
  if (!url) return null;

  try {
    const res = await fetch(url, {
      headers: apiHeaders(),
      next: { revalidate: RANKINGS_REVALIDATE_SECONDS, tags: ["rankings"] },
    });
    if (!res.ok) return null;
    const data: unknown = await res.json();
    return z.array(LeaderboardEntrySchema).parse(data);
  } catch {
    return null;
  }
}

/* ------------------------------------------------------------------ */
/* Player history — fetched from the cambriandupr API                 */
/* ------------------------------------------------------------------ */

const MatchRecordSchema = z.object({
  partner: z.string(),
  opponents: z.tuple([z.string(), z.string()]),
  scoreFor: z.number(),
  scoreAgainst: z.number(),
  won: z.boolean(),
});

const TournamentSnapshotSchema = z.object({
  tournament: z.string(),
  date: z.string(),
  duprAfter: z.number().optional(),
  confidenceAfter: z.number(),
  confidenceBefore: z.number().optional(),
  confidenceDelta: z.number(),
  matches: z.array(MatchRecordSchema),
});

const PlayerHistorySchema = z.object({
  entry: LeaderboardEntrySchema,
  snapshots: z.array(TournamentSnapshotSchema),
});

export type MatchRecord = z.infer<typeof MatchRecordSchema>;
export type TournamentSnapshot = z.infer<typeof TournamentSnapshotSchema>;
export type PlayerHistoryData = z.infer<typeof PlayerHistorySchema>;

export async function getPlayerHistory(
  playerName: string
): Promise<PlayerHistoryData | null> {
  const apiBase = rankingsApiBase();
  if (!apiBase) return null;

  const playerUrl = `${apiBase}/api/player/${encodeURIComponent(playerName)}`;

  try {
    const res = await fetch(playerUrl, {
      headers: apiHeaders(),
      next: { revalidate: RANKINGS_REVALIDATE_SECONDS, tags: ["player-history"] },
    });
    if (!res.ok) return null;
    return PlayerHistorySchema.parse(await res.json());
  } catch {
    return null;
  }
}

/* ------------------------------------------------------------------ */
/* Changelog — fetched from the cambriandupr API                      */
/* ------------------------------------------------------------------ */

const RankMovementSchema = z.object({
  player: z.string(),
  before: z.number(),
  after: z.number(),
  type: z.enum(["up", "down", "new"]),
});

const NewMatchSchema = z.object({
  tournament: z.string(),
  team1: z.string(),
  team1Score: z.number(),
  team2: z.string(),
  team2Score: z.number(),
  winner: z.string(),
});

const ScoreCorrectionSchema = z.object({
  tournament: z.string(),
  team1: z.string(),
  team2: z.string(),
  scoreBefore: z.string(),
  scoreAfter: z.string(),
  notes: z.string().optional(),
});

const TournamentRecapSchema = z.object({
  name: z.string(),
  location: z.string(),
  matches: z.number(),
  players: z.number(),
  funStats: z
    .array(
      z.object({
        label: z.string(),
        text: z.string(),
      })
    )
    .optional(),
});

const ChangelogEntrySchema = z.object({
  date: z.string(),
  summary: z.string(),
  tournament: TournamentRecapSchema.optional(),
  newMatches: z.array(NewMatchSchema).optional(),
  scoreCorrections: z.array(ScoreCorrectionSchema).optional(),
  rankMovements: z.array(RankMovementSchema).optional(),
});

export type RankMovement = z.infer<typeof RankMovementSchema>;
export type NewMatch = z.infer<typeof NewMatchSchema>;
export type ScoreCorrection = z.infer<typeof ScoreCorrectionSchema>;
export type TournamentRecap = z.infer<typeof TournamentRecapSchema>;
export type ChangelogEntry = z.infer<typeof ChangelogEntrySchema>;

// Returns null only when the API is not configured, or when it fails during `next build`
// (so a backend outage doesn't break deploys). Any other failure throws: when a background
// revalidation throws, Next keeps serving the last good page instead of caching an error page.
export async function getChangelog(): Promise<ChangelogEntry[] | null> {
  const apiBase = rankingsApiBase();
  if (!apiBase) return null;

  try {
    const res = await fetch(`${apiBase}/api/changelog`, {
      headers: apiHeaders(),
      next: { revalidate: RANKINGS_REVALIDATE_SECONDS, tags: ["changelog"] },
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return z.array(ChangelogEntrySchema).parse(await res.json());
  } catch (err) {
    console.error("Failed to fetch changelog:", err);
    if (process.env.NEXT_PHASE === "phase-production-build") return null;
    throw err;
  }
}
