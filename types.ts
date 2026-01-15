
export enum UserRole {
  FAN = 'FAN',
  ADMIN = 'ADMIN'
}

// New: Member Rank Definition
export type MemberRank = 'NONE' | 'REGULAR' | 'GOLD' | 'PREMIUM' | 'SOCIO';

export interface User {
  uid: string;
  name: string;
  email: string;
  nickname: string;
  points: number;
  role: UserRole;
  createdAt: string;
  favoritePlayerId?: string; // 推し選手のID
  isAcademyMember?: boolean; // 野球塾の生徒かどうか
  memberRank?: MemberRank; // 会員ランク (カード種類)
}

export enum LogType {
  EARN = 'EARN',
  SPEND = 'SPEND'
}

export interface PointLog {
  logId: string;
  uid: string;
  type: LogType;
  value: number;
  sourceId: string; // eventId or rewardId
  description: string;
  createdAt: string;
}

export interface Event {
  eventId: string;
  title: string;
  type: 'QR' | 'ACTION' | 'OTHER';
  pointValue: number;
  startAt: string;
  endAt: string;
  qrCodeUrl?: string; // Simulated for this MVP
  qrCodeData?: string; // Raw data for QR generation
  actionUrl?: string; // URL for external actions (e.g., survey link, tweet intent)
  active: boolean;
}

export interface Reward {
  rewardId: string;
  title: string;
  cost: number;
  description: string;
  imageUrl: string;
  inventory: number;
  fulfillmentMethod: 'SHIPPING' | 'DIGITAL' | 'ON_SITE';
}

export enum RedemptionStatus {
  REQUESTED = 'REQUESTED',
  APPROVED = 'APPROVED',
  FULFILLED = 'FULFILLED',
  REJECTED = 'REJECTED'
}

export interface Redemption {
  redemptionId: string;
  uid: string;
  rewardId: string;
  status: RedemptionStatus;
  requestedAt: string;
  handledBy?: string;
  note?: string;
}

// Reporting Types
export interface MonthlyReport {
  month: string;
  totalPoints: number;
  categories: { name: string; value: number }[];
}

// --- New Features: News & Schedule & Players ---

export type NewsCategory = 'RESULT' | 'CANCEL' | 'EVENT' | 'INFO';

export interface NewsItem {
  newsId: string;
  title: string;
  body: string;
  category: NewsCategory;
  createdAt: string;
  isPublished: boolean;
}

export type GameResult = 'WIN' | 'LOSE' | 'DRAW';

// Game Event Type including Pitches
export type EventType = 
  | 'SINGLE' | 'DOUBLE' | 'TRIPLE' | 'HR' 
  | 'WALK' | 'HBP' 
  | 'SO' | 'FLY_OUT' | 'GROUND_OUT' | 'ERROR' | 'FC'
  | 'STRIKE' | 'BALL' | 'FOUL'; // New types for one-pitch bulletin

// Advanced Analytics Types
export type HitDirection = 'LEFT' | 'LEFT_CENTER' | 'CENTER' | 'RIGHT_CENTER' | 'RIGHT' | 'INFIELD';
export type HitQuality = 'GROUNDER' | 'LINER' | 'FLY' | 'HARD_HIT' | 'BUNT';
export type PitchType = 'STRAIGHT' | 'CURVE' | 'SLIDER' | 'CHANGEUP' | 'OTHER';
export type PitchVelocity = '<100' | '100-110' | '110-120' | '120-130' | '130-140' | '140+';
export type PitchCourse = '1' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | 'HIGH' | 'LOW' | 'IN' | 'OUT';

export interface GameEvent {
  eventId: string;
  gameId: string;
  batterId: string; // If offense, this is our player. If defense, this is placeholder/opponent.
  batterName: string;
  pitcherId?: string; // If defense, this is our player.
  type: EventType;
  inning: number;
  isTop: boolean; // 表(true)か裏(false)か
  rbi: number;
  resultDescription: string; // "Left Hit", "Strikeout" etc.
  createdAt: string;
  
  // Layer 1: Optional Details
  hitDirection?: HitDirection;
  hitQuality?: HitQuality;
  pitchType?: PitchType;
  pitchVelocity?: PitchVelocity;
  pitchCourse?: PitchCourse;
}

// Real-time Scoreboard State
export interface ScoreboardState {
  inning: number;
  isTop: boolean; // true=表, false=裏
  outs: number; // 0, 1, 2
  balls: number; // 0, 1, 2, 3
  strikes: number; // 0, 1, 2
  runner1: string | null; // Player ID or null
  runner2: string | null;
  runner3: string | null;
  scoreHome: number;
  scoreVisitor: number;
  currentBatterIndex: number; // 0-8 (Index of the lineup array)
  currentPitcherId?: string; // Current Pitcher ID (Our team)
  isDefense?: boolean; // Explicit flag to track if we are defending
}

export interface Game {
  gameId: string;
  date: string; // ISO string
  opponent: string;
  stadium: string;
  startTime: string; // e.g. "18:00"
  result?: GameResult | null;
  scoreOwn?: number;
  scoreOpponent?: number;
  momPlayerId?: string; // Man of the Match (MVP)
  
  // Live Scoring Extensions
  lineup?: string[]; // Array of Player IDs (Order 1-9)
  scoreboard?: ScoreboardState;
  events?: GameEvent[];
}

export interface PlayerStats {
  // 野手用
  battingAverage?: string; // 打率 (.312)
  atBats?: number;         // 打数 (打率計算用)
  hits?: number;           // 安打数 (既存データになかったため追加推奨だが、とりあえず計算時は都度加算)
  homeRuns?: number;
  rbi?: number; // 打点
  stolenBases?: number; // 盗塁
  
  // 投手用
  era?: string; // 防御率
  inningsPitched?: number; // 投球回 (防御率計算用)
  earnedRuns?: number;     // 自責点 (防御率計算用)
  wins?: number;
  saves?: number;
  strikeouts?: number; // 奪三振
}

export interface Player {
  playerId: string;
  number: number;
  name: string;
  position: string;
  imageUrl: string;
  message: string; // ファンへの一言
  highlights: string[]; // 活躍履歴（試合IDなど）
  stats?: PlayerStats; // 成績情報
}

export interface Sponsor {
  sponsorId: string;
  name: string;
  imageUrl: string;
  url: string;
  rank: 'GOLD' | 'SILVER' | 'BRONZE';
}

// Academy Specific
export type AcademyContentType = 'VIDEO' | 'NOTICE';

export interface AcademyContent {
  contentId: string;
  type: AcademyContentType;
  title: string;
  body: string; // For Notice: text content, For Video: YouTube ID
  createdAt: string;
  isImportant?: boolean;
}
