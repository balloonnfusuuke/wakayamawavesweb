
import React, { createContext, useState, useContext, ReactNode, useEffect } from 'react';

type Language = 'ja' | 'en';

type Translations = {
  [key: string]: string;
};

const translations: { [key in Language]: Translations } = {
  ja: {
    "app.title": "Wakayama Waves",
    "app.subtitle": "Fan Engagement Platform",
    "auth.login": "ログイン",
    "auth.signup": "新規登録",
    "auth.email": "メールアドレス",
    "auth.password": "パスワード",
    "auth.placeholder.email": "name@example.com",
    "auth.placeholder.password": "6文字以上",
    "auth.processing": "処理中...",
    "auth.copyright": "© Wakayama Waves. All rights reserved.",
    "auth.error.invalid_email": "メールアドレスの形式が正しくありません。",
    "auth.error.wrong_password": "メールアドレスまたはパスワードが間違っています。",
    "auth.error.email_in_use": "このメールアドレスは既に使用されています。",
    "auth.error.weak_password": "パスワードは6文字以上で入力してください。",
    "auth.error.general": "エラーが発生しました: ",

    "nav.home": "ホーム",
    "nav.players": "選手名鑑",
    "nav.info": "情報",
    "nav.earn": "貯める",
    "nav.rewards": "支援",
    "nav.academy": "野球塾",
    "nav.logout": "ログアウト",
    "nav.admin.dashboard": "分析",
    "nav.admin.qr": "QR発行",
    "nav.admin.content": "情報",
    "nav.admin.stats": "成績",
    "nav.admin.requests": "申請",

    "fan.dashboard.live_now": "● LIVE速報中",
    "fan.dashboard.live_view": "一球速報を見る ⚾️",
    "fan.dashboard.total_points": "Total Points",
    "fan.dashboard.support_msg": "あなたの善意がチームの環境改善（練習用具・移動・食事）に直結します。",
    "fan.dashboard.favorite_player": "あなたの推し選手",
    "fan.dashboard.recent_highlight": "🔥 最近活躍しました！",
    "fan.dashboard.earn_btn": "応援して貯める",
    "fan.dashboard.reward_btn": "チームに届ける",
    "fan.dashboard.official_links": "公式リンク",
    "fan.dashboard.history": "最近の活動履歴",
    "fan.dashboard.no_history": "履歴はまだありません",
    "fan.dashboard.sponsors": "Digital Partners",

    "fan.players.title": "選手名鑑",
    "fan.players.era": "ERA",
    "fan.players.wins": "W",
    "fan.players.so": "SO",
    "fan.players.avg": "AVG",
    "fan.players.hr": "HR",
    "fan.players.rbi": "RBI",

    "fan.info.title": "チーム情報",
    "fan.info.tab.news": "ニュース",
    "fan.info.tab.schedule": "試合日程・結果",
    "fan.info.game.scheduled": "予定",
    "fan.info.game.playball": "プレイボール",

    "fan.earn.title": "応援して貯める",
    "fan.earn.checkin.title": "会場チェックイン",
    "fan.earn.checkin.desc": "試合会場やイベントのQRコードを読み取ってポイントをゲットしよう！",
    "fan.earn.camera_btn": "🎥 カメラを起動する",
    "fan.earn.action.title": "アクションで貯める",
    "fan.earn.action.limit": "1日1回まで獲得可能",
    "fan.earn.action.do": "挑戦する >",
    "fan.earn.no_actions": "現在利用可能なアクションはありません。",

    "fan.rewards.title": "チーム支援・特典",
    "fan.rewards.current_points": "現在のポイント",
    "fan.rewards.soldout": "SOLDOUT",
    "fan.rewards.redeem": "交換する",
    "fan.rewards.out_of_stock": "在庫切れ",
    "fan.rewards.confirm": "を交換しますか？\n\n※この操作は取り消せません。",
    "fan.rewards.success": "交換を受け付けました！「履歴」または会場スタッフに画面をご提示ください。",
    "fan.rewards.error.points": "ポイントが不足しています。",

    "fan.academy.title": "Waves Academy",
    "fan.academy.subtitle": "プロが教える野球教室",
    "fan.academy.cta": "無料体験に申し込む",

    "admin.dashboard.title": "ダッシュボード",
    "admin.dashboard.issued": "総発行ポイント",
    "admin.dashboard.users": "総登録ファン",
    "admin.dashboard.balance": "現在の流通残高",
    "admin.dashboard.chart_title": "ポイント推移 (直近7日間)",
    "admin.dashboard.activity": "最新のアクティビティ",

    "admin.qr.title": "QRコード発行",
    "admin.qr.create_daily": "🎫 本日の試合用QRを作成",
    "admin.qr.print": "表示・印刷",
    "admin.qr.delete": "削除",
    "admin.qr.modal.desc": "この画面を提示するか、印刷して会場に掲示してください。\nファンアプリのカメラで読み取るとポイントが付与されます。",
    "admin.qr.print_btn": "🖨 印刷する",

    "admin.content.title": "情報更新（管理）",
    "admin.content.tab.news": "ニュース",
    "admin.content.tab.games": "試合・結果",
    "admin.content.tab.actions": "アクション",
    "admin.content.tab.sponsors": "パートナー",
    "admin.content.tab.users": "会員管理",
    "admin.content.create_news": "+ ニュース",
    "admin.content.create_game": "+ 試合日程",
    "admin.content.create_action": "+ アクション",
    "admin.content.create_sponsor": "+ パートナー",
    "admin.content.live_input": "🔴 LIVE入力",
    "admin.content.result_input": "簡易結果入力",
    "admin.content.lineup": "スタメン",
    "admin.content.news.title": "タイトル",
    "admin.content.news.category": "カテゴリ",
    "admin.content.news.body": "本文",
    "admin.content.news.post": "投稿する",
    "admin.content.game.date": "日付",
    "admin.content.game.time": "開始時間",
    "admin.content.game.opponent": "対戦相手",
    "admin.content.game.stadium": "球場",
    "admin.content.game.add": "追加する",
    "admin.content.action.points": "獲得ポイント",
    "admin.content.action.url": "リンク先URL",
    "admin.content.result.mom": "🏅 今日のヒーロー (MOM)",
    "admin.content.result.save": "結果を保存して閉じる",

    "admin.stats.title": "選手成績一覧",
    "admin.stats.subtitle": "Live入力から自動集計",

    "admin.redemptions.title": "特典交換申請",
    "admin.redemptions.pending": "未対応の申請",
    "admin.redemptions.no_pending": "未対応の申請はありません",
    "admin.redemptions.history": "対応履歴",
    "admin.redemptions.approve": "承認・準備完了",
    "admin.redemptions.reject": "却下・返金",
    "admin.redemptions.fulfill": "受渡完了にする",

    "qr.scan": "QRコードを読み取る",
    "qr.camera_error": "カメラを起動できませんでした。",
    "qr.photo": "写真を撮って読み取る",
    "qr.manual": "コードを手動入力",
    "qr.back": "戻る",
    "qr.confirm": "確認",
    
    "common.close": "閉じる",
    "common.cancel": "キャンセル",
    "common.delete": "削除",
    "common.save": "保存",
    "common.confirm_delete": "削除しますか？",
    "common.error": "エラー",
  },
  en: {
    "app.title": "Wakayama Waves",
    "app.subtitle": "Fan Engagement Platform",
    "auth.login": "Login",
    "auth.signup": "Sign Up",
    "auth.email": "Email Address",
    "auth.password": "Password",
    "auth.placeholder.email": "name@example.com",
    "auth.placeholder.password": "6+ characters",
    "auth.processing": "Processing...",
    "auth.copyright": "© Wakayama Waves. All rights reserved.",
    "auth.error.invalid_email": "Invalid email format.",
    "auth.error.wrong_password": "Wrong email or password.",
    "auth.error.email_in_use": "Email already in use.",
    "auth.error.weak_password": "Password must be at least 6 characters.",
    "auth.error.general": "An error occurred: ",

    "nav.home": "Home",
    "nav.players": "Players",
    "nav.info": "Info",
    "nav.earn": "Earn",
    "nav.rewards": "Rewards",
    "nav.academy": "Academy",
    "nav.logout": "Logout",
    "nav.admin.dashboard": "Dashboard",
    "nav.admin.qr": "QR Codes",
    "nav.admin.content": "Content",
    "nav.admin.stats": "Stats",
    "nav.admin.requests": "Requests",

    "fan.dashboard.live_now": "● LIVE NOW",
    "fan.dashboard.live_view": "View GameCast ⚾️",
    "fan.dashboard.total_points": "Total Points",
    "fan.dashboard.support_msg": "Your points directly support the team's environment (meals, gear, travel).",
    "fan.dashboard.favorite_player": "Your Favorite Player",
    "fan.dashboard.recent_highlight": "🔥 Recent Highlight!",
    "fan.dashboard.earn_btn": "Earn Points",
    "fan.dashboard.reward_btn": "Support Team",
    "fan.dashboard.official_links": "Official Links",
    "fan.dashboard.history": "Recent History",
    "fan.dashboard.no_history": "No history yet",
    "fan.dashboard.sponsors": "Digital Partners",

    "fan.players.title": "Player Directory",
    "fan.players.era": "ERA",
    "fan.players.wins": "W",
    "fan.players.so": "SO",
    "fan.players.avg": "AVG",
    "fan.players.hr": "HR",
    "fan.players.rbi": "RBI",

    "fan.info.title": "Team Info",
    "fan.info.tab.news": "News",
    "fan.info.tab.schedule": "Schedule & Results",
    "fan.info.game.scheduled": "Scheduled",
    "fan.info.game.playball": "Playball",

    "fan.earn.title": "Cheer & Earn",
    "fan.earn.checkin.title": "Venue Check-in",
    "fan.earn.checkin.desc": "Scan QR codes at matches and events to earn points!",
    "fan.earn.camera_btn": "🎥 Start Camera",
    "fan.earn.action.title": "Earn by Action",
    "fan.earn.action.limit": "Once per day",
    "fan.earn.action.do": "Challenge >",
    "fan.earn.no_actions": "No actions available currently.",

    "fan.rewards.title": "Support & Rewards",
    "fan.rewards.current_points": "Current Points",
    "fan.rewards.soldout": "SOLDOUT",
    "fan.rewards.redeem": "Redeem",
    "fan.rewards.out_of_stock": "Out of Stock",
    "fan.rewards.confirm": "Redeem this reward?\n\n*This cannot be undone.",
    "fan.rewards.success": "Redemption requested! Show the 'History' screen to staff.",
    "fan.rewards.error.points": "Insufficient points.",

    "fan.academy.title": "Waves Academy",
    "fan.academy.subtitle": "Baseball School by Pros",
    "fan.academy.cta": "Free Trial",

    "admin.dashboard.title": "Dashboard",
    "admin.dashboard.issued": "Total Points Issued",
    "admin.dashboard.users": "Total Fans",
    "admin.dashboard.balance": "Points in Circulation",
    "admin.dashboard.chart_title": "Points History (Last 7 Days)",
    "admin.dashboard.activity": "Recent Activity",

    "admin.qr.title": "Issue QR Codes",
    "admin.qr.create_daily": "🎫 Create Today's Match QR",
    "admin.qr.print": "View/Print",
    "admin.qr.delete": "Delete",
    "admin.qr.modal.desc": "Show this screen or print it for the venue.\nFans can scan it to earn points.",
    "admin.qr.print_btn": "🖨 Print",

    "admin.content.title": "Content Management",
    "admin.content.tab.news": "News",
    "admin.content.tab.games": "Games",
    "admin.content.tab.actions": "Actions",
    "admin.content.tab.sponsors": "Partners",
    "admin.content.tab.users": "Users",
    "admin.content.create_news": "+ News",
    "admin.content.create_game": "+ Game",
    "admin.content.create_action": "+ Action",
    "admin.content.create_sponsor": "+ Partner",
    "admin.content.live_input": "🔴 LIVE Input",
    "admin.content.result_input": "Simple Result",
    "admin.content.lineup": "Lineup",
    "admin.content.news.title": "Title",
    "admin.content.news.category": "Category",
    "admin.content.news.body": "Body",
    "admin.content.news.post": "Post",
    "admin.content.game.date": "Date",
    "admin.content.game.time": "Time",
    "admin.content.game.opponent": "Opponent",
    "admin.content.game.stadium": "Stadium",
    "admin.content.game.add": "Add",
    "admin.content.action.points": "Points",
    "admin.content.action.url": "URL",
    "admin.content.result.mom": "🏅 Man of the Match (MOM)",
    "admin.content.result.save": "Save Result",

    "admin.stats.title": "Player Stats",
    "admin.stats.subtitle": "Auto-calculated from Live Input",

    "admin.redemptions.title": "Redemption Requests",
    "admin.redemptions.pending": "Pending Requests",
    "admin.redemptions.no_pending": "No pending requests",
    "admin.redemptions.history": "History",
    "admin.redemptions.approve": "Approve",
    "admin.redemptions.reject": "Reject",
    "admin.redemptions.fulfill": "Mark Fulfilled",

    "qr.scan": "Scan QR Code",
    "qr.camera_error": "Could not start camera.",
    "qr.photo": "Take Photo",
    "qr.manual": "Manual Input",
    "qr.back": "Back",
    "qr.confirm": "Confirm",

    "common.close": "Close",
    "common.cancel": "Cancel",
    "common.delete": "Delete",
    "common.save": "Save",
    "common.confirm_delete": "Are you sure you want to delete?",
    "common.error": "Error",
  }
};

interface I18nContextProps {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const I18nContext = createContext<I18nContextProps | undefined>(undefined);

export const I18nProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  // Try to load from localStorage, default to 'ja'
  const savedLang = localStorage.getItem('app_language') as Language;
  const [language, setLanguageState] = useState<Language>(savedLang === 'en' ? 'en' : 'ja');

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem('app_language', lang);
  };

  const t = (key: string): string => {
    const text = translations[language][key];
    if (!text) {
      console.warn(`Translation key not found: ${key}`);
      return key;
    }
    return text;
  };

  return (
    <I18nContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </I18nContext.Provider>
  );
};

export const useTranslation = () => {
  const context = useContext(I18nContext);
  if (!context) {
    throw new Error('useTranslation must be used within an I18nProvider');
  }
  return context;
};
