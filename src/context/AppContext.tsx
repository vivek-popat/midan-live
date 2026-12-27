import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  INITIAL_COMMUNITY_CHANNELS,
  INITIAL_MOD_QUEUE,
  INITIAL_NOTIFICATIONS,
} from '../data/editorial';
import { INITIAL_CHAT_BY_MATCH, INITIAL_MATCHES, SIMULATED_CHAT_POOL } from '../data/matches';
import { TRANSLATIONS } from '../data/countries';
import type {
  ChatMessage,
  CommunityChannel,
  CountryCode,
  Match,
  ModerationItem,
  NotificationItem,
  SportRailGroup,
  UserPreferences,
} from '../types';

export interface ToastMessage {
  id: string;
  text: string;
  tone?: 'default' | 'success' | 'warn';
}

export interface UserProfile {
  signedIn: boolean;
  name: string;
  email: string;
  handle: string;
  plan: 'free' | 'premium';
  onboarded: boolean;
  preferredSports: string[];
}

export interface WatchPartyState {
  active: boolean;
  code: string;
  hostName: string;
  participants: string[];
  messages: { id: string; author: string; text: string; time: string }[];
  lastReaction?: { id: string; emoji: string; author: string };
}

const DEFAULT_PREFS: UserPreferences = {
  theme: 'dark',
  country: 'ALL',
  uiLanguage: 'en',
  commentaryLanguage: 'en',
  myTimeZone: 'IST',
  quality: 'Auto',
  captions: false,
  autoplay: true,
  lowDataMode: false,
  notificationsLive: true,
  notificationsScores: true,
  notificationsTransfers: true,
  notificationsReminders: true,
  privateProfile: false,
  personalizedHome: true,
  currency: 'USD',
};

const DEFAULT_USER: UserProfile = {
  signedIn: false,
  name: 'Guest Viewer',
  email: '',
  handle: '@guest_midan',
  plan: 'free',
  onboarded: true,
  preferredSports: ['cricket', 'kabaddi', 'ice-hockey', 'rugby-union'],
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return { ...(typeof fallback === 'object' && !Array.isArray(fallback) && fallback !== null ? fallback : {}), ...JSON.parse(raw) } as T;
  } catch {
    return fallback;
  }
}

function readRawStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

interface AppContextValue {
  prefs: UserPreferences;
  updatePrefs: (partial: Partial<UserPreferences>) => void;
  t: (typeof TRANSLATIONS)['en'];
  matches: Match[];
  scoreFlashIds: Record<string, number>;
  activeRailSport: SportRailGroup | 'all';
  setActiveRailSport: (sport: SportRailGroup | 'all') => void;
  selectedLeagueId: string | 'all';
  setSelectedLeagueId: (leagueId: string | 'all') => void;
  favorites: string[];
  toggleFavorite: (matchId: string) => void;
  followedTeams: string[];
  toggleFollowTeam: (teamId: string) => void;
  reminders: string[];
  toggleReminder: (matchId: string, label?: string) => void;
  watchHistory: string[];
  recordWatch: (matchId: string) => void;
  likesMap: Record<string, 'like' | 'dislike'>;
  toggleMatchReaction: (matchId: string, kind: 'like' | 'dislike') => void;
  pollVotes: Record<string, string>;
  votePoll: (matchId: string, pollId: string, optionId: string) => void;
  chatByMatch: Record<string, ChatMessage[]>;
  sendChatMessage: (matchId: string, text: string, role?: 'viewer' | 'broadcaster') => void;
  reactChatMessage: (matchId: string, msgId: string) => void;
  reportChatMessage: (matchId: string, msgId: string) => void;
  mutedUsers: string[];
  toggleMuteUser: (username: string) => void;
  notifications: NotificationItem[];
  markAllNotificationsRead: () => void;
  markNotificationRead: (id: string) => void;
  toasts: ToastMessage[];
  showToast: (text: string, tone?: 'default' | 'success' | 'warn') => void;
  dismissToast: (id: string) => void;
  user: UserProfile;
  setUser: React.Dispatch<React.SetStateAction<UserProfile>>;
  authModalOpen: boolean;
  setAuthModalOpen: (open: boolean) => void;
  searchPaletteOpen: boolean;
  setSearchPaletteOpen: (open: boolean) => void;
  onboardingOpen: boolean;
  setOnboardingOpen: (open: boolean) => void;
  multiViewIds: string[];
  toggleMultiViewMatch: (matchId: string) => void;
  setMultiViewIds: React.Dispatch<React.SetStateAction<string[]>>;
  communityChannels: CommunityChannel[];
  addCommunityChannel: (channel: CommunityChannel) => void;
  startTestStream: (title: string, sportId: string, country: 'IN' | 'CA' | 'US' | 'NZ', leagueId?: string) => string;
  modQueue: ModerationItem[];
  handleModAction: (id: string, status: 'approved' | 'removed') => void;
  slowMode: boolean;
  setSlowMode: (v: boolean) => void;
  bannedWords: string[];
  setBannedWords: React.Dispatch<React.SetStateAction<string[]>>;
  watchParty: WatchPartyState;
  startWatchParty: (matchId: string) => void;
  sendPartyMessage: (text: string) => void;
  sendPartyReaction: (emoji: string) => void;
  closeWatchParty: () => void;
  setCountryGlobal: (c: CountryCode) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

const CHAT_AUTHORS = ['punjab_express', 'torontorink', 'seattle_hawks', 'kiwi_whanau', 'mumbai_fan', 'calgary_curler', 'rotorua_09', 'austin_dirt'];

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [prefs, setPrefs] = useState<UserPreferences>(() => readStorage('midan-prefs', DEFAULT_PREFS));
  const [matches, setMatches] = useState<Match[]>(INITIAL_MATCHES);
  const [scoreFlashIds, setScoreFlashIds] = useState<Record<string, number>>({});
  const [activeRailSport, setActiveRailSport] = useState<SportRailGroup | 'all'>('all');
  const [selectedLeagueId, setSelectedLeagueId] = useState<string | 'all'>('all');

  const [favorites, setFavorites] = useState<string[]>(() => readRawStorage('midan-favorites', ['m-cricket-live', 'm-kushti-live']));
  const [followedTeams, setFollowedTeams] = useState<string[]>(() => readRawStorage('midan-followed-teams', ['t-deccan-royals', 't-harbour-storm']));
  const [reminders, setReminders] = useState<string[]>(() => readRawStorage('midan-reminders', ['m-netball-up']));
  const [watchHistory, setWatchHistory] = useState<string[]>(() => readRawStorage('midan-history', ['m-cricket-live', 'm-hockey-live']));
  const [likesMap, setLikesMap] = useState<Record<string, 'like' | 'dislike'>>(() => readRawStorage('midan-likes', {}));
  const [pollVotes, setPollVotes] = useState<Record<string, string>>(() => readRawStorage('midan-polls', {}));
  const [chatByMatch, setChatByMatch] = useState<Record<string, ChatMessage[]>>(INITIAL_CHAT_BY_MATCH);
  const [mutedUsers, setMutedUsers] = useState<string[]>(() => readRawStorage('midan-muted', []));
  const [notifications, setNotifications] = useState<NotificationItem[]>(INITIAL_NOTIFICATIONS);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [user, setUser] = useState<UserProfile>(() => readStorage('midan-user', DEFAULT_USER));
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [searchPaletteOpen, setSearchPaletteOpen] = useState(false);
  const [onboardingOpen, setOnboardingOpen] = useState(false);
  const [multiViewIds, setMultiViewIds] = useState<string[]>([
    'm-cricket-live',
    'm-hockey-live',
    'm-gridiron-live',
    'm-rugby-live',
  ]);
  const [communityChannels, setCommunityChannels] = useState<CommunityChannel[]>(() =>
    readRawStorage('midan-channels', INITIAL_COMMUNITY_CHANNELS)
  );
  const [modQueue, setModQueue] = useState<ModerationItem[]>(INITIAL_MOD_QUEUE);
  const [slowMode, setSlowMode] = useState(true);
  const [bannedWords, setBannedWords] = useState<string[]>(['mirror', 'spamlink', 'scam']);
  const [watchParty, setWatchParty] = useState<WatchPartyState>({
    active: false,
    code: 'MDN-4829',
    hostName: 'You',
    participants: ['You', 'Priya (Toronto)', 'Amandeep (Amritsar)', 'Rohan (Auckland)'],
    messages: [
      { id: 'wp-1', author: 'Priya (Toronto)', text: 'Morning everyone! Coffee ready for the final overs.', time: 'now' },
      { id: 'wp-2', author: 'Amandeep (Amritsar)', text: 'Audio is super clear from Punjab too!', time: '1m' },
    ],
  });

  const tickRef = useRef(0);

  // Persist to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('midan-prefs', JSON.stringify(prefs));
      localStorage.setItem('midan-theme', prefs.theme);
    } catch {}
    const root = document.documentElement;
    if (prefs.theme === 'dark') root.classList.add('dark');
    else root.classList.remove('dark');
    root.setAttribute('data-country', prefs.country);
  }, [prefs]);

  useEffect(() => {
    try { localStorage.setItem('midan-favorites', JSON.stringify(favorites)); } catch {}
  }, [favorites]);
  useEffect(() => {
    try { localStorage.setItem('midan-followed-teams', JSON.stringify(followedTeams)); } catch {}
  }, [followedTeams]);
  useEffect(() => {
    try { localStorage.setItem('midan-reminders', JSON.stringify(reminders)); } catch {}
  }, [reminders]);
  useEffect(() => {
    try { localStorage.setItem('midan-history', JSON.stringify(watchHistory)); } catch {}
  }, [watchHistory]);
  useEffect(() => {
    try { localStorage.setItem('midan-likes', JSON.stringify(likesMap)); } catch {}
  }, [likesMap]);
  useEffect(() => {
    try { localStorage.setItem('midan-polls', JSON.stringify(pollVotes)); } catch {}
  }, [pollVotes]);
  useEffect(() => {
    try { localStorage.setItem('midan-muted', JSON.stringify(mutedUsers)); } catch {}
  }, [mutedUsers]);
  useEffect(() => {
    try { localStorage.setItem('midan-user', JSON.stringify(user)); } catch {}
  }, [user]);
  useEffect(() => {
    try { localStorage.setItem('midan-channels', JSON.stringify(communityChannels)); } catch {}
  }, [communityChannels]);

  // Global keyboard shortcuts: Cmd/Ctrl+K opens search
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const showToast = useCallback((text: string, tone: 'default' | 'success' | 'warn' = 'default') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { id, text, tone }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 3200);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const updatePrefs = useCallback((partial: Partial<UserPreferences>) => {
    setPrefs((prev) => ({ ...prev, ...partial }));
  }, []);

  const setCountryGlobal = useCallback((country: CountryCode) => {
    setPrefs((prev) => ({ ...prev, country }));
    setSelectedLeagueId('all');
  }, []);

  // Deterministic Live Simulation Engine (pauses when tab is hidden)
  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const intervalMs = prefersReduced ? 6000 : 2800;

    const timer = window.setInterval(() => {
      if (document.hidden) return;
      tickRef.current += 1;
      const tick = tickRef.current;
      const flashed: Record<string, number> = {};

      setMatches((prevMatches) =>
        prevMatches.map((m, idx) => {
          if (m.status !== 'live') return m;

          const seed = (tick * 13 + idx * 7) % 100;
          const viewerDelta = ((seed % 21) - 8) * 14;
          const nextViewers = Math.max(1200, m.viewers + viewerDelta);
          const nextClockSec = m.clockSeconds + 3;
          let nextHome = m.homeScore;
          let nextAway = m.awayScore;
          let nextHomeDisp = m.homeScoreDisplay;
          let nextClock = m.clock;
          let nextPoss = Math.max(32, Math.min(68, m.possessionHome + ((seed % 5) - 2)));
          let updatedEvents = m.events;

          let nextCricket = m.cricket;
          if (m.cricket && tick % 2 === 0) {
            const runsOptions = [0, 1, 1, 2, 4, 1, 6, 0, 1, 4];
            const ballRuns = runsOptions[(tick + idx) % runsOptions.length];
            const nextBallsTotal = m.cricket.overs * 6 + m.cricket.ballsInOver + 1;
            const nOvers = Math.floor(nextBallsTotal / 6);
            const nBalls = nextBallsTotal % 6;
            const cappedOvers = nOvers >= 20 ? 17 : nOvers;
            const cappedBalls = nOvers >= 20 ? 1 : nBalls;
            const nextRuns = m.homeScore + (nOvers >= 20 ? -12 : ballRuns);
            nextHome = Math.max(40, nextRuns);
            nextHomeDisp = `${nextHome}/${m.cricket.wickets} (${cappedOvers}.${cappedBalls})`;
            nextClock = `${cappedOvers}.${cappedBalls} ov`;
            const ballLabel = String(ballRuns);
            const runRate = Number((nextHome / Math.max(1, cappedOvers + cappedBalls / 6)).toFixed(2));
            const winProb = Math.max(25, Math.min(96, m.cricket.winProbHome + (ballRuns >= 4 ? 2 : ballRuns === 0 ? -1 : 0)));
            nextCricket = {
              ...m.cricket,
              overs: cappedOvers,
              ballsInOver: cappedBalls,
              runRate,
              winProbHome: winProb,
              recentBalls: [...m.cricket.recentBalls.slice(-5), ballLabel],
              commentary:
                ballRuns >= 4
                  ? [
                      {
                        ball: `${cappedOvers}.${cappedBalls}`,
                        outcome: ballLabel,
                        text:
                          ballRuns === 6
                            ? 'Launched high and handsome over long-on for SIX!'
                            : 'Crisp timing finds the gap across the outfield for FOUR!',
                      },
                      ...m.cricket.commentary.slice(0, 5),
                    ]
                  : m.cricket.commentary,
            };
            if (ballRuns >= 4) {
              flashed[m.id] = Date.now();
              updatedEvents = [
                {
                  id: `ev-auto-${m.id}-${tick}`,
                  minuteOrTime: `${cappedOvers}.${cappedBalls}`,
                  type: 'score',
                  side: 'home',
                  title: ballRuns === 6 ? 'SIX cleared cleanly!' : 'FOUR pierced the ring',
                  detail: 'Live ball-by-ball update from the broadcast desk.',
                },
                ...m.events.slice(0, 7),
              ];
            }
          } else if (m.kabaddi) {
            const mins = Math.floor(nextClockSec / 60) % 40;
            const secs = nextClockSec % 60;
            nextClock = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
            if (tick % 3 === 0) {
              const side: 'home' | 'away' = tick % 6 === 0 ? 'home' : 'away';
              const pts = seed % 5 === 0 ? 2 : 1;
              if (side === 'home') nextHome += pts;
              else nextAway += pts;
              flashed[m.id] = Date.now();
              m.kabaddi &&
                (updatedEvents = [
                  {
                    id: `ev-kb-${tick}`,
                    minuteOrTime: nextClock,
                    type: 'raid',
                    side,
                    title: pts === 2 ? 'Two-point raid swing' : 'Clean touch point claimed',
                    detail: `${side === 'home' ? m.kabaddi.activeRaider : 'Visiting raider'} crosses the midline safely.`,
                  },
                  ...m.events.slice(0, 6),
                ]);
              return {
                ...m,
                homeScore: nextHome,
                awayScore: nextAway,
                clock: nextClock,
                clockSeconds: nextClockSec,
                viewers: nextViewers,
                possessionHome: nextPoss,
                events: updatedEvents,
                kabaddi: {
                  ...m.kabaddi,
                  homeRaidPts: m.kabaddi.homeRaidPts + (side === 'home' ? pts : 0),
                  awayRaidPts: m.kabaddi.awayRaidPts + (side === 'away' ? pts : 0),
                  raids: [
                    {
                      id: `rd-${tick}`,
                      minute: nextClock,
                      side,
                      raider: side === 'home' ? m.kabaddi.activeRaider : 'Omkar Sawant',
                      pts,
                      note: pts === 2 ? 'Multi-point escape on right cover' : 'Quick bonus & midline return',
                    },
                    ...m.kabaddi.raids.slice(0, 6),
                  ],
                },
              };
            }
          } else if (m.kushti) {
            const mins = Math.floor(nextClockSec / 60) % 5;
            const secs = nextClockSec % 60;
            nextClock = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
            if (tick % 4 === 0) {
              const bump = seed % 2 === 0 ? 'home' : 'away';
              if (bump === 'home') nextHome += 1;
              else nextAway += 1;
              flashed[m.id] = Date.now();
            }
            const nextPinH = Math.max(15, Math.min(88, m.kushti.homePinProgress + ((seed % 9) - 4)));
            const nextPinA = Math.max(12, Math.min(72, m.kushti.awayPinProgress + ((seed % 7) - 3)));
            return {
              ...m,
              homeScore: nextHome,
              awayScore: nextAway,
              clock: nextClock,
              clockSeconds: nextClockSec,
              viewers: nextViewers,
              kushti: { ...m.kushti, homePinProgress: nextPinH, awayPinProgress: nextPinA },
            };
          } else if (m.hockey) {
            const mins = Math.max(0, 19 - (Math.floor(nextClockSec / 60) % 20));
            const secs = 59 - (nextClockSec % 60);
            nextClock = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
            const shotHome = tick % 3 === 0 ? 1 : 0;
            const shotAway = tick % 4 === 0 ? 1 : 0;
            return {
              ...m,
              clock: nextClock,
              clockSeconds: nextClockSec,
              viewers: nextViewers,
              possessionHome: nextPoss,
              hockey: {
                ...m.hockey,
                homeShots: m.hockey.homeShots + shotHome,
                awayShots: m.hockey.awayShots + shotAway,
              },
            };
          } else if (m.curling) {
            const shifted = m.curling.stones.map((s, si) => ({
              ...s,
              x: Math.max(30, Math.min(70, s.x + (si === 0 ? ((tick % 3) - 1) * 0.6 : 0))),
              y: Math.max(30, Math.min(78, s.y + (si === 1 ? ((tick % 3) - 1) * 0.5 : 0))),
            }));
            return { ...m, viewers: nextViewers, curling: { ...m.curling, stones: shifted } };
          } else if (m.rodeo) {
            const nextRide = Number(((m.rodeo.rideClock + 0.6) % 8.0).toFixed(1));
            nextClock = `${nextRide.toFixed(1)}s / 8s`;
            return { ...m, clock: nextClock, viewers: nextViewers, rodeo: { ...m.rodeo, rideClock: nextRide } };
          } else {
            const mins = Math.floor(nextClockSec / 60) % 90;
            const secs = nextClockSec % 60;
            nextClock = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
            if (tick % 5 === 0 && seed > 72) {
              nextHome += m.sportId === 'rugby-union' ? 3 : m.sportId === 'american-football' ? 3 : 1;
              flashed[m.id] = Date.now();
            }
          }

          return {
            ...m,
            homeScore: nextHome,
            awayScore: nextAway,
            homeScoreDisplay: nextHomeDisp,
            clock: nextClock,
            clockSeconds: nextClockSec,
            viewers: nextViewers,
            possessionHome: nextPoss,
            events: updatedEvents,
            cricket: nextCricket,
          };
        })
      );

      if (Object.keys(flashed).length > 0) {
        setScoreFlashIds((prev) => ({ ...prev, ...flashed }));
      }

      // Periodically inject a realistic viewer chat message on flagship live matches
      if (tick % 3 === 0) {
        const liveTargets = ['m-cricket-live', 'm-kushti-live', 'm-hockey-live', 'm-kiorahi-live', 'm-kabaddi-live', 'm-rodeo-live', 'm-rugby-live'];
        const target = liveTargets[tick % liveTargets.length];
        const msgText = SIMULATED_CHAT_POOL[(tick * 3) % SIMULATED_CHAT_POOL.length];
        const author = CHAT_AUTHORS[(tick * 5) % CHAT_AUTHORS.length];
        setChatByMatch((prev) => ({
          ...prev,
          [target]: [
            ...(prev[target] || []).slice(-24),
            {
              id: `sim-${tick}-${target}`,
              author,
              text: msgText,
              timestamp: 'now',
              reactions: (tick % 7) + 1,
            },
          ],
        }));
      }
    }, intervalMs);

    return () => window.clearInterval(timer);
  }, []);

  const toggleFavorite = useCallback(
    (matchId: string) => {
      setFavorites((prev) => {
        const exists = prev.includes(matchId);
        showToast(exists ? 'Removed from favorites' : 'Saved to favorites', 'success');
        return exists ? prev.filter((id) => id !== matchId) : [...prev, matchId];
      });
    },
    [showToast]
  );

  const toggleFollowTeam = useCallback(
    (teamId: string) => {
      setFollowedTeams((prev) => {
        const exists = prev.includes(teamId);
        showToast(exists ? 'Unfollowed team' : 'Following team — updates enabled', 'success');
        return exists ? prev.filter((id) => id !== teamId) : [...prev, teamId];
      });
    },
    [showToast]
  );

  const toggleReminder = useCallback(
    (matchId: string, label?: string) => {
      setReminders((prev) => {
        const exists = prev.includes(matchId);
        showToast(
          exists
            ? 'Reminder cleared'
            : `Reminder set${label ? ` for ${label}` : ''} (IST/ET/PT/NZT)`,
          'success'
        );
        return exists ? prev.filter((id) => id !== matchId) : [...prev, matchId];
      });
    },
    [showToast]
  );

  const recordWatch = useCallback((matchId: string) => {
    setWatchHistory((prev) => [matchId, ...prev.filter((id) => id !== matchId)].slice(0, 12));
  }, []);

  const toggleMatchReaction = useCallback(
    (matchId: string, kind: 'like' | 'dislike') => {
      setLikesMap((prev) => {
        const current = prev[matchId];
        const next = { ...prev };
        if (current === kind) {
          delete next[matchId];
        } else {
          next[matchId] = kind;
          showToast(kind === 'like' ? 'Liked broadcast' : 'Feedback noted');
        }
        return next;
      });
    },
    [showToast]
  );

  const votePoll = useCallback(
    (matchId: string, pollId: string, optionId: string) => {
      const key = `${matchId}:${pollId}`;
      if (pollVotes[key]) return;
      setPollVotes((prev) => ({ ...prev, [key]: optionId }));
      setMatches((prev) =>
        prev.map((m) =>
          m.id !== matchId
            ? m
            : {
                ...m,
                polls: m.polls.map((p) =>
                  p.id !== pollId
                    ? p
                    : {
                        ...p,
                        options: p.options.map((o) =>
                          o.id === optionId ? { ...o, votes: o.votes + 1 } : o
                        ),
                      }
                ),
              }
        )
      );
      showToast('Vote recorded!', 'success');
    },
    [pollVotes, showToast]
  );

  const sendChatMessage = useCallback(
    (matchId: string, text: string, role: 'viewer' | 'broadcaster' = 'viewer') => {
      const clean = text.trim();
      if (!clean) return;
      const lower = clean.toLowerCase();
      if (bannedWords.some((w) => w && lower.includes(w.toLowerCase()))) {
        showToast('Message held by chat moderation filter', 'warn');
        setModQueue((prev) => [
          {
            id: `mod-${Date.now()}`,
            author: user.signedIn ? user.handle : 'you_guest',
            message: clean,
            reason: 'Matched banned word filter',
            timestamp: 'just now',
            status: 'pending',
          },
          ...prev,
        ]);
        return;
      }
      setChatByMatch((prev) => ({
        ...prev,
        [matchId]: [
          ...(prev[matchId] || []),
          {
            id: `msg-${Date.now()}`,
            author: user.signedIn ? user.name : 'You',
            role,
            text: clean,
            timestamp: 'now',
            reactions: 0,
          },
        ],
      }));
    },
    [bannedWords, showToast, user]
  );

  const reactChatMessage = useCallback((matchId: string, msgId: string) => {
    setChatByMatch((prev) => ({
      ...prev,
      [matchId]: (prev[matchId] || []).map((m) =>
        m.id === msgId ? { ...m, reactions: m.reactions + 1 } : m
      ),
    }));
  }, []);

  const reportChatMessage = useCallback(
    (matchId: string, msgId: string) => {
      setChatByMatch((prev) => ({
        ...prev,
        [matchId]: (prev[matchId] || []).map((m) =>
          m.id === msgId ? { ...m, reported: true } : m
        ),
      }));
      showToast('Message reported to moderators', 'warn');
    },
    [showToast]
  );

  const toggleMuteUser = useCallback(
    (username: string) => {
      setMutedUsers((prev) => {
        const exists = prev.includes(username);
        showToast(exists ? `Unmuted ${username}` : `Muted ${username}`);
        return exists ? prev.filter((u) => u !== username) : [...prev, username];
      });
    },
    [showToast]
  );

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    showToast('All notifications marked read');
  }, [showToast]);

  const markNotificationRead = useCallback((id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  }, []);

  const toggleMultiViewMatch = useCallback(
    (matchId: string) => {
      setMultiViewIds((prev) => {
        if (prev.includes(matchId)) return prev.filter((id) => id !== matchId);
        if (prev.length >= 4) {
          showToast('Multi-View holds up to 4 live feeds', 'warn');
          return prev;
        }
        return [...prev, matchId];
      });
    },
    [showToast]
  );

  const addCommunityChannel = useCallback(
    (channel: CommunityChannel) => {
      setCommunityChannels((prev) => [channel, ...prev]);
      showToast(`Channel "${channel.name}" created!`, 'success');
    },
    [showToast]
  );

  const startTestStream = useCallback(
    (title: string, sportId: string, country: 'IN' | 'CA' | 'US' | 'NZ', leagueId?: string) => {
      const id = `m-test-${Date.now()}`;
      const newMatch: Match = {
        id,
        title: title || 'Community Test Stream',
        sportId,
        leagueId: leagueId || 'lg-gully-t10',
        country,
        status: 'live',
        homeTeamId: country === 'IN' ? 't-lane-kings' : country === 'CA' ? 't-muskoka-pines' : country === 'NZ' ? 't-canty-college-a' : 't-pacific-condors',
        awayTeamId: country === 'IN' ? 't-station-strikers' : country === 'CA' ? 't-algoma-drifters' : country === 'NZ' ? 't-riccarton-high' : 't-heartland-redhawks',
        homeScore: 0,
        awayScore: 0,
        clock: '00:12',
        clockSeconds: 12,
        period: 'Test Broadcast',
        matchday: 'Community Go Live Preview',
        venue: 'Local Community Ground',
        startTimeISO: new Date().toISOString(),
        viewers: 148,
        broadcaster: user.signedIn ? user.name : 'Your Community Club',
        likes: 24,
        dislikes: 0,
        isCommunity: true,
        possessionHome: 50,
        stats: [{ label: 'Active Viewers', home: 148, away: 0 }],
        events: [
          { id: 'ev-test-1', minuteOrTime: '00:01', type: 'info', side: 'neutral', title: 'Test stream online', detail: 'Simulated viewers & chat connected cleanly.' },
        ],
        lineups: {
          label: 'Broadcast Crew',
          home: [{ name: user.signedIn ? user.name : 'Club Host', role: 'Broadcaster', num: 'ON' }],
          away: [{ name: 'Volunteer Cam', role: 'Camera 1', num: 'HD' }],
        },
        h2h: { played: 1, homeWins: 1, awayWins: 0, draws: 0, lastMeetings: [] },
        polls: [
          {
            id: 'poll-test',
            question: 'How is the stream audio & picture?',
            options: [
              { id: 'pt-1', label: 'Crystal clear', votes: 19 },
              { id: 'pt-2', label: 'Slightly quiet', votes: 3 },
            ],
          },
        ],
        captionsSample: ['Test stream broadcast active — simulated captions ready.'],
      };
      setMatches((prev) => [newMatch, ...prev]);
      setChatByMatch((prev) => ({
        ...prev,
        [id]: [
          { id: 'tc-1', author: 'club_supporter', text: 'Audio coming through loud and clear! Great camera angle.', timestamp: 'now', reactions: 3 },
          { id: 'tc-2', author: 'uncle_toronto', text: 'Watching live from abroad — thank you for streaming!', timestamp: 'now', reactions: 5 },
        ],
      }));
      showToast('Test stream started with simulated viewers!', 'success');
      return id;
    },
    [showToast, user]
  );

  const handleModAction = useCallback(
    (id: string, status: 'approved' | 'removed') => {
      setModQueue((prev) => prev.map((item) => (item.id === id ? { ...item, status } : item)));
      showToast(status === 'approved' ? 'Message approved' : 'Message removed', status === 'approved' ? 'success' : 'warn');
    },
    [showToast]
  );

  const startWatchParty = useCallback(
    (matchId: string) => {
      const code = `MDN-${String(Math.abs(matchId.length * 417 + 1234)).slice(0, 4)}`;
      setWatchParty((prev) => ({ ...prev, active: true, code }));
      showToast(`Family Watch Party created (${code})`, 'success');
    },
    [showToast]
  );

  const sendPartyMessage = useCallback(
    (text: string) => {
      if (!text.trim()) return;
      setWatchParty((prev) => ({
        ...prev,
        messages: [
          ...prev.messages,
          { id: `wp-${Date.now()}`, author: user.signedIn ? user.name : 'You', text: text.trim(), time: 'now' },
        ],
      }));
    },
    [user]
  );

  const sendPartyReaction = useCallback((emoji: string) => {
    setWatchParty((prev) => ({
      ...prev,
      lastReaction: { id: `rx-${Date.now()}`, emoji, author: 'You' },
    }));
  }, []);

  const closeWatchParty = useCallback(() => {
    setWatchParty((prev) => ({ ...prev, active: false }));
  }, []);

  const t = useMemo(() => TRANSLATIONS[prefs.uiLanguage] || TRANSLATIONS.en, [prefs.uiLanguage]);

  const value = useMemo<AppContextValue>(
    () => ({
      prefs,
      updatePrefs,
      t,
      matches,
      scoreFlashIds,
      activeRailSport,
      setActiveRailSport,
      selectedLeagueId,
      setSelectedLeagueId,
      favorites,
      toggleFavorite,
      followedTeams,
      toggleFollowTeam,
      reminders,
      toggleReminder,
      watchHistory,
      recordWatch,
      likesMap,
      toggleMatchReaction,
      pollVotes,
      votePoll,
      chatByMatch,
      sendChatMessage,
      reactChatMessage,
      reportChatMessage,
      mutedUsers,
      toggleMuteUser,
      notifications,
      markAllNotificationsRead,
      markNotificationRead,
      toasts,
      showToast,
      dismissToast,
      user,
      setUser,
      authModalOpen,
      setAuthModalOpen,
      searchPaletteOpen,
      setSearchPaletteOpen,
      onboardingOpen,
      setOnboardingOpen,
      multiViewIds,
      toggleMultiViewMatch,
      setMultiViewIds,
      communityChannels,
      addCommunityChannel,
      startTestStream,
      modQueue,
      handleModAction,
      slowMode,
      setSlowMode,
      bannedWords,
      setBannedWords,
      watchParty,
      startWatchParty,
      sendPartyMessage,
      sendPartyReaction,
      closeWatchParty,
      setCountryGlobal,
    }),
    [
      prefs,
      updatePrefs,
      t,
      matches,
      scoreFlashIds,
      activeRailSport,
      selectedLeagueId,
      favorites,
      toggleFavorite,
      followedTeams,
      toggleFollowTeam,
      reminders,
      toggleReminder,
      watchHistory,
      recordWatch,
      likesMap,
      toggleMatchReaction,
      pollVotes,
      votePoll,
      chatByMatch,
      sendChatMessage,
      reactChatMessage,
      reportChatMessage,
      mutedUsers,
      toggleMuteUser,
      notifications,
      markAllNotificationsRead,
      markNotificationRead,
      toasts,
      showToast,
      dismissToast,
      user,
      authModalOpen,
      searchPaletteOpen,
      onboardingOpen,
      multiViewIds,
      toggleMultiViewMatch,
      communityChannels,
      addCommunityChannel,
      startTestStream,
      modQueue,
      handleModAction,
      slowMode,
      bannedWords,
      watchParty,
      startWatchParty,
      sendPartyMessage,
      sendPartyReaction,
      closeWatchParty,
      setCountryGlobal,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
