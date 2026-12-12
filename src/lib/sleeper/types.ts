// Subset of the Sleeper API response shapes this site uses.
// Docs: https://docs.sleeper.com/

export type SleeperState = {
  season: string;
  season_type: 'pre' | 'regular' | 'post' | string;
  week: number;
  display_week: number;
  leg: number;
  league_season: string;
  previous_season: string;
};

export type SleeperLeague = {
  league_id: string;
  previous_league_id: string | null;
  name: string;
  season: string;
  status: 'pre_draft' | 'drafting' | 'in_season' | 'complete' | string;
  total_rosters: number;
  avatar: string | null;
  draft_id?: string;
  roster_positions?: string[];
  settings: Record<string, number | string | undefined> & {
    playoff_week_start?: number;
    playoff_teams?: number;
    leg?: number;
  };
  metadata?: Record<string, string> | null;
};

export type SleeperUser = {
  user_id: string;
  username?: string;
  display_name: string;
  avatar: string | null;
  is_owner?: boolean;
  metadata?: (Record<string, string> & { team_name?: string }) | null;
};

export type SleeperRosterSettings = {
  wins: number;
  losses: number;
  ties: number;
  fpts: number;
  fpts_decimal?: number;
  fpts_against?: number;
  fpts_against_decimal?: number;
  division?: number;
  waiver_position?: number;
  total_moves?: number;
};

export type SleeperRoster = {
  roster_id: number;
  owner_id: string | null;
  co_owners: string[] | null;
  players: string[] | null;
  starters: string[] | null;
  reserve: string[] | null;
  taxi: string[] | null;
  settings: SleeperRosterSettings;
  metadata?: Record<string, string> | null;
};

export type SleeperMatchup = {
  roster_id: number;
  matchup_id: number | null;
  points: number;
  starters: string[];
  starters_points: number[];
  players: string[];
  players_points: Record<string, number>;
};

export type SleeperDraft = {
  draft_id: string;
  league_id: string;
  season: string;
  status: string;
  type: string;
  start_time: number | null;
  /** When the last pick was made (ms); the draft is finished once status is 'complete'. */
  last_picked?: number | null;
  settings: Record<string, number>;
  slot_to_roster_id: Record<string, number> | null;
  draft_order: Record<string, number> | null;
};

export type SleeperPlayerMeta = {
  first_name?: string;
  last_name?: string;
  position?: string;
  team?: string;
  number?: string;
  years_exp?: number;
};

export type SleeperDraftPick = {
  round: number;
  pick_no: number;
  draft_slot: number;
  roster_id: number;
  picked_by: string;
  player_id: string;
  is_keeper: boolean | null;
  metadata: SleeperPlayerMeta & { status?: string; injury_status?: string };
};

export type SleeperPlayer = {
  player_id: string;
  first_name: string;
  last_name: string;
  full_name?: string;
  position: string | null;
  team: string | null;
  number: number | null;
  age: number | null;
  years_exp: number | null;
  status: string | null;
  injury_status: string | null;
  college: string | null;
  /** Sleeper's overall player rank: lower is better, huge for players nobody searches for. */
  search_rank?: number | null;
};

export type SleeperTransaction = {
  transaction_id: string;
  type: 'trade' | 'free_agent' | 'waiver' | string;
  status: string;
  leg: number;
  created: number;
  roster_ids: number[];
  adds: Record<string, number> | null;
  drops: Record<string, number> | null;
  draft_picks: Array<{ season: string; round: number; roster_id: number; previous_owner_id: number; owner_id: number }>;
  consenter_ids: number[];
};

export type SleeperBracketMatch = {
  r: number;
  m: number;
  t1: number | { w: number } | { l: number } | null;
  t2: number | { w: number } | { l: number } | null;
  /** Set while a side is still waiting on an earlier match: that match's winner (`w`) or loser (`l`). */
  t1_from?: { w?: number; l?: number };
  t2_from?: { w?: number; l?: number };
  w: number | null;
  l: number | null;
  p?: number;
};
