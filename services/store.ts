
import { db } from '../firebaseConfig';
import { 
  collection, doc, getDoc, setDoc, updateDoc, addDoc, 
  onSnapshot, query, where, orderBy, limit, Timestamp, writeBatch, getDocs, deleteDoc, arrayUnion, arrayRemove 
} from 'firebase/firestore';
import { User, Event, Reward, PointLog, Redemption, RedemptionStatus, LogType, UserRole, NewsItem, Game, GameResult, Player, EventType, ScoreboardState, GameEvent, HitDirection, HitQuality, PitchType, PitchVelocity, Sponsor, MemberRank, AcademyContent } from '../types';
import { INITIAL_USERS, INITIAL_EVENTS, INITIAL_REWARDS, INITIAL_NEWS, INITIAL_GAMES, INITIAL_PLAYERS, INITIAL_ACADEMY_CONTENT } from './mockData';

// Firestore Converter Helper
const converter = <T>() => ({
  toFirestore: (data: T) => data,
  fromFirestore: (snapshot: any, options: any) => {
    const data = snapshot.data(options);
    return { ...data, id: snapshot.id } as T;
  }
});

export class StoreService {
  
  // --- Auth & User ---

  subscribeUser(uid: string, callback: (user: User | null) => void) {
    if (uid === 'demo_offline_user') {
        callback({
            uid: 'demo_offline_user',
            name: 'Demo Fan',
            email: 'demo@waves.com',
            nickname: 'Demo',
            points: 100,
            role: UserRole.FAN,
            createdAt: new Date().toISOString(),
            isAcademyMember: true,
            memberRank: 'GOLD'
        });
        return () => {};
    }

    try {
        const userRef = doc(db, 'users', uid);
        return onSnapshot(userRef, 
        (docSnap) => {
            if (docSnap.exists()) {
            callback(docSnap.data() as User);
            } else {
            callback(null);
            }
        },
        (error) => {
            console.error("User subscription error:", error);
            callback(null);
        }
        );
    } catch (e) {
        console.warn("Firestore error:", e);
        callback(null);
        return () => {};
    }
  }

  subscribeAllUsers(callback: (users: User[]) => void) {
    try {
        const q = query(collection(db, 'users'), limit(100)); // Safety limit
        return onSnapshot(q, (snapshot) => {
            const users = snapshot.docs.map(doc => ({ ...doc.data(), uid: doc.id } as User));
            callback(users);
        }, (error) => {
            console.error("AllUsers sub error:", error);
            callback(INITIAL_USERS);
        });
    } catch(e) {
        console.warn("Firestore error:", e);
        callback(INITIAL_USERS);
        return () => {};
    }
  }

  async syncUser(firebaseUser: { uid: string; email: string | null }): Promise<void> {
    const userRef = doc(db, 'users', firebaseUser.uid);
    try {
      const docSnap = await getDoc(userRef);

      if (!docSnap.exists()) {
        const newUser: User = {
          uid: firebaseUser.uid,
          name: firebaseUser.email?.split('@')[0] || 'Fan',
          email: firebaseUser.email || '',
          nickname: 'Rookie',
          points: 50, // Welcome points
          role: firebaseUser.email?.includes('admin') ? UserRole.ADMIN : UserRole.FAN,
          createdAt: new Date().toISOString(),
          isAcademyMember: false,
          memberRank: 'NONE'
        };
        await setDoc(userRef, newUser);
        await this.addLog(newUser.uid, 50, 'manual', '初回登録ボーナス', LogType.EARN);
      }
    } catch (e) {
      console.warn("syncUser failed (non-fatal):", e);
    }
  }

  async toggleFavoritePlayer(uid: string, playerId: string) {
    if (uid === 'demo_offline_user') return;
    const userRef = doc(db, 'users', uid);
    const snap = await getDoc(userRef);
    if (!snap.exists()) return;
    
    const currentUser = snap.data() as User;
    if (currentUser.favoritePlayerId === playerId) {
        await updateDoc(userRef, { favoritePlayerId: '' });
    } else {
        await updateDoc(userRef, { favoritePlayerId: playerId });
    }
  }

  async updateUserAcademyStatus(uid: string, isMember: boolean) {
    if (uid === 'demo_offline_user') return;
    const ref = doc(db, 'users', uid);
    await setDoc(ref, { isAcademyMember: isMember }, { merge: true });
  }

  async updateUserRank(uid: string, rank: MemberRank) {
    if (uid === 'demo_offline_user') return;
    const ref = doc(db, 'users', uid);
    await setDoc(ref, { memberRank: rank }, { merge: true });
  }

  // --- Academy Content ---

  subscribeAcademyContent(callback: (content: AcademyContent[]) => void) {
      try {
          const q = query(collection(db, 'academyContent'), orderBy('createdAt', 'desc'));
          return onSnapshot(q, (snapshot) => {
              const items = snapshot.docs.map(doc => ({ ...doc.data(), contentId: doc.id } as AcademyContent));
              callback(items);
          });
      } catch (e) {
          console.warn("Academy sub error:", e);
          callback([]);
          return () => {};
      }
  }

  async addAcademyContent(content: Omit<AcademyContent, 'contentId'>) {
      await addDoc(collection(db, 'academyContent'), content);
  }

  async deleteAcademyContent(id: string) {
      await deleteDoc(doc(db, 'academyContent', id));
  }

  // --- Players ---

  subscribePlayers(callback: (players: Player[]) => void) {
    try {
        const q = query(collection(db, 'players'), orderBy('number', 'asc'));
        return onSnapshot(q, (snapshot) => {
            const players = snapshot.docs.map(doc => ({ ...doc.data(), playerId: doc.id } as Player));
            callback(players);
        }, (error) => {
            console.error("Players sub error (using mock):", error);
            callback(INITIAL_PLAYERS);
        });
    } catch(e) {
        console.warn("Firestore error (using mock):", e);
        callback(INITIAL_PLAYERS);
        return () => {};
    }
  }

  async addPlayer(player: Omit<Player, 'playerId'>) {
    await addDoc(collection(db, 'players'), player);
  }

  async deletePlayer(id: string) {
    await deleteDoc(doc(db, 'players', id));
  }

  async batchUpdatePlayers(players: Player[]) {
    const batch = writeBatch(db);
    players.forEach(p => {
        const ref = doc(db, 'players', p.playerId);
        batch.update(ref, { stats: p.stats || {} });
    });
    await batch.commit();
  }
  
  async updatePlayerGameStats(playerId: string, gameStats: any) {
      const playerRef = doc(db, 'players', playerId);
      const snap = await getDoc(playerRef);
      if (!snap.exists()) throw new Error("Player not found");
      const player = snap.data() as Player;
      const s = player.stats || {};
      const newStats = { ...s };
      if (gameStats.ab) newStats.atBats = (Number(s.atBats)||0) + Number(gameStats.ab);
      if (gameStats.hits) newStats.hits = (Number(s.hits)||0) + Number(gameStats.hits);
      if (newStats.atBats && newStats.atBats > 0) {
          newStats.battingAverage = (newStats.hits! / newStats.atBats).toFixed(3).replace(/^0+/, '');
      }
      await updateDoc(playerRef, { stats: newStats });
  }

  // --- Live Scoring Logic ---

  async saveLineup(gameId: string, lineup: string[]) {
      const gameRef = doc(db, 'games', gameId);
      await updateDoc(gameRef, { lineup });
  }

  async processGameEvent(gameId: string, eventType: EventType, subjectPlayerId: string, details?: Partial<GameEvent>): Promise<string> {
    const gameRef = doc(db, 'games', gameId);
    const gameSnap = await getDoc(gameRef);
    if (!gameSnap.exists()) throw new Error("Game not found");
    const game = gameSnap.data() as Game;

    const playerRef = doc(db, 'players', subjectPlayerId);
    const playerSnap = await getDoc(playerRef);
    if (!playerSnap.exists()) throw new Error("Player not found");
    const player = playerSnap.data() as Player;

    // 1. Get current state (or init)
    let state: ScoreboardState = game.scoreboard || {
        inning: 1, isTop: true, outs: 0,
        balls: 0, strikes: 0,
        runner1: null, runner2: null, runner3: null,
        scoreHome: game.scoreOwn || 0, scoreVisitor: game.scoreOpponent || 0,
        currentBatterIndex: 0,
        isDefense: false // Default to attack if not set
    };

    const previousStats = player.stats || {};
    const newStats = { ...previousStats };
    let rbi = 0;
    let description = "";
    
    // Determine context
    const isDefense = state.isDefense;
    
    // -- Count Logic (Ball/Strike/Foul) --
    let isCountUpdate = false;
    let autoResolvedType: EventType | null = null; // e.g., Strike 3 becomes SO

    if (eventType === 'STRIKE') {
        state.strikes = (state.strikes || 0) + 1;
        isCountUpdate = true;
        description = "ストライク";
        if (state.strikes >= 3) {
            autoResolvedType = 'SO'; // Auto Strikeout
            isCountUpdate = false;
        }
    } else if (eventType === 'BALL') {
        state.balls = (state.balls || 0) + 1;
        isCountUpdate = true;
        description = "ボール";
        if (state.balls >= 4) {
            autoResolvedType = 'WALK'; // Auto Walk
            isCountUpdate = false;
        }
    } else if (eventType === 'FOUL') {
        if ((state.strikes || 0) < 2) {
            state.strikes = (state.strikes || 0) + 1;
        }
        isCountUpdate = true;
        description = "ファウル";
    }

    // If auto-resolved (e.g. Strike 3 -> SO), process that instead
    const finalType = autoResolvedType || eventType;

    // 2. Logic to advance runners and count stats
    // Only process "In-Play" or "Terminal" events (Out/Hit/Walk/SO) logic here.
    // Simple count updates just save state and log event.
    
    const isTerminal = ['SINGLE', 'DOUBLE', 'TRIPLE', 'HR', 'WALK', 'HBP', 'SO', 'FLY_OUT', 'GROUND_OUT', 'ERROR', 'FC'].includes(finalType);

    if (isTerminal) {
        // Reset counts on terminal event
        state.balls = 0;
        state.strikes = 0;

        if (isDefense) {
            // --- DEFENSE LOGIC (Updating Pitcher Stats) ---
            if (['SO', 'FLY_OUT', 'GROUND_OUT', 'FC'].includes(finalType)) {
                state.outs += 1;
                if (finalType === 'SO') {
                    newStats.strikeouts = (newStats.strikeouts || 0) + 1;
                    description = "空振り三振";
                    if (autoResolvedType) description = "見逃し三振";
                } else {
                    description = finalType === 'GROUND_OUT' ? "ゴロ (打取)" : "フライ (打取)";
                }
            } else if (['SINGLE', 'DOUBLE', 'TRIPLE', 'HR', 'WALK', 'HBP', 'ERROR'].includes(finalType)) {
                newStats.earnedRuns = (newStats.earnedRuns || 0);
                if (finalType === 'HR') {
                   newStats.earnedRuns = (newStats.earnedRuns || 0) + 1;
                   description = "被本塁打";
                } else if (finalType === 'WALK') {
                   description = "与四球"; 
                } else {
                   description = "被安打";
                }
            }
        } else {
            // --- OFFENSE LOGIC (Updating Batter Stats) ---
            // Auto-advance lineup index only on offense terminal event
            if (game.lineup && game.lineup.length > 0) {
                state.currentBatterIndex = (state.currentBatterIndex + 1) % game.lineup.length;
            }

            if (['SO', 'FLY_OUT', 'GROUND_OUT', 'FC'].includes(finalType)) {
                state.outs += 1;
                newStats.atBats = (newStats.atBats || 0) + 1;
                if (finalType === 'SO') newStats.strikeouts = (newStats.strikeouts || 0) + 1;
                description = finalType === 'SO' ? '三振' : finalType === 'FLY_OUT' ? 'フライ' : 'ゴロ';
            } else if (['SINGLE', 'DOUBLE', 'TRIPLE', 'HR', 'WALK', 'HBP', 'ERROR'].includes(finalType)) {
                if (finalType !== 'WALK' && finalType !== 'HBP' && finalType !== 'ERROR') {
                    newStats.atBats = (newStats.atBats || 0) + 1;
                    newStats.hits = (newStats.hits || 0) + 1;
                }
                if (finalType === 'HR') {
                    newStats.homeRuns = (newStats.homeRuns || 0) + 1;
                    description = "ホームラン！";
                } else {
                    description = finalType === 'SINGLE' ? "ヒット" : finalType === 'DOUBLE' ? "2塁打" : finalType === 'TRIPLE' ? "3塁打" : "出塁";
                    if(finalType === 'WALK') description = "四球";
                    if(finalType === 'HBP') description = "死球";
                    if(finalType === 'ERROR') description = "エラー出塁";
                }
            }
        }

        // --- BASE RUNNING (Simplified) ---
        if (state.outs >= 3) {
            state.outs = 0;
            state.balls = 0; state.strikes = 0;
            state.runner1 = null; state.runner2 = null; state.runner3 = null;
            if (!state.isTop) state.inning += 1;
            state.isTop = !state.isTop;
            state.isDefense = !state.isDefense;
            description += " (チェンジ)";
        } else {
            // Runners Logic
            if (finalType === 'HR') {
                rbi = 1 + (state.runner3?1:0) + (state.runner2?1:0) + (state.runner1?1:0);
                if(isDefense) state.scoreVisitor += rbi; else state.scoreHome += rbi;
                state.runner1=null; state.runner2=null; state.runner3=null;
            } else if (finalType === 'TRIPLE') {
                rbi = (state.runner3?1:0) + (state.runner2?1:0) + (state.runner1?1:0);
                if(isDefense) state.scoreVisitor += rbi; else state.scoreHome += rbi;
                state.runner3 = isDefense ? 'opp' : subjectPlayerId; state.runner2=null; state.runner1=null;
            } else if (finalType === 'DOUBLE') {
                rbi = (state.runner3?1:0) + (state.runner2?1:0);
                if(isDefense) state.scoreVisitor += rbi; else state.scoreHome += rbi;
                if(state.runner1) state.runner3 = state.runner1;
                state.runner2 = isDefense ? 'opp' : subjectPlayerId; state.runner1=null;
            } else if (finalType === 'SINGLE' || finalType === 'ERROR') {
                if(state.runner3) { if(isDefense) state.scoreVisitor++; else state.scoreHome++; rbi++; state.runner3=null; }
                if(state.runner2) { state.runner3 = state.runner2; state.runner2=null; }
                if(state.runner1) { state.runner2 = state.runner1; state.runner1=null; }
                state.runner1 = isDefense ? 'opp' : subjectPlayerId;
            } else if (finalType === 'WALK' || finalType === 'HBP') {
                if(state.runner1 && state.runner2 && state.runner3) { if(isDefense) state.scoreVisitor++; else state.scoreHome++; rbi++; }
                if(state.runner1 && state.runner2) state.runner3 = state.runner2;
                if(state.runner1) state.runner2 = state.runner1;
                state.runner1 = isDefense ? 'opp' : subjectPlayerId;
            }
            
            if (!isDefense && rbi > 0) newStats.rbi = (newStats.rbi || 0) + rbi;
        }

        // Recalculate AVG
        if (!isDefense && newStats.atBats && newStats.atBats > 0) {
            newStats.battingAverage = (newStats.hits! / newStats.atBats).toFixed(3).replace(/^0+/, '');
        }
    }

    // 4. Batch Update
    const batch = writeBatch(db);
    
    batch.update(gameRef, { 
        scoreboard: state,
        scoreOwn: state.scoreHome,
        scoreOpponent: state.scoreVisitor
    });

    batch.update(playerRef, { stats: newStats });

    const newEventId = Date.now().toString();
    const rawEvent = {
        eventId: newEventId,
        gameId,
        batterId: isDefense ? 'opponent' : subjectPlayerId,
        batterName: isDefense ? 'Opponent' : player.name,
        pitcherId: isDefense ? subjectPlayerId : undefined,
        type: finalType,
        inning: state.inning,
        isTop: state.isTop,
        rbi,
        resultDescription: description,
        createdAt: new Date().toISOString(),
        ...details // Include pitch details immediately
    };
    
    // Clean up undefined values (Firestore arrayUnion does not support undefined)
    const newEvent = Object.entries(rawEvent).reduce((acc, [key, value]) => {
        if (value !== undefined) {
            acc[key] = value;
        }
        return acc;
    }, {} as any);

    batch.update(gameRef, { events: arrayUnion(newEvent) });

    await batch.commit();
    return newEventId;
  }

  // Update detailed info (Layer 1) for the last event
  async updateEventDetails(gameId: string, eventId: string, details: Partial<GameEvent>) {
      const gameRef = doc(db, 'games', gameId);
      const gameSnap = await getDoc(gameRef);
      if (!gameSnap.exists()) return;
      
      const game = gameSnap.data() as Game;
      const events = game.events || [];
      const eventIndex = events.findIndex(e => e.eventId === eventId);
      
      if (eventIndex === -1) return;

      const updatedEvents = [...events];
      updatedEvents[eventIndex] = { ...updatedEvents[eventIndex], ...details };
      
      await updateDoc(gameRef, { events: updatedEvents });
  }

  async undoLastEvent(gameId: string) {
      alert("Undo機能は現在、イベント履歴の削除のみサポートしています。");
  }

  // --- Events (Admin) ---

  subscribeEvents(callback: (events: Event[]) => void) {
    try {
        const q = query(collection(db, 'events'), orderBy('startAt', 'desc'));
        return onSnapshot(q, (snapshot) => {
        const events = snapshot.docs.map(doc => ({ ...doc.data(), eventId: doc.id } as Event));
        callback(events);
        }, (error) => {
            console.error("Events sub error (using mock):", error);
            callback(INITIAL_EVENTS);
        });
    } catch(e) {
        console.warn("Firestore error (using mock):", e);
        callback(INITIAL_EVENTS);
        return () => {};
    }
  }

  async getEvent(eventId: string): Promise<Event | null> {
    const docRef = doc(db, 'events', eventId);
    const snap = await getDoc(docRef);
    return snap.exists() ? { ...snap.data(), eventId: snap.id } as Event : null;
  }

  async createDailyMatchEvent(): Promise<Event | null> {
    const today = new Date();
    const todayStr = today.toISOString().split('T')[0];
    const eventId = `match_${todayStr.replace(/-/g, '')}`; 
    const qrData = `wakayama-waves:match:${todayStr}`;
    
    const newEventData = {
      title: `ホーム戦 (${today.toLocaleDateString('ja-JP')})`,
      type: 'QR',
      pointValue: 50,
      startAt: today.toISOString(),
      endAt: new Date(today.setHours(23, 59, 59)).toISOString(),
      active: true,
      qrCodeData: qrData
    };

    await setDoc(doc(db, 'events', eventId), newEventData);
    return { ...newEventData, eventId, qrCodeUrl: '' } as Event;
  }

  async addEvent(event: Omit<Event, 'eventId'>) {
    await addDoc(collection(db, 'events'), event);
  }

  async deleteEvent(eventId: string) {
    await deleteDoc(doc(db, 'events', eventId));
  }

  // --- Rewards & Logs ---

  subscribeRewards(callback: (rewards: Reward[]) => void) {
    try {
        const q = query(collection(db, 'rewards'), orderBy('cost', 'asc'));
        return onSnapshot(q, (snapshot) => {
            const rewards = snapshot.docs.map(doc => ({ ...doc.data(), rewardId: doc.id } as Reward));
            callback(rewards);
        }, (error) => {
            console.error("Rewards sub error (using mock):", error);
            callback(INITIAL_REWARDS);
        });
    } catch(e) {
        console.warn("Firestore error (using mock):", e);
        callback(INITIAL_REWARDS);
        return () => {};
    }
  }

  subscribeLogs(uid: string, callback: (logs: PointLog[]) => void) {
    if (uid === 'demo_offline_user') {
        callback([]);
        return () => {};
    }
    try {
        const q = query(collection(db, 'pointLogs'), where('uid', '==', uid), orderBy('createdAt', 'desc'), limit(20));
        return onSnapshot(q, (snapshot) => {
            const logs = snapshot.docs.map(doc => ({ ...doc.data(), logId: doc.id } as PointLog));
            callback(logs);
        }, (error) => {
            console.error("Logs sub error:", error);
            callback([]);
        });
    } catch(e) {
        console.warn("Firestore error:", e);
        callback([]);
        return () => {};
    }
  }

  subscribeAllLogs(callback: (logs: PointLog[]) => void) {
    try {
        const q = query(collection(db, 'pointLogs'), orderBy('createdAt', 'desc'), limit(100));
        return onSnapshot(q, (snapshot) => {
            const logs = snapshot.docs.map(doc => ({ ...doc.data(), logId: doc.id } as PointLog));
            callback(logs);
        }, (error) => {
            console.error("AllLogs sub error:", error);
            callback([]);
        });
    } catch (e) {
        console.warn("Firestore error:", e);
        callback([]);
        return () => {};
    }
  }

  async addPoints(uid: string, amount: number, sourceId: string, description: string) {
    if (uid === 'demo_offline_user') {
        return;
    }
    const userRef = doc(db, 'users', uid);
    
    await this.addLog(uid, amount, sourceId, description, LogType.EARN);
    
    const snap = await getDoc(userRef);
    if (snap.exists()) {
        await updateDoc(userRef, {
            points: (snap.data().points || 0) + amount
        });
    }
  }

  async addLog(uid: string, value: number, sourceId: string, description: string, type: LogType) {
    await addDoc(collection(db, 'pointLogs'), {
      uid,
      type,
      value,
      sourceId,
      description,
      createdAt: new Date().toISOString()
    });
  }

  // --- Redemptions ---

  subscribeRedemptions(callback: (redemptions: Redemption[]) => void) {
    try {
        const q = query(collection(db, 'redemptions'), orderBy('requestedAt', 'desc'));
        return onSnapshot(q, (snapshot) => {
        const items = snapshot.docs.map(doc => ({ ...doc.data(), redemptionId: doc.id } as Redemption));
        callback(items);
        }, (error) => {
            console.error("Redemptions sub error:", error);
            callback([]);
        });
    } catch(e) {
        console.warn("Firestore error:", e);
        callback([]);
        return () => {};
    }
  }

  async redeemReward(uid: string, rewardId: string) {
    if (uid === 'demo_offline_user') throw new Error("デモモードではポイント交換は保存されません。");

    const userRef = doc(db, 'users', uid);
    const rewardRef = doc(db, 'rewards', rewardId);
    
    const userSnap = await getDoc(userRef);
    const rewardSnap = await getDoc(rewardRef);

    if (!userSnap.exists() || !rewardSnap.exists()) throw new Error("Data not found");
    
    const user = userSnap.data() as User;
    const reward = rewardSnap.data() as Reward;

    if (user.points < reward.cost) throw new Error("ポイントが不足しています");

    const batch = writeBatch(db);

    batch.update(userRef, { points: user.points - reward.cost });
    batch.update(rewardRef, { inventory: reward.inventory - 1 });

    const logRef = doc(collection(db, 'pointLogs'));
    batch.set(logRef, {
      uid,
      type: LogType.SPEND,
      value: -reward.cost,
      sourceId: rewardId,
      description: `支援交換: ${reward.title}`,
      createdAt: new Date().toISOString()
    });

    const redRef = doc(collection(db, 'redemptions'));
    batch.set(redRef, {
      uid,
      rewardId,
      status: RedemptionStatus.REQUESTED,
      requestedAt: new Date().toISOString()
    });

    await batch.commit();
  }

  async updateRedemptionStatus(redemptionId: string, status: RedemptionStatus, handlerName: string) {
    const ref = doc(db, 'redemptions', redemptionId);
    await updateDoc(ref, { status, handledBy: handlerName });
  }

  // --- News & Games ---

  subscribeNews(callback: (news: NewsItem[]) => void) {
    try {
        const q = query(collection(db, 'news'), orderBy('createdAt', 'desc'));
        return onSnapshot(q, (snapshot) => {
        const items = snapshot.docs.map(doc => ({ ...doc.data(), newsId: doc.id } as NewsItem));
        callback(items);
        }, (error) => {
            console.error("News sub error (using mock):", error);
            callback(INITIAL_NEWS);
        });
    } catch(e) {
        console.warn("Firestore error (using mock):", e);
        callback(INITIAL_NEWS);
        return () => {};
    }
  }

  async addNews(item: Omit<NewsItem, 'newsId'>) {
    await addDoc(collection(db, 'news'), item);
  }

  async deleteNews(id: string) {
    await deleteDoc(doc(db, 'news', id));
  }

  subscribeGames(callback: (games: Game[]) => void) {
    try {
        const q = query(collection(db, 'games'), orderBy('date', 'asc')); 
        return onSnapshot(q, (snapshot) => {
        const items = snapshot.docs.map(doc => ({ ...doc.data(), gameId: doc.id } as Game));
        callback(items);
        }, (error) => {
            console.error("Games sub error (using mock):", error);
            callback(INITIAL_GAMES);
        });
    } catch(e) {
        console.warn("Firestore error (using mock):", e);
        callback(INITIAL_GAMES);
        return () => {};
    }
  }

  async addGame(game: Omit<Game, 'gameId'>) {
    await addDoc(collection(db, 'games'), game);
  }

  async deleteGame(id: string) {
    await deleteDoc(doc(db, 'games', id));
  }

  async updateGameResult(gameId: string, result: GameResult, own: number, opp: number, momPlayerId?: string) {
    const ref = doc(db, 'games', gameId);
    const updateData: any = { result, scoreOwn: own, scoreOpponent: opp };
    if (momPlayerId) updateData.momPlayerId = momPlayerId;
    
    const batch = writeBatch(db);
    batch.update(ref, updateData);

    if (momPlayerId) {
        const playerRef = doc(db, 'players', momPlayerId);
        batch.update(playerRef, {
            highlights: arrayUnion(gameId)
        });
    }
    
    await batch.commit();
  }

  // --- Sponsors ---
  subscribeSponsors(callback: (sponsors: Sponsor[]) => void) {
      try {
          const q = query(collection(db, 'sponsors'));
          return onSnapshot(q, (snapshot) => {
              const items = snapshot.docs.map(doc => ({ ...doc.data(), sponsorId: doc.id } as Sponsor));
              callback(items);
          });
      } catch (e) {
          console.warn(e);
          callback([]);
          return () => {};
      }
  }

  async addSponsor(sponsor: Omit<Sponsor, 'sponsorId'>) {
      await addDoc(collection(db, 'sponsors'), sponsor);
  }

  async deleteSponsor(id: string) {
      await deleteDoc(doc(db, 'sponsors', id));
  }

  async seedInitialData() {
    try {
      const q = query(collection(db, 'events'), limit(1));
      const snap = await getDocs(q);
      if (snap.empty) {
        const batch = writeBatch(db);
        
        INITIAL_EVENTS.forEach(e => {
          const ref = doc(collection(db, 'events')); 
          batch.set(ref, { ...e, eventId: ref.id }); 
        });
        
        INITIAL_REWARDS.forEach(r => {
          const ref = doc(collection(db, 'rewards'));
          batch.set(ref, { ...r, rewardId: ref.id });
        });

        INITIAL_NEWS.forEach(n => {
          const ref = doc(collection(db, 'news'));
          batch.set(ref, { ...n, newsId: ref.id });
        });

        INITIAL_GAMES.forEach(g => {
           const ref = doc(collection(db, 'games'));
           batch.set(ref, { ...g, gameId: ref.id });
        });
        
        INITIAL_PLAYERS.forEach(p => {
           const ref = doc(collection(db, 'players'));
           batch.set(ref, { ...p, playerId: ref.id });
        });

        // Seed Academy Content
        INITIAL_ACADEMY_CONTENT.forEach(c => {
           const ref = doc(collection(db, 'academyContent'));
           batch.set(ref, { ...c, contentId: ref.id });
        });

        await batch.commit();
      }
    } catch (e) {
      console.warn("Seeding failed:", e);
    }
  }
}

export const store = new StoreService();
