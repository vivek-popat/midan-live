export type CountryCode = 'ALL' | 'IN' | 'CA' | 'US' | 'NZ';
export type NationCode = 'IN' | 'CA' | 'US' | 'NZ';

export type UILanguage = 'en' | 'hi' | 'pa' | 'fr' | 'mi';
export type CommentaryLanguage =
  | 'en'
  | 'hi'
  | 'pa'
  | 'ta'
  | 'te'
  | 'fr'
  | 'mi'
  | 'es';

export type TimeZoneId = 'IST' | 'ET' | 'PT' | 'NZST';
export type CurrencyCode = 'CAD' | 'USD' | 'INR' | 'NZD';

export type MatchStatus = 'live' | 'upcoming' | 'finished';

export type VisualizerType =
  | 'cricket'
  | 'kabaddi'
  | 'kushti'
  | 'hockey'
  | 'curling'
  | 'rugby'
  | 'football_us'
  | 'rodeo'
  | 'basketball'
  | 'netball'
  | 'soccer'
  | 'lacrosse'
  | 'baseball'
  | 'kiorahi'
  | 'boatrace'
  | 'motorsport'
  | 'combat'
  | 'court_racquet'
  | 'board'
  | 'heritage_field'
  | 'outdoor_race';

export type SportRailGroup =
  | 'cricket'
  | 'kabaddi'
  | 'kushti'
  | 'hockey'
  | 'rugby'
  | 'american_football'
  | 'baseball'
  | 'basketball'
  | 'soccer'
  | 'netball'
  | 'curling'
  | 'rodeo'
  | 'combat'
  | 'motorsport'
  | 'traditional';

export interface Sport {
  id: string;
  name: string;
  shortName: string;
  countries: NationCode[];
  railGroup: SportRailGroup;
  visualizer: VisualizerType;
  isTraditional: boolean;
  isCommunity?: boolean;
  originNote: string;
  description: string;
  scoreUnit: string;
  periodLabel: string;
}

export interface League {
  id: string;
  name: string;
  shortName: string;
  sportId: string;
  country: NationCode;
  isTraditional: boolean;
  isCommunity?: boolean;
  season: string;
  format: string;
  teamsCount: number;
  description: string;
  trophyName: string;
  zoneLegend?: {
    topLabel: string;
    midLabel?: string;
    bottomLabel?: string;
  };
}

export interface CrestConfig {
  bg: string;
  accent: string;
  text: string;
  initials: string;
  shape: 'shield' | 'circle' | 'hex' | 'diamond';
}

export interface Team {
  id: string;
  name: string;
  shortName: string;
  abbr: string;
  country: NationCode;
  sportId: string;
  leagueId: string;
  city: string;
  venue: string;
  venueType: string;
  founded: number;
  coach: string;
  crest: CrestConfig;
  bio: string;
  titles: number;
  stats: {
    played: number;
    won: number;
    drawn: number;
    lost: number;
    pointsFor: number;
    pointsAgainst: number;
    points: number;
    form: ('W' | 'L' | 'D')[];
    nrr?: string;
  };
}

export interface Player {
  id: string;
  name: string;
  teamId: string;
  country: NationCode;
  sportId: string;
  role: string;
  number: string;
  age: number;
  height: string;
  weight?: string;
  hometown: string;
  bio: string;
  primaryStatLabel: string;
  primaryStatValue: string;
  secondaryStatLabel: string;
  secondaryStatValue: string;
  tertiaryStatLabel: string;
  tertiaryStatValue: string;
  rating: number;
  recentForm: number[];
  compareMetrics: {
    attack: number;
    defense: number;
    stamina: number;
    consistency: number;
    clutch: number;
  };
}

export interface MatchEvent {
  id: string;
  minuteOrTime: string;
  type: 'score' | 'wicket' | 'raid' | 'fall' | 'penalty' | 'card' | 'sub' | 'end' | 'ride' | 'info';
  side: 'home' | 'away' | 'neutral';
  title: string;
  detail: string;
}

export interface MatchStatPair {
  label: string;
  home: number;
  away: number;
  unit?: string;
}

export interface MatchPoll {
  id: string;
  question: string;
  options: { id: string; label: string; votes: number }[];
}

export interface ChatMessage {
  id: string;
  author: string;
  role?: 'viewer' | 'broadcaster' | 'mod';
  text: string;
  timestamp: string;
  reactions: number;
  muted?: boolean;
  reported?: boolean;
}

export interface CricketLiveData {
  overs: number;
  ballsInOver: number;
  wickets: number;
  target: number;
  runRate: number;
  reqRate: number;
  winProbHome: number;
  recentBalls: string[];
  overRuns: { over: number; home: number; away: number }[];
  wagonWheel: { angle: number; dist: number; runs: number }[];
  striker: string;
  nonStriker: string;
  bowler: string;
  commentary: { ball: string; text: string; outcome: string }[];
}

export interface KabaddiLiveData {
  homeAllOuts: number;
  awayAllOuts: number;
  homeRaidPts: number;
  awayRaidPts: number;
  homeTacklePts: number;
  awayTacklePts: number;
  superRaids: number;
  activeRaider: string;
  raids: { id: string; minute: string; side: 'home' | 'away'; raider: string; pts: number; note: string }[];
}

export interface KushtiLiveData {
  boutNumber: number;
  totalBouts: number;
  round: number;
  maxRounds: number;
  style: string;
  weightClass: string;
  akhadaHome: string;
  akhadaAway: string;
  winMethodHint: string;
  homePinProgress: number;
  awayPinProgress: number;
  bouts: { num: number; red: string; blue: string; weight: string; result: string; status: 'done' | 'live' | 'next' }[];
}

export interface CurlingLiveData {
  end: number;
  totalEnds: number;
  hammer: 'home' | 'away';
  homeEnds: number[];
  awayEnds: number[];
  stones: { side: 'home' | 'away'; x: number; y: number; inHouse: boolean }[];
}

export interface HockeyLiveData {
  period: number;
  homeShots: number;
  awayShots: number;
  powerPlay: 'none' | 'home' | 'away';
  ppClock: string;
  faceoffPctHome: number;
  hitsHome: number;
  hitsAway: number;
}

export interface RugbyLiveData {
  half: number;
  territoryHome: number;
  possessionHome: number;
  scrumsWonHome: number;
  scrumsWonAway: number;
  lineoutsWonHome: number;
  lineoutsWonAway: number;
  triesHome: number;
  triesAway: number;
  conversionsHome: number;
  conversionsAway: number;
  penaltiesHome: number;
  penaltiesAway: number;
}

export interface RodeoLiveData {
  eventType: string;
  rideClock: number;
  targetSeconds: number;
  riderName: string;
  stockName: string;
  judgeRiderScore: number;
  judgeStockScore: number;
  roundLeaderScore: number;
  attempts: { rider: string; stock: string; time: string; score: number; qualified: boolean }[];
}

export interface Match {
  id: string;
  title: string;
  sportId: string;
  leagueId: string;
  country: NationCode;
  status: MatchStatus;
  homeTeamId: string;
  awayTeamId: string;
  homeScore: number;
  awayScore: number;
  homeScoreDisplay?: string;
  awayScoreDisplay?: string;
  clock: string;
  clockSeconds: number;
  period: string;
  matchday: string;
  venue: string;
  startTimeISO: string;
  viewers: number;
  broadcaster: string;
  likes: number;
  dislikes: number;
  featured?: boolean;
  isTraditional?: boolean;
  isCommunity?: boolean;
  replayDurationSec?: number;
  possessionHome: number;
  stats: MatchStatPair[];
  events: MatchEvent[];
  lineups: {
    home: { name: string; role: string; num: string }[];
    away: { name: string; role: string; num: string }[];
    label: string;
  };
  h2h: {
    played: number;
    homeWins: number;
    awayWins: number;
    draws: number;
    lastMeetings: { date: string; score: string; venue: string; winner: 'home' | 'away' | 'draw' }[];
  };
  polls: MatchPoll[];
  captionsSample: string[];
  cricket?: CricketLiveData;
  kabaddi?: KabaddiLiveData;
  kushti?: KushtiLiveData;
  curling?: CurlingLiveData;
  hockey?: HockeyLiveData;
  rugby?: RugbyLiveData;
  rodeo?: RodeoLiveData;
}

export interface NewsArticle {
  id: string;
  title: string;
  standfirst: string;
  category: 'Match Reports' | 'Transfers' | 'Injuries' | 'Analysis' | 'Heritage' | 'Community';
  country: NationCode;
  sportId: string;
  author: string;
  authorRole: string;
  publishedAt: string;
  readTime: string;
  views: number;
  pullQuote: string;
  statCallouts: { label: string; value: string }[];
  paragraphs: string[];
  tags: string[];
  featured?: boolean;
  accentColor: string;
}

export interface TransferMove {
  id: string;
  playerName: string;
  sportId: string;
  country: NationCode;
  fromTeam: string;
  toTeam: string;
  fee: string;
  contract: string;
  status: 'Confirmed' | 'Rumor' | 'Loan';
  reliability: number;
  date: string;
  role: string;
  summary: string;
  featured?: boolean;
}

export interface HeritageFeature {
  id: string;
  sportId: string;
  country: NationCode;
  title: string;
  subtitle: string;
  region: string;
  originEra: string;
  culturalNote: string;
  story: string[];
  accentColor: string;
  keyFacts: { label: string; value: string }[];
}

export interface CommunityChannel {
  id: string;
  name: string;
  handle: string;
  country: NationCode;
  sportId: string;
  leagueId?: string;
  city: string;
  description: string;
  followers: number;
  peakViewers: number;
  watchTimeHours: number;
  newFollowers30d: number;
  verified: boolean;
  rtmpKeyMasked: string;
  scheduledStreams: { id: string; title: string; dateISO: string; sportId: string }[];
  isLive?: boolean;
  liveMatchId?: string;
}

export interface ModerationItem {
  id: string;
  author: string;
  message: string;
  reason: string;
  timestamp: string;
  status: 'pending' | 'approved' | 'removed';
}

export interface NotificationItem {
  id: string;
  title: string;
  body: string;
  time: string;
  read: boolean;
  route: string;
}

export interface UserPreferences {
  theme: 'dark' | 'light';
  country: CountryCode;
  uiLanguage: UILanguage;
  commentaryLanguage: CommentaryLanguage;
  myTimeZone: TimeZoneId;
  quality: 'Auto' | '1080p60' | '720p' | '480p';
  captions: boolean;
  autoplay: boolean;
  lowDataMode: boolean;
  notificationsLive: boolean;
  notificationsScores: boolean;
  notificationsTransfers: boolean;
  notificationsReminders: boolean;
  privateProfile: boolean;
  personalizedHome: boolean;
  currency: CurrencyCode;
}
