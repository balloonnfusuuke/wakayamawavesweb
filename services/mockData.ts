
import { User, UserRole, Event, Reward, PointLog, LogType, Redemption, RedemptionStatus, NewsItem, Game, Player, AcademyContent } from '../types';

export const INITIAL_USERS: User[] = [
  {
    uid: 'fan1',
    name: 'Taro Wakayama',
    email: 'fan@waves.com',
    nickname: 'WavesLover',
    points: 150,
    role: UserRole.FAN,
    createdAt: new Date().toISOString(),
  },
  {
    uid: 'admin1',
    name: 'Waves Staff',
    email: 'admin@waves.com',
    nickname: 'Admin',
    points: 0,
    role: UserRole.ADMIN,
    createdAt: new Date().toISOString(),
  }
];

export const INITIAL_EVENTS: Event[] = [
  {
    eventId: 'evt_match_home',
    title: 'ホーム戦 来場チェックイン',
    type: 'QR',
    pointValue: 20,
    startAt: new Date().toISOString(),
    endAt: new Date(Date.now() + 86400000).toISOString(),
    active: true,
  },
  {
    eventId: 'evt_sns_share',
    title: '公式Xポストの拡散',
    type: 'ACTION',
    pointValue: 10,
    startAt: new Date().toISOString(),
    endAt: new Date(Date.now() + 86400000 * 30).toISOString(),
    active: true,
    actionUrl: 'https://twitter.com/intent/tweet?text=%E5%92%8C%E6%AD%8C%E5%B1%B1%E3%82%A6%E3%82%A4%E3%83%96%E3%82%B9%E3%82%92%E5%BF%9C%E6%8F%B4%E3%81%97%E3%81%A6%E3%81%84%E3%81%BE%E3%81%99%EF%BC%81%20%23%E5%92%8C%E6%AD%8C%E5%B1%B1%E3%82%A6%E3%82%A4%E3%83%96%E3%82%B9'
  },
  {
    eventId: 'evt_invite',
    title: '友達招待（新規登録）',
    type: 'ACTION',
    pointValue: 50,
    startAt: new Date().toISOString(),
    endAt: new Date(Date.now() + 86400000 * 30).toISOString(),
    active: true,
    actionUrl: 'https://wakayama-waves.web.app'
  },
  {
    eventId: 'evt_survey',
    title: 'アンケート・投票参加',
    type: 'ACTION',
    pointValue: 10,
    startAt: new Date().toISOString(),
    endAt: new Date(Date.now() + 86400000 * 30).toISOString(),
    active: true,
    actionUrl: 'https://instagram.com/wakayamawaves'
  }
];

export const INITIAL_REWARDS: Reward[] = [
  {
    rewardId: 'rwd_nutrition',
    title: '試合後の補食サポート',
    cost: 800,
    description: 'プロテインやリカバリー飲料を提供し、選手の体調維持とパフォーマンス安定を支援します。',
    imageUrl: 'https://placehold.co/400x300/e0f2fe/0284c7?text=Nutrition',
    inventory: 99,
    fulfillmentMethod: 'ON_SITE',
  },
  {
    rewardId: 'rwd_away_snack',
    title: '遠征時の軽食・差し入れ',
    cost: 1000,
    description: 'アウェイ戦へのバス移動中の軽食をサポート。選手の満足度と士気を高めます。',
    imageUrl: 'https://placehold.co/400x300/ffedd5/c2410c?text=Away+Support',
    inventory: 99,
    fulfillmentMethod: 'DIGITAL',
  },
  {
    rewardId: 'rwd_training_gear',
    title: '練習用消耗品（ボール等）補充',
    cost: 1200,
    description: '質の高い練習のために。ボールやバッティング消耗品を補充し、競技力を底上げします。',
    imageUrl: 'https://placehold.co/400x300/f0fdf4/15803d?text=Training+Gear',
    inventory: 50,
    fulfillmentMethod: 'ON_SITE',
  },
  {
    rewardId: 'rwd_mvp',
    title: '月間MVP選手へのサポート',
    cost: 2000,
    description: 'その月最も活躍した選手へ。ファンの応援を形にして直接届けます。',
    imageUrl: 'https://placehold.co/400x300/fefce8/a16207?text=MVP+Gift',
    inventory: 5,
    fulfillmentMethod: 'ON_SITE',
  }
];

export const INITIAL_LOGS: PointLog[] = [
  {
    logId: 'log_init',
    uid: 'fan1',
    type: LogType.EARN,
    value: 50,
    sourceId: 'manual',
    description: '初回登録ボーナス',
    createdAt: new Date(Date.now() - 86400000).toISOString(),
  }
];

export const INITIAL_REDEMPTIONS: Redemption[] = [];

// --- News & Games Mock Data ---

export const INITIAL_NEWS: NewsItem[] = [
  {
    newsId: 'news_3',
    title: '【試合結果】vs 大阪ブレイザーズ 勝利！',
    body: '本日のホーム戦は、ファンの皆様の熱い応援のおかげで 4-2 で勝利を収めることができました！\n\n特に8回の集中打は見事でした。次戦も応援よろしくお願いいたします！',
    category: 'RESULT',
    createdAt: new Date().toISOString(),
    isPublished: true,
  },
  {
    newsId: 'news_2',
    title: '【雨天中止】4/10 練習試合のお知らせ',
    body: '本日予定されておりました練習試合は、悪天候のため中止となりました。\n\n振替日程については決定次第、本アプリにてお知らせいたします。',
    category: 'CANCEL',
    createdAt: new Date(Date.now() - 86400000 * 2).toISOString(), // 2 days ago
    isPublished: true,
  },
  {
    newsId: 'news_1',
    title: 'ファン感謝デー開催決定！',
    body: '日頃の感謝を込めて、ファン感謝デーを開催します！\n選手との交流会や、サイングッズが当たる抽選会など盛りだくさん。\n\n日時：5月5日 13:00~\n場所：市民球場',
    category: 'EVENT',
    createdAt: new Date(Date.now() - 86400000 * 5).toISOString(), // 5 days ago
    isPublished: true,
  }
];

export const INITIAL_GAMES: Game[] = [
  {
    gameId: 'game_1',
    date: new Date(Date.now() - 86400000 * 3).toISOString(),
    opponent: '大阪ブレイザーズ',
    stadium: '紀三井寺球場',
    startTime: '18:00',
    result: 'WIN',
    scoreOwn: 4,
    scoreOpponent: 2,
    momPlayerId: 'player_1'
  },
  {
    gameId: 'game_2',
    date: new Date(Date.now() - 86400000 * 10).toISOString(),
    opponent: '兵庫ストークス',
    stadium: 'アウェイ',
    startTime: '14:00',
    result: 'LOSE',
    scoreOwn: 1,
    scoreOpponent: 3,
  },
  {
    gameId: 'game_3',
    date: new Date(Date.now() + 86400000 * 2).toISOString(),
    opponent: '堺シュライクス',
    stadium: '紀三井寺球場',
    startTime: '18:00',
    result: null, // Future game
  },
  {
    gameId: 'game_4',
    date: new Date(Date.now() + 86400000 * 7).toISOString(),
    opponent: '淡路島ウォリアーズ',
    stadium: '淡路佐野',
    startTime: '13:00',
    result: null, // Future game
  }
];

export const INITIAL_PLAYERS: Player[] = [
  {
    playerId: 'player_1',
    number: 1,
    name: '田中 翔太',
    position: '投手',
    imageUrl: 'https://placehold.co/400x400/0284c7/ffffff?text=1',
    message: '一球入魂！今年も優勝目指して投げ抜きます。',
    highlights: ['game_1'],
    stats: { era: "2.35", wins: 3, strikeouts: 28, inningsPitched: 23, earnedRuns: 6 }
  },
  {
    playerId: 'player_6',
    number: 6,
    name: '佐藤 健一',
    position: '内野手',
    imageUrl: 'https://placehold.co/400x400/e0f2fe/0284c7?text=6',
    message: '堅実な守備とチームバッティングで勝利に貢献します！',
    highlights: [],
    stats: { battingAverage: ".280", homeRuns: 1, rbi: 12, stolenBases: 5, atBats: 50, hits: 14 }
  },
  {
    playerId: 'player_55',
    number: 55,
    name: '松井 大輔',
    position: '外野手',
    imageUrl: 'https://placehold.co/400x400/0c4a6e/ffffff?text=55',
    message: 'ホームラン量産します。応援よろしくお願いします！',
    highlights: [],
    stats: { battingAverage: ".315", homeRuns: 8, rbi: 25, stolenBases: 1, atBats: 73, hits: 23 }
  },
  {
    playerId: 'player_18',
    number: 18,
    name: '鈴木 エース',
    position: '投手',
    imageUrl: 'https://placehold.co/400x400/0369a1/ffffff?text=18',
    message: 'ピンチこそチャンス。強気なピッチングを見てください。',
    highlights: [],
    stats: { era: "1.98", wins: 5, saves: 2, strikeouts: 45, inningsPitched: 36.1, earnedRuns: 8 }
  }
];

export const INITIAL_ACADEMY_CONTENT: AcademyContent[] = [
    {
        contentId: 'ac_1',
        type: 'VIDEO',
        title: '【投手編】プロが教える！基本の投球フォーム解説',
        body: 'ScMzIvxBSi4', // Sample YouTube ID
        createdAt: new Date().toISOString(),
        isImportant: true
    },
    {
        contentId: 'ac_2',
        type: 'NOTICE',
        title: '7月の合同練習スケジュールについて',
        body: 'アカデミー会員の皆様\n\n平素より当アカデミーをご利用いただきありがとうございます。\n7月の合同練習日程は以下の通りです。\n\n・7月10日(土) 10:00-12:00 @紀三井寺球場\n・7月24日(土) 10:00-12:00 @紀三井寺球場\n\n持ち物：グラブ、スパイク、水分\n欠席される場合は前日までにご連絡ください。',
        createdAt: new Date(Date.now() - 86400000).toISOString()
    }
];
