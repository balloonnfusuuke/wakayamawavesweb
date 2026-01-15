
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { store } from './services/store';
import { User, UserRole, Event, Reward, Redemption, RedemptionStatus, NewsItem, Game, NewsCategory, GameResult, PointLog, Player, EventType, HitDirection, HitQuality, PitchType, PitchVelocity, PitchCourse, Sponsor, GameEvent, ScoreboardState, MemberRank, AcademyContent, AcademyContentType } from './types';
import Layout from './components/Layout';
import { Card } from './components/Card';
import { Button, Badge, Modal } from './components/UI';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { auth } from './firebaseConfig';
import * as FirebaseAuth from 'firebase/auth';
import QRCode from 'qrcode';
import { Html5Qrcode } from "html5-qrcode";
import { useTranslation } from './i18n';

// --- Shared Components ---

const AuthScreen: React.FC<{onClose?: () => void}> = ({onClose}) => {
    const { t } = useTranslation();
    const [isLogin, setIsLogin] = useState(true);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleAuth = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        try {
            if (isLogin) {
                await FirebaseAuth.signInWithEmailAndPassword(auth, email, password);
            } else {
                await FirebaseAuth.createUserWithEmailAndPassword(auth, email, password);
            }
            if(onClose) onClose();
        } catch (err: any) {
            console.error(err);
            let msg = t('auth.error.general') + err.message;
            if (err.code === 'auth/invalid-email') msg = t('auth.error.invalid_email');
            if (err.code === 'auth/wrong-password') msg = t('auth.error.wrong_password');
            if (err.code === 'auth/email-already-in-use') msg = t('auth.error.email_in_use');
            if (err.code === 'auth/weak-password') msg = t('auth.error.weak_password');
            setError(msg);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-slate-900 text-white relative overflow-hidden">
            {/* Simple Dark Gradient Background */}
            <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-slate-800 to-black opacity-90"></div>
            
            {onClose && (
                <button onClick={onClose} className="absolute top-4 right-4 z-50 text-white bg-white/10 backdrop-blur rounded-full w-10 h-10 flex items-center justify-center hover:bg-white/20 transition-colors">✕</button>
            )}
            <div className="relative z-10 w-full max-w-md bg-slate-800/50 backdrop-blur-xl p-8 rounded-2xl shadow-2xl border border-slate-700/50">
                <div className="text-center mb-8">
                    <div className="text-6xl mb-4">🌊</div>
                    <h1 className="text-3xl font-bold tracking-wider mb-2">{t('app.title')}</h1>
                    <p className="text-slate-400 text-sm">{t('app.subtitle')}</p>
                </div>
                {error && <div className="bg-red-500/20 border border-red-500/50 text-red-200 p-3 rounded-lg mb-4 text-sm">{error}</div>}
                <form onSubmit={handleAuth} className="space-y-4">
                    <div>
                        <label className="block text-xs font-bold text-slate-400 mb-1 uppercase">{t('auth.email')}</label>
                        <input type="email" required className="w-full bg-slate-900/50 border border-slate-600 rounded-lg p-3 text-white focus:ring-2 focus:ring-wave-500 outline-none transition-all placeholder-slate-600" placeholder={t('auth.placeholder.email')} value={email} onChange={e => setEmail(e.target.value)} />
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-slate-400 mb-1 uppercase">{t('auth.password')}</label>
                        <input type="password" required className="w-full bg-slate-900/50 border border-slate-600 rounded-lg p-3 text-white focus:ring-2 focus:ring-wave-500 outline-none transition-all placeholder-slate-600" placeholder={t('auth.placeholder.password')} value={password} onChange={e => setPassword(e.target.value)} />
                    </div>
                    <Button disabled={loading} className="w-full py-4 text-lg shadow-xl shadow-wave-600/20 bg-wave-600 hover:bg-wave-500 border-none">
                        {loading ? t('auth.processing') : (isLogin ? t('auth.login') : t('auth.signup'))}
                    </Button>
                </form>
                <div className="mt-6 text-center">
                    <button onClick={() => setIsLogin(!isLogin)} className="text-slate-400 hover:text-white text-sm underline decoration-slate-600 underline-offset-4 transition-colors">
                        {isLogin ? t('auth.signup') : t('auth.login')}
                    </button>
                </div>
            </div>
            <div className="mt-8 text-xs text-slate-600">{t('auth.copyright')}</div>
        </div>
    );
};

const GameCast: React.FC<{ game: Game; players: Player[]; onClose: () => void }> = ({ game, players, onClose }) => {
    const sb = game.scoreboard;
    if (!sb) return null;

    const currentBatter = game.lineup ? players.find(p => p.playerId === game.lineup![sb.currentBatterIndex]) : null;
    const lastEvent = game.events && game.events.length > 0 ? game.events[game.events.length - 1] : null;

    return (
        <div className="fixed inset-0 z-50 bg-black flex flex-col">
            <div className="p-4 flex justify-between items-center text-white bg-slate-900 border-b border-slate-800">
                <h3 className="font-bold">GameCast Live</h3>
                <button onClick={onClose} className="bg-slate-800 px-3 py-1 rounded hover:bg-slate-700">✕</button>
            </div>
            <div className="flex-1 overflow-y-auto bg-slate-900 p-4 space-y-6">
                {/* Scoreboard */}
                <div className="bg-slate-800 rounded-xl p-4 text-white shadow-lg border border-slate-700">
                    <div className="flex justify-between items-center mb-4 border-b border-slate-700 pb-2">
                         <div className="text-2xl font-bold text-wave-500">{sb.inning}回{sb.isTop ? '表' : '裏'}</div>
                         <div className="flex gap-4 text-sm font-mono">
                             <div>B <span className="text-green-500">{'●'.repeat(sb.balls)}</span><span className="text-slate-700">{'○'.repeat(3-sb.balls)}</span></div>
                             <div>S <span className="text-yellow-500">{'●'.repeat(sb.strikes)}</span><span className="text-slate-700">{'○'.repeat(2-sb.strikes)}</span></div>
                             <div>O <span className="text-red-500">{'●'.repeat(sb.outs)}</span><span className="text-slate-700">{'○'.repeat(2-sb.outs)}</span></div>
                         </div>
                    </div>
                    {/* Diamond */}
                    <div className="relative h-32 w-full flex justify-center items-center mb-4">
                        <div className={`w-8 h-8 rotate-45 border-2 transition-colors duration-300 ${sb.runner2 ? 'bg-yellow-500 border-yellow-500 shadow-[0_0_10px_rgba(234,179,8,0.5)]' : 'bg-slate-800 border-slate-600'} absolute top-0`}></div>
                        <div className={`w-8 h-8 rotate-45 border-2 transition-colors duration-300 ${sb.runner1 ? 'bg-yellow-500 border-yellow-500 shadow-[0_0_10px_rgba(234,179,8,0.5)]' : 'bg-slate-800 border-slate-600'} absolute right-8 top-8`}></div>
                        <div className={`w-8 h-8 rotate-45 border-2 transition-colors duration-300 ${sb.runner3 ? 'bg-yellow-500 border-yellow-500 shadow-[0_0_10px_rgba(234,179,8,0.5)]' : 'bg-slate-800 border-slate-600'} absolute left-8 top-8`}></div>
                        <div className="w-8 h-8 rotate-45 border-2 bg-slate-800 border-slate-600 absolute bottom-0"></div>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-8 text-center">
                         <div>
                             <div className="text-4xl font-bold">{sb.scoreHome}</div>
                             <div className="text-xs text-slate-400 font-bold tracking-widest mt-1">WAVES</div>
                         </div>
                         <div>
                             <div className="text-4xl font-bold text-slate-500">{sb.scoreVisitor}</div>
                             <div className="text-xs text-slate-400 font-bold tracking-widest mt-1">{game.opponent}</div>
                         </div>
                    </div>
                </div>

                {/* Matchup */}
                <div className="bg-slate-800 rounded-xl p-4 text-white flex items-center gap-4 shadow-lg border border-slate-700">
                     <div className="flex-1">
                         <div className="text-[10px] text-slate-400 mb-1 font-bold">PITCHER</div>
                         <div className="font-bold text-lg truncate">{sb.currentPitcherId ? (players.find(p=>p.playerId===sb.currentPitcherId)?.name || 'Unknown') : 'Opponent'}</div>
                     </div>
                     <div className="text-xl font-bold text-slate-600 italic">vs</div>
                     <div className="flex-1 text-right">
                         <div className="text-[10px] text-slate-400 mb-1 font-bold">BATTER</div>
                         <div className="font-bold text-xl truncate text-wave-400">{currentBatter ? currentBatter.name : 'Opponent'}</div>
                     </div>
                </div>
                
                {/* Last Event */}
                {lastEvent && (
                    <div className="bg-slate-800/50 rounded-xl p-4 text-white border border-slate-700">
                        <div className="text-[10px] text-slate-400 mb-1 font-bold">LAST PLAY</div>
                        <div className="text-xl font-bold text-yellow-400 animate-pulse">{lastEvent.resultDescription}</div>
                    </div>
                )}
            </div>
        </div>
    );
};

const PlayerDirectory: React.FC<{ user: User | null; onLogin: () => void }> = ({ user, onLogin }) => {
    const { t } = useTranslation();
    const [players, setPlayers] = useState<Player[]>([]);
    const [selectedPlayer, setSelectedPlayer] = useState<Player | null>(null);

    useEffect(() => { return store.subscribePlayers(setPlayers); }, []);

    const toggleFavorite = async (e: React.MouseEvent, pid: string) => {
        e.stopPropagation();
        if (!user) {
            onLogin();
            return;
        }
        await store.toggleFavoritePlayer(user.uid, pid);
    };

    const renderStats = (player: Player) => {
        const stats = player.stats;
        if (!stats) return <p className="text-slate-400 text-center py-4 text-sm">データがありません</p>;

        const isPitcher = player.position === '投手';
        const items = isPitcher ? [
            { label: 'ERA', value: stats.era },
            { label: 'WIN', value: stats.wins },
            { label: 'SO', value: stats.strikeouts },
            { label: 'IP', value: stats.inningsPitched },
            { label: 'SAVE', value: stats.saves || 0 },
            { label: 'R', value: stats.earnedRuns }
        ] : [
            { label: 'AVG', value: stats.battingAverage },
            { label: 'HR', value: stats.homeRuns },
            { label: 'RBI', value: stats.rbi },
            { label: 'HITS', value: stats.hits },
            { label: 'SB', value: stats.stolenBases },
            { label: 'AB', value: stats.atBats }
        ];

        return (
            <div className="grid grid-cols-3 gap-3">
                {items.map((item, idx) => (
                    <div key={idx} className="bg-slate-50 rounded-lg p-2 border border-slate-100 text-center">
                        <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{item.label}</div>
                        <div className="text-xl font-bold text-slate-800 font-mono">{item.value !== undefined ? item.value : '-'}</div>
                    </div>
                ))}
            </div>
        );
    };

    return (
        <div className="space-y-4 animate-in fade-in">
             <h2 className="text-2xl font-bold text-slate-800 mb-4">{t('fan.players.title')}</h2>
             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                 {players.map(p => (
                     <div key={p.playerId} onClick={() => setSelectedPlayer(p)} className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden cursor-pointer hover:shadow-md transition-all flex h-28">
                         <img src={p.imageUrl} alt={p.name} className="w-24 h-full object-cover" />
                         <div className="p-4 flex-1 flex flex-col justify-between">
                             <div className="flex justify-between items-start">
                                 <div>
                                     <span className="text-xs font-bold text-slate-400">#{p.number} {p.position}</span>
                                     <h3 className="font-bold text-lg text-slate-800 leading-tight">{p.name}</h3>
                                 </div>
                                 <button onClick={(e) => toggleFavorite(e, p.playerId)} className={`text-xl transition-colors ${user?.favoritePlayerId === p.playerId ? 'text-yellow-400' : 'text-slate-200 hover:text-slate-300'}`}>★</button>
                             </div>
                             <div className="text-xs text-slate-500 font-mono">
                                {p.position === '投手' ? `ERA: ${p.stats?.era || '-'}` : `AVG: ${p.stats?.battingAverage || '-'}`}
                             </div>
                         </div>
                     </div>
                 ))}
             </div>
             <Modal isOpen={!!selectedPlayer} onClose={() => setSelectedPlayer(null)} title={selectedPlayer?.name || ''}>
                 {selectedPlayer && (
                     <div className="space-y-6">
                         <div className="relative">
                            <img src={selectedPlayer.imageUrl} className="w-full h-64 object-cover rounded-2xl shadow-md" />
                            <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-4 rounded-b-2xl">
                                <p className="text-white text-lg font-bold">#{selectedPlayer.number} {selectedPlayer.position}</p>
                            </div>
                         </div>
                         
                         <div>
                             <h4 className="font-bold text-sm text-slate-800 mb-2 flex items-center gap-2">
                                 <span>💬</span> Message
                             </h4>
                             <p className="text-sm text-slate-600 italic bg-slate-50 p-4 rounded-xl border border-slate-100">
                                 "{selectedPlayer.message}"
                             </p>
                         </div>

                         <div>
                             <h4 className="font-bold text-sm text-slate-800 mb-2 flex items-center gap-2">
                                 <span>📊</span> Season Stats
                             </h4>
                             {renderStats(selectedPlayer)}
                         </div>

                         <Button onClick={(e) => {toggleFavorite(e as any, selectedPlayer.playerId); setSelectedPlayer(null);}} className={`w-full ${user?.favoritePlayerId === selectedPlayer.playerId ? 'bg-slate-200 text-slate-600 shadow-none' : ''}`}>
                             {user?.favoritePlayerId === selectedPlayer.playerId ? 'お気に入り解除' : 'お気に入りに登録'}
                         </Button>
                     </div>
                 )}
             </Modal>
        </div>
    );
};

const TeamInfo: React.FC = () => {
    const { t } = useTranslation();
    const [tab, setTab] = useState<'NEWS' | 'SCHEDULE'>('NEWS');
    const [news, setNews] = useState<NewsItem[]>([]);
    const [games, setGames] = useState<Game[]>([]);

    useEffect(() => {
        const u1 = store.subscribeNews(setNews);
        const u2 = store.subscribeGames(setGames);
        return () => { u1(); u2(); };
    }, []);

    return (
        <div className="space-y-4 animate-in fade-in">
             <div className="flex bg-slate-200 p-1 rounded-lg w-full max-w-sm mx-auto">
                 <button onClick={() => setTab('NEWS')} className={`flex-1 py-2 rounded-md font-bold text-sm ${tab === 'NEWS' ? 'bg-white shadow text-wave-600' : 'text-slate-500'}`}>{t('fan.info.tab.news')}</button>
                 <button onClick={() => setTab('SCHEDULE')} className={`flex-1 py-2 rounded-md font-bold text-sm ${tab === 'SCHEDULE' ? 'bg-white shadow text-wave-600' : 'text-slate-500'}`}>{t('fan.info.tab.schedule')}</button>
             </div>

             {tab === 'NEWS' && (
                 <div className="space-y-4">
                     {news.map(n => (
                         <Card key={n.newsId}>
                             <div className="flex justify-between items-start mb-2">
                                 <Badge>{n.category}</Badge>
                                 <span className="text-xs text-slate-400">{new Date(n.createdAt).toLocaleDateString()}</span>
                             </div>
                             <h3 className="font-bold text-lg mb-2">{n.title}</h3>
                             <p className="text-sm text-slate-600 whitespace-pre-wrap">{n.body}</p>
                         </Card>
                     ))}
                 </div>
             )}

             {tab === 'SCHEDULE' && (
                 <div className="space-y-4">
                     {games.map(g => (
                         <div key={g.gameId} className="bg-white rounded-xl border border-slate-100 p-4 flex items-center justify-between">
                             <div className="text-center w-16">
                                 <div className="text-xs font-bold text-slate-400">{new Date(g.date).toLocaleDateString(undefined, {weekday: 'short'})}</div>
                                 <div className="text-xl font-bold text-slate-800">{new Date(g.date).getDate()}</div>
                             </div>
                             <div className="flex-1 px-4 border-l border-r border-slate-100 mx-4">
                                 <div className="flex justify-between text-xs text-slate-500 mb-1">
                                     <span>{g.startTime} @{g.stadium}</span>
                                     {g.result ? <span className={`font-bold ${g.result === 'WIN' ? 'text-red-500' : 'text-blue-500'}`}>{g.result}</span> : <span>{t('fan.info.game.scheduled')}</span>}
                                 </div>
                                 <div className="font-bold text-lg">vs {g.opponent}</div>
                             </div>
                             <div className="text-center w-16">
                                 {g.result ? (
                                     <div>
                                         <div className="text-xl font-bold">{g.scoreOwn}-{g.scoreOpponent}</div>
                                     </div>
                                 ) : (
                                     <span className="text-xs text-slate-400">{t('fan.info.game.playball')}</span>
                                 )}
                             </div>
                         </div>
                     ))}
                 </div>
             )}
        </div>
    );
};

const FanEarn: React.FC<{ user: User | null; onLogin: () => void }> = ({ user, onLogin }) => {
    const { t } = useTranslation();
    const [events, setEvents] = useState<Event[]>([]);
    const [scanning, setScanning] = useState(false);
    const [manualCode, setManualCode] = useState('');
    const [showManual, setShowManual] = useState(false);
    const scannerRef = useRef<Html5Qrcode | null>(null);

    useEffect(() => { return store.subscribeEvents(setEvents); }, []);

    const handleScanSuccess = async (decodedText: string) => {
        if (scannerRef.current) {
            await scannerRef.current.stop();
            scannerRef.current = null;
        }
        setScanning(false);
        processCode(decodedText);
    };

    const processCode = async (code: string) => {
        if (!user) {
            onLogin();
            return;
        }
        if (!code.startsWith('wakayama-waves:')) {
            alert('無効なQRコードです');
            return;
        }
        
        const parts = code.split(':');
        const type = parts[1];
        const id = parts[2];

        if (type === 'event') {
            const ev = events.find(e => e.eventId === id);
            if (ev) {
                await store.addPoints(user.uid, ev.pointValue, ev.eventId, `参加: ${ev.title}`);
                alert(`${ev.pointValue}pt 獲得しました！`);
            } else {
                alert('イベントが見つかりません');
            }
        } else if (type === 'match') {
            const matchEventId = `match_${id.replace(/-/g, '')}`;
            const ev = events.find(e => e.eventId === matchEventId);
             if (ev) {
                await store.addPoints(user.uid, ev.pointValue, ev.eventId, `来場: ${ev.title}`);
                alert(`${ev.pointValue}pt 獲得しました！`);
            } else {
                 const todayEvent = events.find(e => e.type === 'QR' && e.qrCodeData === code);
                 if (todayEvent) {
                     await store.addPoints(user.uid, todayEvent.pointValue, todayEvent.eventId, `来場: ${todayEvent.title}`);
                     alert(`${todayEvent.pointValue}pt 獲得しました！`);
                 } else {
                     alert('該当するイベントがありません');
                 }
            }
        }
    };

    const startScan = () => {
        if (!user) {
            onLogin();
            return;
        }
        setScanning(true);
        setTimeout(() => {
            const html5QrCode = new Html5Qrcode("reader");
            scannerRef.current = html5QrCode;
            html5QrCode.start({ facingMode: "environment" }, { fps: 10, qrbox: { width: 250, height: 250 } }, 
                (decodedText) => handleScanSuccess(decodedText),
                (errorMessage) => { /* ignore */ }
            ).catch(err => {
                console.error(err);
                setScanning(false);
                alert(t('qr.camera_error'));
            });
        }, 100);
    };

    const stopScan = async () => {
        if (scannerRef.current) {
            await scannerRef.current.stop();
            scannerRef.current = null;
        }
        setScanning(false);
    };

    return (
        <div className="space-y-6 animate-in fade-in">
            {!scanning ? (
                <>
                    <Card title={t('fan.earn.checkin.title')} className="bg-gradient-to-br from-slate-900 to-slate-800 text-white border-none shadow-xl">
                        <p className="text-sm text-slate-300 mb-6">{t('fan.earn.checkin.desc')}</p>
                        <Button onClick={startScan} className="w-full bg-wave-500 hover:bg-wave-400 text-white border-none shadow-lg shadow-wave-500/20 py-4 text-lg">
                            {t('fan.earn.camera_btn')}
                        </Button>
                        <div className="mt-4 text-center">
                            <button onClick={() => {if(!user) onLogin(); else setShowManual(true);}} className="text-xs text-slate-400 underline hover:text-white transition-colors">{t('qr.manual')}</button>
                        </div>
                    </Card>

                    <div>
                        <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
                            <span>⚡️</span> {t('fan.earn.action.title')}
                        </h3>
                        <div className="grid gap-3">
                            {events.filter(e => e.type === 'ACTION').map(ev => (
                                <div key={ev.eventId} className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm flex justify-between items-center transition-all hover:shadow-md">
                                    <div>
                                        <div className="font-bold text-slate-800">{ev.title}</div>
                                        <div className="text-xs text-slate-400 mt-1">{t('fan.earn.action.limit')}</div>
                                    </div>
                                    <div className="flex flex-col items-end gap-2">
                                        <span className="font-bold text-wave-600">+{ev.pointValue}pt</span>
                                        <a href={ev.actionUrl} target="_blank" rel="noopener noreferrer" onClick={(e) => { if(!user) { e.preventDefault(); onLogin(); } else { store.addPoints(user.uid, ev.pointValue, ev.eventId, `Action: ${ev.title}`); }}} className="text-xs bg-slate-100 hover:bg-slate-200 text-slate-600 px-3 py-1.5 rounded-full transition-colors font-bold">
                                            {t('fan.earn.action.do')}
                                        </a>
                                    </div>
                                </div>
                            ))}
                            {events.filter(e => e.type === 'ACTION').length === 0 && <p className="text-center text-xs text-slate-400 py-4">{t('fan.earn.no_actions')}</p>}
                        </div>
                    </div>
                </>
            ) : (
                <div className="fixed inset-0 z-50 bg-black flex flex-col justify-center">
                    <div id="reader" className="w-full"></div>
                    <Button onClick={stopScan} variant="secondary" className="mx-8 mt-4">{t('common.cancel')}</Button>
                </div>
            )}

            <Modal isOpen={showManual} onClose={() => setShowManual(false)} title={t('qr.manual')}>
                <div className="space-y-4">
                    <input className="w-full border p-2 rounded" placeholder="Input Code..." value={manualCode} onChange={e => setManualCode(e.target.value)} />
                    <Button onClick={() => { processCode(manualCode); setShowManual(false); }}>{t('qr.confirm')}</Button>
                </div>
            </Modal>
        </div>
    );
};

const FanRewards: React.FC<{ user: User | null; onLogin: () => void }> = ({ user, onLogin }) => {
    const { t } = useTranslation();
    const [rewards, setRewards] = useState<Reward[]>([]);
    const [redemptions, setRedemptions] = useState<Redemption[]>([]);

    useEffect(() => {
        const u1 = store.subscribeRewards(setRewards);
        const u2 = store.subscribeRedemptions(setRedemptions); 
        return () => { u1(); u2(); };
    }, []);

    const myRedemptions = user ? redemptions.filter(r => r.uid === user.uid) : [];

    const handleRedeem = async (reward: Reward) => {
        if (!user) {
            onLogin();
            return;
        }
        if (user.points < reward.cost) return alert(t('fan.rewards.error.points'));
        if (window.confirm(`${reward.title} ${t('fan.rewards.confirm')}`)) {
            try {
                await store.redeemReward(user.uid, reward.rewardId);
                alert(t('fan.rewards.success'));
            } catch (e: any) {
                alert(t('common.error') + ': ' + e.message);
            }
        }
    };

    return (
        <div className="space-y-6 animate-in fade-in">
             <div className="bg-wave-100 p-4 rounded-xl flex justify-between items-center border border-wave-200">
                 <span className="font-bold text-wave-800">{t('fan.rewards.current_points')}</span>
                 <span className="text-2xl font-bold text-wave-600">{user?.points || 0} pt</span>
             </div>

             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                 {rewards.map(r => (
                     <div key={r.rewardId} className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden flex flex-col h-full">
                         <div className="relative h-48 bg-slate-100">
                             <img src={r.imageUrl} alt={r.title} className="w-full h-full object-cover" />
                             <div className="absolute top-2 right-2 bg-black/70 backdrop-blur text-white px-3 py-1 rounded-full text-xs font-bold">
                                 {r.inventory > 0 ? `残り ${r.inventory}` : t('fan.rewards.soldout')}
                             </div>
                         </div>
                         <div className="p-4 flex-1 flex flex-col">
                             <h3 className="font-bold text-lg mb-1">{r.title}</h3>
                             <p className="text-xs text-slate-500 mb-4 flex-1">{r.description}</p>
                             <div className="flex justify-between items-center mt-auto">
                                 <span className="font-bold text-lg text-wave-600">{r.cost} pt</span>
                                 <Button 
                                    onClick={() => handleRedeem(r)} 
                                    disabled={r.inventory <= 0} 
                                    className={`py-2 px-4 text-xs ${r.inventory <= 0 ? 'opacity-50' : ''}`}
                                 >
                                     {r.inventory > 0 ? t('fan.rewards.redeem') : t('fan.rewards.out_of_stock')}
                                 </Button>
                             </div>
                         </div>
                     </div>
                 ))}
             </div>

             {myRedemptions.length > 0 && (
                 <div className="mt-8">
                     <h3 className="font-bold text-slate-700 mb-4">申請履歴</h3>
                     <div className="space-y-2">
                         {myRedemptions.map(r => (
                             <div key={r.redemptionId} className="bg-white p-3 rounded-lg border border-slate-100 flex justify-between items-center">
                                 <div>
                                     <div className="text-xs text-slate-400">{new Date(r.requestedAt).toLocaleDateString()}</div>
                                     <div className="font-bold text-sm text-slate-700">{rewards.find(rew => rew.rewardId === r.rewardId)?.title || 'Unknown Reward'}</div>
                                 </div>
                                 <Badge color={r.status === 'FULFILLED' ? 'bg-green-100 text-green-700' : r.status === 'REJECTED' ? 'bg-red-100 text-red-700' : 'bg-orange-100 text-orange-700'}>
                                     {r.status}
                                 </Badge>
                             </div>
                         ))}
                     </div>
                 </div>
             )}
        </div>
    );
};

// --- Member Card Component ---
const MemberCard: React.FC<{ user: User }> = ({ user }) => {
    const rank = user.memberRank || 'NONE';
    
    // Map rank to specific image URLs (Placeholders for now)
    // NOTE: Please replace these URLs with your "clean" (no text) background images.
    const getCardImage = () => {
        switch(rank) {
            case 'REGULAR': return 'https://placehold.co/600x380/black/white?text=Regular+BG'; // Replace with Clean Regular Image
            case 'GOLD': return 'https://placehold.co/600x380/black/gold?text=Gold+BG'; // Replace with Clean Gold Image
            case 'PREMIUM': return 'https://placehold.co/600x380/black/e5e7eb?text=Premium+BG'; // Replace with Clean Premium Image
            case 'SOCIO': return 'https://placehold.co/600x380/black/cyan?text=Socio+BG'; // Replace with Clean Socio Image
            default: return 'https://placehold.co/600x380/181b1c/white?text=Member+BG';
        }
    };

    // Text color styles based on rank design
    const getTextColor = () => {
        switch(rank) {
            case 'REGULAR': return { id: '#b49a66', name: 'black', stroke: '1px 1px 0 #fff, -1px -1px 0 #fff, 1px -1px 0 #fff, -1px 1px 0 #fff' }; // Black text with white stroke for white bg
            case 'GOLD': return { id: '#b49a66', name: 'black', stroke: '1px 1px 0 #fbbf24, -1px -1px 0 #fbbf24' }; 
            case 'PREMIUM': return { id: '#b49a66', name: '#000', stroke: '1px 1px 0 #e5e7eb' };
            case 'SOCIO': return { id: '#000', name: 'black', stroke: '1px 1px 0 #22d3ee, -1px -1px 0 #22d3ee' }; // Cyan stroke
            default: return { id: '#b49a66', name: 'white', stroke: 'none' };
        }
    };

    // Generate Display ID (e.g., R001, G001)
    const getDisplayId = () => {
        const prefix = rank === 'REGULAR' ? 'R' : rank === 'GOLD' ? 'G' : rank === 'PREMIUM' ? 'P' : rank === 'SOCIO' ? 'S' : 'M';
        // Mocking a number based on UID hash for demo
        const num = (user.uid.charCodeAt(0) + user.uid.charCodeAt(user.uid.length-1)) % 999;
        const padded = num.toString().padStart(3, '0');
        return `ID:${prefix}${padded}`;
    };

    const styles = getTextColor();

    return (
        <div className="relative w-full aspect-[1.58/1] rounded-xl overflow-hidden shadow-2xl transition-all duration-500 hover:scale-[1.01]">
            <img 
                src={getCardImage()} 
                alt={`${rank} Card`} 
                className="absolute inset-0 w-full h-full object-cover"
            />
            
            {/* Overlay Container - Adjust positioning to match your specific image layout */}
            <div className="absolute bottom-[10%] right-[5%] text-right z-10 flex flex-col items-end">
                {/* ID Display */}
                <div 
                    className="text-lg sm:text-xl font-serif font-bold tracking-widest mb-[-5px]" 
                    style={{ color: styles.id, textShadow: '1px 1px 2px rgba(0,0,0,0.5)' }}
                >
                    {getDisplayId()}
                </div>
                
                {/* Name Display */}
                <div 
                    className="text-3xl sm:text-4xl md:text-5xl font-serif font-bold tracking-wide whitespace-nowrap"
                    style={{ 
                        color: styles.name,
                        textShadow: styles.stroke
                    }}
                >
                    {user.name}
                </div>
            </div>
        </div>
    );
};

const LiveScorer: React.FC<{ game: Game; players: Player[]; onClose: () => void }> = ({ game, players, onClose }) => {
    // Basic implementation to satisfy the compiler
    const handleEvent = (type: EventType) => {
        const playerId = game.lineup ? game.lineup[game.scoreboard?.currentBatterIndex || 0] : 'unknown';
        store.processGameEvent(game.gameId, type, playerId || 'unknown');
    };

    return (
        <div className="p-4 bg-white rounded-lg h-full flex flex-col">
            <div className="flex justify-between items-center mb-4">
                <h3 className="font-bold text-lg">Live Scorer</h3>
                <button onClick={onClose} className="p-2">Close</button>
            </div>
            <div className="grid grid-cols-3 gap-2 flex-1">
                <Button onClick={() => handleEvent('STRIKE')}>Strike</Button>
                <Button onClick={() => handleEvent('BALL')}>Ball</Button>
                <Button onClick={() => handleEvent('FOUL')}>Foul</Button>
                <Button onClick={() => handleEvent('FLY_OUT')}>Fly Out</Button>
                <Button onClick={() => handleEvent('GROUND_OUT')}>Gnd Out</Button>
                <Button onClick={() => handleEvent('SINGLE')}>Single</Button>
                <Button onClick={() => handleEvent('DOUBLE')}>Double</Button>
                <Button onClick={() => handleEvent('TRIPLE')}>Triple</Button>
                <Button onClick={() => handleEvent('HR')}>HR</Button>
                <Button onClick={() => handleEvent('WALK')}>Walk</Button>
                <Button onClick={() => handleEvent('SO')}>Strikeout</Button>
            </div>
        </div>
    );
};

const LineupEditor: React.FC<{ game: Game; players: Player[]; onClose: () => void }> = ({ game, players, onClose }) => {
    const [lineup, setLineup] = useState<string[]>(game.lineup || Array(9).fill(''));
    
    const handleSave = () => {
        store.saveLineup(game.gameId, lineup);
        onClose();
    };

    return (
        <div className="p-4 bg-white rounded-lg">
             <h3 className="font-bold text-lg mb-4">Edit Lineup</h3>
             <div className="space-y-2 mb-4">
                 {lineup.map((pid, idx) => (
                     <div key={idx} className="flex gap-2 items-center">
                         <span className="w-6 text-center font-bold">{idx + 1}</span>
                         <select 
                            className="flex-1 border p-2 rounded" 
                            value={pid} 
                            onChange={(e) => {
                                const newLineup = [...lineup];
                                newLineup[idx] = e.target.value;
                                setLineup(newLineup);
                            }}
                         >
                             <option value="">Select Player</option>
                             {players.map(p => <option key={p.playerId} value={p.playerId}>{p.name}</option>)}
                         </select>
                     </div>
                 ))}
             </div>
             <Button onClick={handleSave} className="w-full">Save Lineup</Button>
        </div>
    );
};

const AdminContentManager: React.FC = () => {
  const { t } = useTranslation();
  const [tab, setTab] = useState<'NEWS' | 'GAMES' | 'ACTIONS' | 'SPONSORS' | 'USERS' | 'ACADEMY'>('NEWS');
  const [news, setNews] = useState<NewsItem[]>([]);
  const [games, setGames] = useState<Game[]>([]);
  const [events, setEvents] = useState<Event[]>([]);
  const [sponsors, setSponsors] = useState<Sponsor[]>([]);
  const [players, setPlayers] = useState<Player[]>([]);
  const [allUsers, setAllUsers] = useState<User[]>([]);
  const [academyContent, setAcademyContent] = useState<AcademyContent[]>([]);
  
  const [isNewsModalOpen, setIsNewsModalOpen] = useState(false);
  const [isGameModalOpen, setIsGameModalOpen] = useState(false);
  const [isActionModalOpen, setIsActionModalOpen] = useState(false);
  const [isSponsorModalOpen, setIsSponsorModalOpen] = useState(false);
  const [isResultModalOpen, setIsResultModalOpen] = useState(false);
  const [isAcademyModalOpen, setIsAcademyModalOpen] = useState(false);
  const [liveScorerOpen, setLiveScorerOpen] = useState(false);
  const [lineupEditorOpen, setLineupEditorOpen] = useState(false);
  const [selectedGame, setSelectedGame] = useState<Game | null>(null);

  // Form States
  const [newsTitle, setNewsTitle] = useState('');
  const [newsBody, setNewsBody] = useState('');
  const [newsCategory, setNewsCategory] = useState<NewsCategory>('INFO');

  const [gameDate, setGameDate] = useState('');
  const [gameOpponent, setGameOpponent] = useState('');
  const [gameStadium, setGameStadium] = useState('');
  const [gameTime, setGameTime] = useState('18:00');

  const [actionTitle, setActionTitle] = useState('');
  const [actionPoints, setActionPoints] = useState(10);
  const [actionUrl, setActionUrl] = useState('');

  const [sponsorName, setSponsorName] = useState('');
  const [sponsorImage, setSponsorImage] = useState('');
  const [sponsorLink, setSponsorLink] = useState('');

  const [academyTitle, setAcademyTitle] = useState('');
  const [academyBody, setAcademyBody] = useState(''); // Body or YouTube ID
  const [academyType, setAcademyType] = useState<AcademyContentType>('NOTICE');

  const [resultWinLose, setResultWinLose] = useState<GameResult | null>(null);
  const [scoreOwn, setScoreOwn] = useState(0);
  const [scoreOpp, setScoreOpp] = useState(0);
  const [selectedMomPlayerId, setSelectedMomPlayerId] = useState<string>('');

  useEffect(() => {
    const u1 = store.subscribeNews(setNews);
    const u2 = store.subscribeGames(setGames);
    const u3 = store.subscribeEvents(setEvents);
    const u4 = store.subscribePlayers(setPlayers);
    const u5 = store.subscribeSponsors(setSponsors);
    return () => { u1(); u2(); u3(); u4(); u5(); };
  }, []);

  useEffect(() => {
      if (tab === 'USERS') {
          const unsub = store.subscribeAllUsers(setAllUsers);
          return () => unsub();
      }
      if (tab === 'ACADEMY') {
          const unsub = store.subscribeAcademyContent(setAcademyContent);
          return () => unsub();
      }
  }, [tab]);

  const handleAddNews = async () => { await store.addNews({ title: newsTitle, body: newsBody, category: newsCategory, createdAt: new Date().toISOString(), isPublished: true }); setIsNewsModalOpen(false); setNewsTitle(''); setNewsBody(''); };
  const handleDeleteNews = async (id: string) => { if(window.confirm(t('common.confirm_delete'))) await store.deleteNews(id); };
  
  const handleAddGame = async () => { await store.addGame({ date: new Date(gameDate).toISOString(), opponent: gameOpponent, stadium: gameStadium, startTime: gameTime, result: null }); setIsGameModalOpen(false); setGameDate(''); setGameOpponent(''); };
  const handleDeleteGame = async (id: string) => { if(window.confirm(t('common.confirm_delete'))) await store.deleteGame(id); };

  const handleAddAction = async () => { await store.addEvent({ title: actionTitle, type: 'ACTION', pointValue: actionPoints, startAt: new Date().toISOString(), endAt: new Date(Date.now() + 86400000 * 365).toISOString(), active: true, actionUrl: actionUrl }); setIsActionModalOpen(false); setActionTitle(''); setActionPoints(10); setActionUrl(''); };
  const handleDeleteAction = async (id: string) => { if(window.confirm(t('common.confirm_delete'))) await store.deleteEvent(id); };

  const handleAddSponsor = async () => { await store.addSponsor({ name: sponsorName, imageUrl: sponsorImage, url: sponsorLink, rank: 'GOLD' }); setIsSponsorModalOpen(false); setSponsorName(''); setSponsorImage(''); setSponsorLink(''); };
  const handleDeleteSponsor = async (id: string) => { if(window.confirm(t('common.confirm_delete'))) await store.deleteSponsor(id); };

  const handleAddAcademy = async () => { await store.addAcademyContent({ title: academyTitle, body: academyBody, type: academyType, createdAt: new Date().toISOString() }); setIsAcademyModalOpen(false); setAcademyTitle(''); setAcademyBody(''); };
  const handleDeleteAcademy = async (id: string) => { if(window.confirm(t('common.confirm_delete'))) await store.deleteAcademyContent(id); };

  // Explicitly defined to ensure it works correctly
  const toggleAcademyStatus = async (user: User) => {
      const confirmMsg = `「${user.name}」のアカデミー会員ステータスを【${user.isAcademyMember ? '無効' : '有効'}】にしますか？`;
      if (window.confirm(confirmMsg)) {
          setAllUsers(prev => prev.map(u => u.uid === user.uid ? { ...u, isAcademyMember: !u.isAcademyMember } : u));
          try {
              await store.updateUserAcademyStatus(user.uid, !user.isAcademyMember);
          } catch(e) {
              console.error(e);
              alert("更新に失敗しました");
              setAllUsers(prev => prev.map(u => u.uid === user.uid ? { ...u, isAcademyMember: user.isAcademyMember } : u));
          }
      }
  };

  const changeUserRank = async (user: User, newRank: MemberRank) => {
      if (!confirm(`${user.name}のランクを${newRank}に変更しますか？`)) return;
      
      setAllUsers(prev => prev.map(u => u.uid === user.uid ? { ...u, memberRank: newRank } : u));
      try {
          await store.updateUserRank(user.uid, newRank);
      } catch(e) {
          console.error(e);
          alert("更新に失敗しました");
          setAllUsers(prev => prev.map(u => u.uid === user.uid ? { ...u, memberRank: user.memberRank } : u));
      }
  };

  const openResultModal = (game: Game) => { setSelectedGame(game); setResultWinLose(game.result || 'WIN'); setScoreOwn(game.scoreOwn || 0); setScoreOpp(game.scoreOpponent || 0); setSelectedMomPlayerId(game.momPlayerId || ''); setIsResultModalOpen(true); };
  const startLiveScoring = (game: Game) => { setSelectedGame(game); setLiveScorerOpen(true); };
  const openLineupEditor = (game: Game) => { setSelectedGame(game); setLineupEditorOpen(true); }
  const handleSaveResult = async () => { if (selectedGame && resultWinLose) { await store.updateGameResult(selectedGame.gameId, resultWinLose, scoreOwn, scoreOpp, selectedMomPlayerId || undefined); setIsResultModalOpen(false); } };

  const liveSelectedGame = selectedGame ? games.find(g => g.gameId === selectedGame.gameId) : null;
  if (liveScorerOpen && liveSelectedGame) return <div className="fixed inset-0 z-50 bg-slate-900"><LiveScorer game={liveSelectedGame} players={players} onClose={() => setLiveScorerOpen(false)} /></div>;
  if (lineupEditorOpen && liveSelectedGame) return <Modal isOpen={lineupEditorOpen} onClose={() => setLineupEditorOpen(false)} title="スタメン登録"><LineupEditor game={liveSelectedGame} players={players} onClose={() => setLineupEditorOpen(false)} /></Modal>;

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold">{t('admin.content.title')}</h2>
      <div className="flex bg-slate-200 p-1 rounded-lg max-w-full overflow-x-auto no-scrollbar gap-1">
          <button onClick={() => setTab('NEWS')} className={`flex-1 min-w-[70px] py-2 rounded-md font-bold text-xs ${tab === 'NEWS' ? 'bg-white shadow text-wave-600' : 'text-slate-500'}`}>{t('admin.content.tab.news')}</button>
          <button onClick={() => setTab('GAMES')} className={`flex-1 min-w-[70px] py-2 rounded-md font-bold text-xs ${tab === 'GAMES' ? 'bg-white shadow text-wave-600' : 'text-slate-500'}`}>{t('admin.content.tab.games')}</button>
          <button onClick={() => setTab('ACTIONS')} className={`flex-1 min-w-[70px] py-2 rounded-md font-bold text-xs ${tab === 'ACTIONS' ? 'bg-white shadow text-wave-600' : 'text-slate-500'}`}>{t('admin.content.tab.actions')}</button>
          <button onClick={() => setTab('SPONSORS')} className={`flex-1 min-w-[70px] py-2 rounded-md font-bold text-xs ${tab === 'SPONSORS' ? 'bg-white shadow text-wave-600' : 'text-slate-500'}`}>{t('admin.content.tab.sponsors')}</button>
          <button onClick={() => setTab('ACADEMY')} className={`flex-1 min-w-[70px] py-2 rounded-md font-bold text-xs ${tab === 'ACADEMY' ? 'bg-white shadow text-wave-600' : 'text-slate-500'}`}>アカデミー</button>
          <button onClick={() => setTab('USERS')} className={`flex-1 min-w-[70px] py-2 rounded-md font-bold text-xs ${tab === 'USERS' ? 'bg-white shadow text-wave-600' : 'text-slate-500'}`}>{t('admin.content.tab.users')}</button>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {tab === 'NEWS' && <div className="contents"><div className="md:col-span-full"><Button onClick={() => setIsNewsModalOpen(true)} className="w-full md:w-auto">{t('admin.content.create_news')}</Button></div>{news.map(n => <Card key={n.newsId} className="flex justify-between items-start"><div><Badge>{n.category}</Badge><h4 className="font-bold text-sm mt-1">{n.title}</h4></div><button onClick={() => handleDeleteNews(n.newsId)} className="text-red-500 text-xs border border-red-200 px-2 py-1 rounded">{t('common.delete')}</button></Card>)}</div>}
        {tab === 'GAMES' && <div className="contents"><div className="md:col-span-full"><Button onClick={() => setIsGameModalOpen(true)} className="w-full md:w-auto">{t('admin.content.create_game')}</Button></div>{games.map(g => <Card key={g.gameId}><div className="flex justify-between mb-2"><span className="font-bold">{new Date(g.date).toLocaleDateString()}</span>{g.result ? <span className="text-xs font-bold text-wave-600">{g.result} {g.scoreOwn}-{g.scoreOpponent}</span> : <Badge color="bg-gray-200">未実施</Badge>}</div><div className="text-sm mb-2">vs {g.opponent}</div><div className="flex gap-2 justify-end flex-wrap"><button onClick={() => openLineupEditor(g)} className="text-xs border px-3 py-1 rounded">スタメン</button><button onClick={() => startLiveScoring(g)} className="text-xs bg-red-600 text-white px-3 py-1 rounded font-bold">LIVE</button><button onClick={() => openResultModal(g)} className="text-xs bg-wave-100 text-wave-800 px-3 py-1 rounded">結果</button><button onClick={() => handleDeleteGame(g.gameId)} className="text-xs border border-red-200 text-red-500 px-2 py-1 rounded">{t('common.delete')}</button></div></Card>)}</div>}
        {tab === 'ACTIONS' && <div className="contents"><div className="md:col-span-full"><Button onClick={() => setIsActionModalOpen(true)} className="w-full md:w-auto">{t('admin.content.create_action')}</Button></div>{events.filter(e => e.type === 'ACTION').map(e => <Card key={e.eventId} className="flex justify-between items-start"><div><Badge color="bg-orange-100 text-orange-800">Action</Badge><h4 className="font-bold text-sm mt-1">{e.title}</h4></div><button onClick={() => handleDeleteAction(e.eventId)} className="text-red-500 text-xs border border-red-200 px-2 py-1 rounded">{t('common.delete')}</button></Card>)}</div>}
        {tab === 'SPONSORS' && <div className="contents"><div className="md:col-span-full"><Button onClick={() => setIsSponsorModalOpen(true)} className="w-full md:w-auto">{t('admin.content.create_sponsor')}</Button></div>{sponsors.map(s => <Card key={s.sponsorId} className="flex justify-between items-center"><div className="flex gap-4 items-center"><img src={s.imageUrl} className="h-10 w-10 object-contain" /><span className="font-bold text-sm">{s.name}</span></div><button onClick={() => handleDeleteSponsor(s.sponsorId)} className="text-red-500 text-xs border border-red-200 px-2 py-1 rounded">{t('common.delete')}</button></Card>)}</div>}
        {tab === 'ACADEMY' && <div className="contents"><div className="md:col-span-full"><Button onClick={() => setIsAcademyModalOpen(true)} className="w-full md:w-auto">コンテンツ追加</Button></div>{academyContent.map(c => <Card key={c.contentId} className="flex justify-between items-start"><div><Badge color={c.type === 'VIDEO' ? 'bg-red-100 text-red-700' : 'bg-blue-100 text-blue-700'}>{c.type}</Badge><h4 className="font-bold text-sm mt-1">{c.title}</h4><p className="text-xs text-slate-500 truncate max-w-[200px]">{c.body}</p></div><button onClick={() => handleDeleteAcademy(c.contentId)} className="text-red-500 text-xs border border-red-200 px-2 py-1 rounded">{t('common.delete')}</button></Card>)}</div>}
        {tab === 'USERS' && <div className="contents md:col-span-full">
            <div className="bg-white rounded-xl shadow border border-slate-100 overflow-hidden">
                <table className="w-full text-sm text-left">
                    <thead className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200">
                        <tr>
                            <th className="p-3">名前</th>
                            <th className="p-3">会員ランク</th>
                            <th className="p-3 text-center">アカデミー</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {allUsers.map(u => (
                            <tr key={u.uid} className="hover:bg-slate-50">
                                <td className="p-3">
                                    <div className="font-bold">{u.name}</div>
                                    <div className="text-xs text-slate-400">{u.email}</div>
                                </td>
                                <td className="p-3">
                                    <select 
                                        className="border p-1 rounded text-xs bg-slate-50"
                                        value={u.memberRank || 'NONE'}
                                        onChange={(e) => changeUserRank(u, e.target.value as MemberRank)}
                                    >
                                        <option value="NONE">なし</option>
                                        <option value="REGULAR">Regular (White)</option>
                                        <option value="GOLD">Gold</option>
                                        <option value="PREMIUM">Premium (Black)</option>
                                        <option value="SOCIO">Socio (Blue)</option>
                                    </select>
                                </td>
                                <td className="p-3 text-center">
                                    <button 
                                        onClick={() => toggleAcademyStatus(u)}
                                        className={`px-3 py-1 rounded-full text-xs font-bold transition-colors ${u.isAcademyMember ? 'bg-wave-600 text-white' : 'bg-slate-200 text-slate-500'}`}
                                    >
                                        {u.isAcademyMember ? '会員' : '未加入'}
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>}
      </div>

      <Modal isOpen={isNewsModalOpen} onClose={() => setIsNewsModalOpen(false)} title="ニュース作成"><div className="space-y-3"><input className="w-full border p-2 rounded" placeholder="Title" value={newsTitle} onChange={e => setNewsTitle(e.target.value)} /><select className="w-full border p-2 rounded" value={newsCategory} onChange={e => setNewsCategory(e.target.value as NewsCategory)}><option value="INFO">INFO</option><option value="RESULT">RESULT</option></select><textarea className="w-full border p-2 rounded h-24" placeholder="Body" value={newsBody} onChange={e => setNewsBody(e.target.value)} /><Button onClick={handleAddNews} className="w-full">投稿</Button></div></Modal>
      <Modal isOpen={isGameModalOpen} onClose={() => setIsGameModalOpen(false)} title="試合追加"><div className="space-y-3"><input type="date" className="w-full border p-2 rounded" value={gameDate} onChange={e => setGameDate(e.target.value)} /><input className="w-full border p-2 rounded" placeholder="対戦相手" value={gameOpponent} onChange={e => setGameOpponent(e.target.value)} /><Button onClick={handleAddGame} className="w-full">追加</Button></div></Modal>
      <Modal isOpen={isActionModalOpen} onClose={() => setIsActionModalOpen(false)} title="アクション追加"><div className="space-y-3"><input className="w-full border p-2 rounded" placeholder="タイトル" value={actionTitle} onChange={e => setActionTitle(e.target.value)} /><input type="number" className="w-full border p-2 rounded" value={actionPoints} onChange={e => setActionPoints(Number(e.target.value))} /><input className="w-full border p-2 rounded" placeholder="URL" value={actionUrl} onChange={e => setActionUrl(e.target.value)} /><Button onClick={handleAddAction} className="w-full">追加</Button></div></Modal>
      <Modal isOpen={isSponsorModalOpen} onClose={() => setIsSponsorModalOpen(false)} title="パートナー追加"><div className="space-y-3"><input className="w-full border p-2 rounded" placeholder="企業名" value={sponsorName} onChange={e => setSponsorName(e.target.value)} /><input className="w-full border p-2 rounded" placeholder="ロゴ画像URL" value={sponsorImage} onChange={e => setSponsorImage(e.target.value)} /><input className="w-full border p-2 rounded" placeholder="リンク先URL" value={sponsorLink} onChange={e => setSponsorLink(e.target.value)} /><Button onClick={handleAddSponsor} className="w-full">追加</Button></div></Modal>
      <Modal isOpen={isResultModalOpen} onClose={() => setIsResultModalOpen(false)} title="結果入力"><div className="space-y-4 text-center"><p className="font-bold">vs {selectedGame?.opponent}</p><div className="flex justify-center gap-2"><button onClick={() => setResultWinLose('WIN')} className={`px-4 py-2 rounded font-bold ${resultWinLose === 'WIN' ? 'bg-red-500 text-white' : 'bg-gray-200'}`}>WIN</button><button onClick={() => setResultWinLose('LOSE')} className={`px-4 py-2 rounded font-bold ${resultWinLose === 'LOSE' ? 'bg-blue-500 text-white' : 'bg-gray-200'}`}>LOSE</button></div><div className="flex justify-center gap-4"><input type="number" className="w-16 border p-2 text-center" value={scoreOwn} onChange={e => setScoreOwn(Number(e.target.value))} /> - <input type="number" className="w-16 border p-2 text-center" value={scoreOpp} onChange={e => setScoreOpp(Number(e.target.value))} /></div><select className="w-full border p-2" value={selectedMomPlayerId} onChange={e => setSelectedMomPlayerId(e.target.value)}><option value="">MOM選択</option>{players.map(p => <option key={p.playerId} value={p.playerId}>{p.name}</option>)}</select><Button onClick={handleSaveResult} className="w-full">保存</Button></div></Modal>
      <Modal isOpen={isAcademyModalOpen} onClose={() => setIsAcademyModalOpen(false)} title="アカデミーコンテンツ"><div className="space-y-3"><select className="w-full border p-2 rounded" value={academyType} onChange={e => setAcademyType(e.target.value as AcademyContentType)}><option value="NOTICE">お知らせ</option><option value="VIDEO">動画</option></select><input className="w-full border p-2 rounded" placeholder="タイトル" value={academyTitle} onChange={e => setAcademyTitle(e.target.value)} /><textarea className="w-full border p-2 rounded h-24" placeholder={academyType === 'VIDEO' ? "YouTube Video ID (e.g. dQw4w9WgXcQ)" : "お知らせ本文"} value={academyBody} onChange={e => setAcademyBody(e.target.value)} /><Button onClick={handleAddAcademy} className="w-full">投稿</Button></div></Modal>
    </div>
  );
};

// --- Mock/Placeholder Components for Missing Parts ---

const AcademyInfo: React.FC = () => {
    const { t } = useTranslation();
    const [content, setContent] = useState<AcademyContent[]>([]);
    useEffect(() => store.subscribeAcademyContent(setContent), []);

    return (
        <div className="space-y-6 animate-in fade-in">
            <div className="bg-wave-800 rounded-xl p-6 text-white text-center">
                <h2 className="text-2xl font-bold mb-2">Waves Academy</h2>
                <p className="text-slate-400 text-sm">プロが教える野球教室。会員限定コンテンツ配信中。</p>
            </div>

            {content.length === 0 ? (
                <div className="text-center py-10 text-slate-500 bg-white rounded-xl border border-slate-100">
                    <p>コンテンツはまだありません</p>
                </div>
            ) : (
                <div className="space-y-4">
                    {content.map(c => (
                        <div key={c.contentId} className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
                            {c.type === 'VIDEO' ? (
                                <div className="aspect-video w-full bg-black">
                                     <iframe 
                                         width="100%" 
                                         height="100%" 
                                         src={`https://www.youtube.com/embed/${c.body}`} 
                                         title={c.title} 
                                         frameBorder="0" 
                                         allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
                                         allowFullScreen
                                     ></iframe>
                                </div>
                            ) : null}
                            <div className="p-4">
                                <div className="flex items-center gap-2 mb-2">
                                    <Badge color={c.type === 'VIDEO' ? 'bg-red-100 text-red-700' : 'bg-blue-100 text-blue-700'}>
                                        {c.type === 'VIDEO' ? 'VIDEO' : 'NOTICE'}
                                    </Badge>
                                    <span className="text-xs text-slate-400">{new Date(c.createdAt).toLocaleDateString()}</span>
                                </div>
                                <h3 className="font-bold text-lg mb-2">{c.title}</h3>
                                {c.type === 'NOTICE' && <p className="text-slate-600 text-sm whitespace-pre-wrap">{c.body}</p>}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

const AdminDashboard: React.FC = () => <div className="p-4 bg-white rounded">Dashboard Placeholder</div>;
const AdminQrManager: React.FC = () => <div className="p-4 bg-white rounded">QR Manager Placeholder</div>;
const AdminStats: React.FC = () => <div className="p-4 bg-white rounded">Stats Placeholder</div>;
const AdminRedemptionManager: React.FC = () => <div className="p-4 bg-white rounded">Redemptions Placeholder</div>;

const FanDashboard: React.FC<{ user: User | null; onNavigate: (v: string) => void }> = ({ user, onNavigate }) => {
    const { t } = useTranslation();
    const [news, setNews] = useState<NewsItem[]>([]);
    
    useEffect(() => {
        return store.subscribeNews((items) => setNews(items.slice(0, 2)));
    }, []);

    return (
        <div className="space-y-6">
            {user ? <MemberCard user={user} /> : <div className="p-6 bg-slate-100 rounded-xl text-center text-slate-500">ログインして会員証を表示</div>}
            
            <div className="grid grid-cols-2 gap-4">
                <Button onClick={() => onNavigate('fan-earn')} className="h-24 flex-col">
                    <span className="text-2xl">⚡️</span>
                    <span>{t('nav.earn')}</span>
                </Button>
                 <Button onClick={() => onNavigate('fan-rewards')} variant="secondary" className="h-24 flex-col bg-slate-800">
                    <span className="text-2xl">🎁</span>
                    <span>{t('nav.rewards')}</span>
                </Button>
            </div>

            <div>
                <div className="flex justify-between items-center mb-2">
                    <h3 className="font-bold text-slate-700">Latest News</h3>
                    <button onClick={() => onNavigate('team-info')} className="text-xs text-wave-600">See All</button>
                </div>
                {news.map(n => (
                    <div key={n.newsId} className="bg-white p-3 rounded-lg border border-slate-100 mb-2">
                        <div className="text-xs text-slate-400">{new Date(n.createdAt).toLocaleDateString()}</div>
                        <div className="font-bold text-sm">{n.title}</div>
                    </div>
                ))}
            </div>
        </div>
    );
};

// --- Main App Component ---

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [currentView, setCurrentView] = useState('fan-dashboard');
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [initializing, setInitializing] = useState(true);

  useEffect(() => {
    store.seedInitialData();
    const unsubscribeAuth = FirebaseAuth.onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        await store.syncUser(firebaseUser);
        store.subscribeUser(firebaseUser.uid, (u) => {
           setUser(u);
           setInitializing(false);
        });
      } else {
        setUser(null);
        setInitializing(false);
      }
    });
    return () => unsubscribeAuth();
  }, []);

  const handleLogout = async () => {
    await FirebaseAuth.signOut(auth);
    setCurrentView('fan-dashboard');
  };

  const renderView = () => {
    switch(currentView) {
      case 'fan-dashboard': return <FanDashboard user={user} onNavigate={setCurrentView} />;
      case 'players': return <PlayerDirectory user={user} onLogin={() => setIsAuthOpen(true)} />;
      case 'team-info': return <TeamInfo />;
      case 'fan-earn': return <FanEarn user={user} onLogin={() => setIsAuthOpen(true)} />;
      case 'fan-rewards': return <FanRewards user={user} onLogin={() => setIsAuthOpen(true)} />;
      case 'academy': return <AcademyInfo />;
      
      // Admin Views
      case 'admin-dashboard': return user?.role === UserRole.ADMIN ? <AdminDashboard /> : <FanDashboard user={user} onNavigate={setCurrentView} />;
      case 'admin-events': return user?.role === UserRole.ADMIN ? <AdminQrManager /> : null;
      case 'admin-content': return user?.role === UserRole.ADMIN ? <AdminContentManager /> : null;
      case 'admin-stats': return user?.role === UserRole.ADMIN ? <AdminStats /> : null;
      case 'admin-redemptions': return user?.role === UserRole.ADMIN ? <AdminRedemptionManager /> : null;
      
      default: return <FanDashboard user={user} onNavigate={setCurrentView} />;
    }
  };

  if (initializing) return <div className="h-screen flex items-center justify-center bg-slate-50">Loading...</div>;

  return (
    <>
      <Layout 
        user={user} 
        currentView={currentView} 
        onNavigate={setCurrentView} 
        onLogout={handleLogout}
        onLogin={() => setIsAuthOpen(true)}
      >
        {renderView()}
      </Layout>
      {isAuthOpen && <div className="fixed inset-0 z-[100]"><AuthScreen onClose={() => setIsAuthOpen(false)} /></div>}
    </>
  );
};

export default App;
