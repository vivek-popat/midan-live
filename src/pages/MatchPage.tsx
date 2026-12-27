import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  CalendarPlus,
  Copy,
  Eye,
  Flag,
  Heart,
  Maximize,
  Pause,
  PictureInPicture2,
  Play,
  Send,
  Share2,
  Subtitles,
  ThumbsDown,
  ThumbsUp,
  Users,
  Volume2,
  VolumeX,
  VolumeX as MuteUserIcon,
  X,
} from 'lucide-react';
import { COMMENTARY_LANGUAGES, getCountryMeta } from '../data/countries';
import { getLeagueById, getTeamById } from '../data/leaguesTeams';
import { getSportById } from '../data/sports';
import { useApp } from '../context/AppContext';
import type { CommentaryLanguage } from '../types';
import { navigate } from '../utils/router';
import { downloadMatchICS, formatDuration, formatViewerCount } from '../utils/time';
import { EmptyState, LiveBadge, TeamCrest, TimeZoneStrip } from '../components/common/SharedUI';
import { HLS_STREAM_CONFIG, SportVisualizer } from '../components/visualizers/SportVisualizer';

export const MatchPage: React.FC<{ matchId?: string }> = ({ matchId }) => {
  const {
    matches,
    prefs,
    updatePrefs,
    recordWatch,
    followedTeams,
    toggleFollowTeam,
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
    slowMode,
    showToast,
    scoreFlashIds,
    watchParty,
    startWatchParty,
    sendPartyMessage,
    sendPartyReaction,
    closeWatchParty,
    t,
  } = useApp();

  const match = matches.find((m) => m.id === matchId);
  const playerContainerRef = useRef<HTMLDivElement>(null);

  const [playing, setPlaying] = useState(true);
  const [muted, setMuted] = useState(false);
  const [volume, setVolume] = useState(82);
  const [showQualityMenu, setShowQualityMenu] = useState(false);
  const [showLangMenu, setShowLangMenu] = useState(false);
  const [hlsMode, setHlsMode] = useState(false);
  const [seekSec, setSeekSec] = useState(420);
  const [activeTab, setActiveTab] = useState<'stats' | 'events' | 'lineups' | 'h2h' | 'polls'>('stats');
  const [chatInput, setChatInput] = useState('');
  const [partyInput, setPartyInput] = useState('');
  const [captionIndex, setCaptionIndex] = useState(0);

  useEffect(() => {
    if (match) recordWatch(match.id);
  }, [match?.id, recordWatch]);

  useEffect(() => {
    if (!prefs.captions || !match || !playing) return;
    const id = window.setInterval(() => {
      setCaptionIndex((i) => (i + 1) % Math.max(1, match.captionsSample.length));
    }, 4500);
    return () => window.clearInterval(id);
  }, [prefs.captions, match, playing]);

  const otherLive = useMemo(
    () => matches.filter((m) => m.status === 'live' && m.id !== matchId).slice(0, 5),
    [matches, matchId]
  );

  if (!match) {
    return (
      <EmptyState
        title="Match not found"
        description="This stream link may have moved or ended. Explore active broadcasts on the Live page."
        actionLabel="Browse Live Streams"
        onAction={() => navigate('/live')}
      />
    );
  }

  const home = getTeamById(match.homeTeamId);
  const away = getTeamById(match.awayTeamId);
  const sport = getSportById(match.sportId);
  const league = getLeagueById(match.leagueId);
  const countryMeta = getCountryMeta(match.country);
  const messages = (chatByMatch[match.id] || []).filter((m) => !mutedUsers.includes(m.author));
  const myReaction = likesMap[match.id];
  const flash = Boolean(scoreFlashIds[match.id] && Date.now() - scoreFlashIds[match.id] < 1200);

  const handleShare = async () => {
    const url = window.location.href;
    try {
      await navigator.clipboard.writeText(url);
    } catch {}
    showToast('Match link copied to clipboard', 'success');
  };

  const handleFullscreen = () => {
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    } else {
      playerContainerRef.current?.requestFullscreen?.().catch(() => {
        showToast('Fullscreen not permitted in this viewport', 'warn');
      });
    }
  };

  const handlePiP = () => {
    showToast('Picture-in-Picture simulated mode active', 'default');
  };

  const handleSendChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    sendChatMessage(match.id, chatInput);
    setChatInput('');
  };

  return (
    <div className="space-y-5">
      {/* Breadcrumb */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => navigate('/live')}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-muted)] hover:text-[var(--accent)]"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Live
        </button>
        <div className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
          <span>{countryMeta.flag} {league?.name}</span>
          <span aria-hidden="true">·</span>
          <button
            type="button"
            onClick={() => navigate(`/sport/${match.sportId}`)}
            className="text-[var(--accent)] font-semibold hover:underline"
          >
            {sport?.name}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-[1fr_340px] gap-5">
        {/* LEFT COLUMN: PLAYER + TABS */}
        <div className="min-w-0 space-y-5">
          {/* 16:9 Broadcast Player */}
          <div
            ref={playerContainerRef}
            className="relative aspect-video w-full overflow-hidden rounded-2xl border border-[var(--border-strong)] bg-[#0C1210] shadow-xl"
          >
            {hlsMode ? (
              <div className="flex h-full w-full flex-col items-center justify-center bg-[#090F0D] p-6 text-center text-white">
                <p className="font-display text-sm font-bold text-[#F5A623] uppercase tracking-wider">
                  HLS-Ready &lt;video&gt; Slot
                </p>
                <p className="mt-2 max-w-md text-xs text-white/75">
                  Configure licensed `.m3u8` streams in <code className="text-[#F5A623]">HLS_STREAM_CONFIG</code> ({HLS_STREAM_CONFIG.baseUrl}{match.id}.m3u8). Currently displaying simulated broadcast visualizer.
                </p>
                <video className="hidden" aria-hidden="true" />
                <button
                  type="button"
                  onClick={() => setHlsMode(false)}
                  className="mt-4 rounded-full bg-[#F5A623] px-4 py-1.5 text-xs font-bold text-[#0C1210]"
                >
                  Return to 2D Live Visualizer
                </button>
              </div>
            ) : (
              <SportVisualizer match={match} playing={playing} />
            )}

            {/* Top Scorebug Overlay */}
            <div className="absolute top-3 left-3 right-3 flex flex-wrap items-start justify-between gap-2 pointer-events-none">
              <div className={`pointer-events-auto flex items-center gap-2.5 rounded-xl bg-black/80 backdrop-blur-md border border-white/15 px-3 py-1.5 text-white ${flash ? 'animate-score-flash' : ''}`}>
                {match.status === 'live' ? (
                  <LiveBadge compact />
                ) : (
                  <span className="rounded-full bg-white/15 px-2 py-0.5 text-[10px] font-bold uppercase">
                    {match.status === 'upcoming' ? 'Pre-Match' : 'Replay'}
                  </span>
                )}
                <div className="flex items-center gap-2 font-display text-xs sm:text-sm font-bold tabular-nums">
                  <span>{home?.abbr}</span>
                  <span className="rounded bg-[#F5A623] px-1.5 py-0.5 font-mono-num text-[#0C1210]">
                    {match.status === 'upcoming' ? '–' : match.homeScore}
                  </span>
                  <span className="text-white/50">:</span>
                  <span className="rounded bg-white/15 px-1.5 py-0.5 font-mono-num">
                    {match.status === 'upcoming' ? '–' : match.awayScore}
                  </span>
                  <span>{away?.abbr}</span>
                </div>
                <span className="hidden sm:inline text-[11px] font-mono-num text-white/75 border-l border-white/20 pl-2">
                  {match.clock}
                </span>
              </div>

              <div className="pointer-events-auto flex items-center gap-1.5">
                {match.status === 'live' && (
                  <span className="rounded-full bg-black/75 px-2.5 py-1 text-[11px] font-mono-num text-white flex items-center gap-1">
                    <Eye className="h-3 w-3 text-[#F5A623]" /> {formatViewerCount(match.viewers)}
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => setHlsMode((v) => !v)}
                  className="rounded-full bg-black/75 px-2.5 py-1 text-[10px] font-semibold text-white/85 hover:text-[#F5A623] border border-white/15"
                >
                  {hlsMode ? 'Visualizer' : 'HLS Slot'}
                </button>
              </div>
            </div>

            {/* Simulated Captions */}
            {prefs.captions && !hlsMode && (
              <div className="absolute bottom-14 inset-x-4 flex justify-center pointer-events-none">
                <div className="max-w-xl rounded-lg bg-black/82 px-3.5 py-1.5 text-center text-xs sm:text-sm text-white font-medium shadow">
                  {match.captionsSample[captionIndex % match.captionsSample.length]}
                </div>
              </div>
            )}

            {/* Watch Party Floating Reaction */}
            {watchParty.active && watchParty.lastReaction && (
              <div className="absolute bottom-20 right-6 text-3xl animate-toast pointer-events-none">
                {watchParty.lastReaction.emoji}
              </div>
            )}

            {/* Bottom Player Controls */}
            <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/95 via-black/75 to-transparent px-3 pb-2.5 pt-8">
              {match.status === 'finished' && match.replayDurationSec && (
                <input
                  type="range"
                  min={0}
                  max={match.replayDurationSec}
                  value={seekSec}
                  aria-label="Seek replay position"
                  onChange={(e) => setSeekSec(Number(e.target.value))}
                  className="w-full mb-2 accent-[#F5A623] h-1 cursor-pointer"
                />
              )}

              <div className="flex items-center justify-between gap-2 text-white">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setPlaying((p) => !p)}
                    aria-label={playing ? 'Pause' : 'Play'}
                    className="rounded-full p-1.5 hover:bg-white/15 transition-colors"
                  >
                    {playing ? <Pause className="h-4.5 w-4.5" /> : <Play className="h-4.5 w-4.5 fill-current" />}
                  </button>

                  <button
                    type="button"
                    onClick={() => setMuted((m) => !m)}
                    aria-label={muted ? 'Unmute' : 'Mute'}
                    className="rounded-full p-1.5 hover:bg-white/15 transition-colors"
                  >
                    {muted || volume === 0 ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                  </button>

                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={muted ? 0 : volume}
                    aria-label="Volume"
                    onChange={(e) => {
                      setVolume(Number(e.target.value));
                      setMuted(Number(e.target.value) === 0);
                    }}
                    className="hidden sm:block w-16 accent-[#F5A623] h-1 cursor-pointer"
                  />

                  <span className="text-[11px] font-mono-num text-white/85 ml-1 whitespace-nowrap">
                    {match.status === 'live'
                      ? 'LIVE · ' + match.period
                      : match.status === 'finished'
                        ? `${formatDuration(seekSec)} / ${formatDuration(match.replayDurationSec || 3600)}`
                        : 'Scheduled'}
                  </span>
                </div>

                <div className="flex items-center gap-1 relative">
                  {/* Captions */}
                  <button
                    type="button"
                    onClick={() => updatePrefs({ captions: !prefs.captions })}
                    aria-label="Toggle captions"
                    className={`rounded-lg px-2 py-1 text-[11px] font-bold flex items-center gap-1 ${
                      prefs.captions ? 'bg-[#F5A623] text-[#0C1210]' : 'hover:bg-white/15 text-white/90'
                    }`}
                  >
                    <Subtitles className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">CC</span>
                  </button>

                  {/* Commentary Language Menu */}
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => {
                        setShowLangMenu((v) => !v);
                        setShowQualityMenu(false);
                      }}
                      className="rounded-lg px-2 py-1 text-[11px] font-bold uppercase hover:bg-white/15 text-white/90"
                    >
                      Audio: {prefs.commentaryLanguage}
                    </button>
                    {showLangMenu && (
                      <div className="absolute bottom-9 right-0 w-44 rounded-xl border border-white/20 bg-[#121B18] p-1 shadow-xl z-20">
                        {COMMENTARY_LANGUAGES.map((lang) => (
                          <button
                            key={lang.code}
                            type="button"
                            onClick={() => {
                              updatePrefs({ commentaryLanguage: lang.code as CommentaryLanguage });
                              setShowLangMenu(false);
                              showToast(`Commentary switched to ${lang.label}`);
                            }}
                            className={`w-full text-left rounded-lg px-2.5 py-1.5 text-xs ${
                              prefs.commentaryLanguage === lang.code
                                ? 'bg-[#F5A623] text-[#0C1210] font-bold'
                                : 'text-white hover:bg-white/10'
                            }`}
                          >
                            {lang.label}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Quality Menu */}
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => {
                        setShowQualityMenu((v) => !v);
                        setShowLangMenu(false);
                      }}
                      className="rounded-lg px-2 py-1 text-[11px] font-mono-num font-bold hover:bg-white/15 text-white/90"
                    >
                      {prefs.quality}
                    </button>
                    {showQualityMenu && (
                      <div className="absolute bottom-9 right-0 w-28 rounded-xl border border-white/20 bg-[#121B18] p-1 shadow-xl z-20">
                        {(['Auto', '1080p60', '720p', '480p'] as const).map((q) => (
                          <button
                            key={q}
                            type="button"
                            onClick={() => {
                              updatePrefs({ quality: q });
                              setShowQualityMenu(false);
                              showToast(`Stream quality: ${q}`);
                            }}
                            className={`w-full text-left rounded-lg px-2.5 py-1.5 text-xs font-mono-num ${
                              prefs.quality === q ? 'bg-[#F5A623] text-[#0C1210] font-bold' : 'text-white hover:bg-white/10'
                            }`}
                          >
                            {q}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={handlePiP}
                    aria-label="Picture in picture"
                    className="hidden sm:inline-flex rounded-full p-1.5 hover:bg-white/15"
                  >
                    <PictureInPicture2 className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={handleFullscreen}
                    aria-label="Toggle fullscreen"
                    className="rounded-full p-1.5 hover:bg-white/15"
                  >
                    <Maximize className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Title + Action Bar + 4-TimeZone Kickoff */}
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h1 className="font-display text-lg sm:text-xl font-extrabold tracking-tight">
                  {home?.name} vs {away?.name}
                </h1>
                <p className="text-xs text-[var(--text-muted)] mt-1">
                  {match.title} · {match.venue} · Broadcaster: {match.broadcaster}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => toggleMatchReaction(match.id, 'like')}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold border ${
                    myReaction === 'like'
                      ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-primary)]'
                  }`}
                >
                  <ThumbsUp className="h-3.5 w-3.5" />
                  <span className="font-mono-num">{match.likes + (myReaction === 'like' ? 1 : 0)}</span>
                </button>
                <button
                  type="button"
                  onClick={() => toggleMatchReaction(match.id, 'dislike')}
                  aria-label="Dislike broadcast"
                  className={`rounded-full p-1.5 border ${
                    myReaction === 'dislike'
                      ? 'border-red-500/40 bg-red-500/10 text-red-400'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)]'
                  }`}
                >
                  <ThumbsDown className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => startWatchParty(match.id)}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-soft)] border border-[var(--accent)]/40 px-3 py-1.5 text-xs font-bold text-[var(--accent)] hover:opacity-90"
                >
                  <Users className="h-3.5 w-3.5" />
                  {t.watchWithFamily}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    downloadMatchICS(match, home?.name || 'Home', away?.name || 'Away');
                    showToast('Calendar invite (.ics) downloaded', 'success');
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1.5 text-xs font-semibold"
                >
                  <CalendarPlus className="h-3.5 w-3.5" />
                  .ICS
                </button>
                <button
                  type="button"
                  onClick={handleShare}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1.5 text-xs font-semibold"
                >
                  <Share2 className="h-3.5 w-3.5" />
                  {t.share}
                </button>
              </div>
            </div>

            {/* Cultural Origin Context Note for Traditional/Indigenous Sports */}
            {sport?.isTraditional && (
              <div className="rounded-xl border border-[var(--accent)]/25 bg-[var(--accent-soft)]/50 px-3.5 py-2.5 text-xs text-[var(--text-secondary)]">
                <span className="font-bold text-[var(--accent)] mr-1.5">Cultural context:</span>
                {sport.originNote}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[var(--border-subtle)]">
              <div className="flex items-center gap-2">
                {home && (
                  <button
                    type="button"
                    onClick={() => toggleFollowTeam(home.id)}
                    className={`rounded-full px-3 py-1 text-[11px] font-semibold ${
                      followedTeams.includes(home.id)
                        ? 'bg-[var(--accent)] text-[var(--accent-text)]'
                        : 'bg-[var(--bg-elevated)] text-[var(--text-primary)]'
                    }`}
                  >
                    {followedTeams.includes(home.id) ? t.following : t.follow} {home.shortName}
                  </button>
                )}
                {away && (
                  <button
                    type="button"
                    onClick={() => toggleFollowTeam(away.id)}
                    className={`rounded-full px-3 py-1 text-[11px] font-semibold ${
                      followedTeams.includes(away.id)
                        ? 'bg-[var(--accent)] text-[var(--accent-text)]'
                        : 'bg-[var(--bg-elevated)] text-[var(--text-primary)]'
                    }`}
                  >
                    {followedTeams.includes(away.id) ? t.following : t.follow} {away.shortName}
                  </button>
                )}
              </div>
              <TimeZoneStrip iso={match.startTimeISO} />
            </div>
          </div>

          {/* Watch With Family Drawer Panel */}
          {watchParty.active && (
            <div className="rounded-2xl border border-[var(--accent)]/40 bg-[var(--bg-surface)] p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h3 className="font-display text-sm font-bold flex items-center gap-2">
                    <Users className="h-4 w-4 text-[var(--accent)]" />
                    Watch Party · Code <span className="font-mono-num text-[var(--accent)]">{watchParty.code}</span>
                  </h3>
                  <p className="text-[11px] text-[var(--text-muted)]">
                    Joined: {watchParty.participants.join(', ')}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText(`${window.location.href}?party=${watchParty.code}`).catch(() => {});
                      showToast('Family invite link copied!', 'success');
                    }}
                    className="inline-flex items-center gap-1 rounded-full bg-[var(--bg-elevated)] px-2.5 py-1 text-[11px] font-semibold"
                  >
                    <Copy className="h-3 w-3" /> Invite
                  </button>
                  <button type="button" onClick={closeWatchParty} aria-label="Close watch party" className="p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)]">
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {['🔥', '👏', '🏏', '🏒', '🏉', '❤️'].map((em) => (
                  <button
                    key={em}
                    type="button"
                    onClick={() => sendPartyReaction(em)}
                    className="rounded-full bg-[var(--bg-elevated)] px-2.5 py-1 text-sm hover:bg-[var(--bg-hover)]"
                  >
                    {em}
                  </button>
                ))}
              </div>
              <div className="max-h-36 overflow-y-auto space-y-1.5 text-xs bg-[var(--bg-canvas)] rounded-xl p-3">
                {watchParty.messages.map((wm) => (
                  <p key={wm.id}>
                    <span className="font-bold text-[var(--accent)]">{wm.author}:</span>{' '}
                    <span className="text-[var(--text-primary)]">{wm.text}</span>
                  </p>
                ))}
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  sendPartyMessage(partyInput);
                  setPartyInput('');
                }}
                className="flex gap-2"
              >
                <input
                  value={partyInput}
                  onChange={(e) => setPartyInput(e.target.value)}
                  placeholder="Say hi to the family room..."
                  className="flex-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1.5 text-xs"
                />
                <button type="submit" className="rounded-xl bg-[var(--accent)] px-3 py-1.5 text-xs font-bold text-[var(--accent-text)]">
                  Send
                </button>
              </form>
            </div>
          )}

          {/* SPORT-SPECIFIC LIVE CENTERS (Prompt 2) */}
          {match.cricket && (
            <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 sm:p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display text-sm font-bold uppercase tracking-wider text-[var(--accent)]">
                  Cricket Live Center
                </h2>
                <span className="text-xs font-mono-num text-[var(--text-secondary)]">
                  Target {match.cricket.target} · CRR {match.cricket.runRate} · RRR {match.cricket.reqRate}
                </span>
              </div>

              {/* Win probability bar */}
              <div>
                <div className="flex justify-between text-[11px] font-semibold mb-1">
                  <span>{home?.shortName} Win Prob: {match.cricket.winProbHome}%</span>
                  <span>{away?.shortName}: {100 - match.cricket.winProbHome}%</span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-[var(--bg-elevated)] flex">
                  <div className="h-full bg-[var(--accent)] transition-all duration-300" style={{ width: `${match.cricket.winProbHome}%` }} />
                  <div className="h-full bg-sky-500/80 transition-all duration-300" style={{ width: `${100 - match.cricket.winProbHome}%` }} />
                </div>
              </div>

              {/* Recent balls */}
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-semibold text-[var(--text-muted)]">This over:</span>
                {match.cricket.recentBalls.map((b, i) => (
                  <span
                    key={i}
                    className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-mono-num font-bold ${
                      b === '6'
                        ? 'bg-[var(--accent)] text-[#0C1210]'
                        : b === '4'
                          ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                          : 'bg-[var(--bg-elevated)] text-[var(--text-primary)]'
                    }`}
                  >
                    {b}
                  </span>
                ))}
                <span className="text-[11px] text-[var(--text-muted)] ml-auto">
                  {match.cricket.striker} · {match.cricket.bowler}
                </span>
              </div>

              {/* Manhattan Over-by-Over Runs Chart */}
              <div>
                <p className="text-[11px] font-semibold text-[var(--text-muted)] mb-2">Manhattan Runs per Over</p>
                <div className="flex items-end gap-1.5 h-24 pt-2 border-b border-[var(--border-subtle)]">
                  {match.cricket.overRuns.slice(-14).map((ov) => (
                    <div key={ov.over} className="flex-1 flex flex-col items-center gap-0.5 h-full justify-end">
                      <div className="w-full flex items-end justify-center gap-0.5 h-full">
                        <div className="w-2 rounded-t bg-[var(--accent)]" style={{ height: `${Math.min(100, ov.home * 5)}%` }} title={`Over ${ov.over} ${home?.shortName}: ${ov.home}`} />
                        <div className="w-2 rounded-t bg-sky-500/70" style={{ height: `${Math.min(100, ov.away * 5)}%` }} title={`Over ${ov.over} ${away?.shortName}: ${ov.away}`} />
                      </div>
                      <span className="text-[9px] font-mono-num text-[var(--text-muted)]">{ov.over}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Ball-by-ball commentary */}
              <div className="space-y-2 pt-1">
                {match.cricket.commentary.map((c, i) => (
                  <div key={i} className="flex items-start gap-2.5 text-xs">
                    <span className="font-mono-num font-bold text-[var(--accent)] w-9 shrink-0">{c.ball}</span>
                    <p className="text-[var(--text-secondary)]">{c.text}</p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {match.kabaddi && (
            <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 sm:p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-sm font-bold uppercase tracking-wider text-[var(--accent)]">
                  Kabaddi Raid-by-Raid Center
                </h2>
                <span className="text-xs font-mono-num text-[var(--text-muted)]">
                  All-Outs: {match.kabaddi.homeAllOuts} – {match.kabaddi.awayAllOuts}
                </span>
              </div>
              <div className="grid grid-cols-3 gap-2 text-center text-xs">
                <div className="rounded-xl bg-[var(--bg-elevated)] p-2.5">
                  <p className="text-[10px] text-[var(--text-muted)]">Raid Pts</p>
                  <p className="font-mono-num font-bold text-sm">{match.kabaddi.homeRaidPts} – {match.kabaddi.awayRaidPts}</p>
                </div>
                <div className="rounded-xl bg-[var(--bg-elevated)] p-2.5">
                  <p className="text-[10px] text-[var(--text-muted)]">Tackle Pts</p>
                  <p className="font-mono-num font-bold text-sm">{match.kabaddi.homeTacklePts} – {match.kabaddi.awayTacklePts}</p>
                </div>
                <div className="rounded-xl bg-[var(--bg-elevated)] p-2.5">
                  <p className="text-[10px] text-[var(--text-muted)]">Super Raids</p>
                  <p className="font-mono-num font-bold text-sm">{match.kabaddi.superRaids}</p>
                </div>
              </div>
              <div className="divide-y divide-[var(--border-subtle)] text-xs">
                {match.kabaddi.raids.map((r) => (
                  <div key={r.id} className="py-2 flex items-center justify-between gap-3">
                    <div>
                      <span className="font-mono-num text-[var(--text-muted)] mr-2">{r.minute}</span>
                      <span className="font-semibold">{r.raider}</span>
                      <span className="text-[var(--text-muted)]"> — {r.note}</span>
                    </div>
                    <span className="font-mono-num font-bold text-[var(--accent)] shrink-0">+{r.pts}</span>
                  </div>
                ))}
              </div>
            </section>
          )}

          {match.kushti && (
            <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 sm:p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display text-sm font-bold uppercase tracking-wider text-[var(--accent)]">
                  Akhada Dangal Bout Card · {match.kushti.weightClass}
                </h2>
                <span className="text-xs text-[var(--text-muted)]">{match.kushti.winMethodHint}</span>
              </div>
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="rounded-xl bg-[var(--bg-elevated)] p-3">
                  <p className="text-[10px] font-bold uppercase text-red-400">Red Corner</p>
                  <p className="font-bold mt-0.5">{match.kushti.akhadaHome}</p>
                  <p className="text-[11px] text-[var(--text-muted)] mt-1">Pin control: {match.kushti.homePinProgress}%</p>
                  <div className="h-1.5 rounded-full bg-[var(--bg-canvas)] mt-1 overflow-hidden">
                    <div className="h-full bg-red-500 transition-all" style={{ width: `${match.kushti.homePinProgress}%` }} />
                  </div>
                </div>
                <div className="rounded-xl bg-[var(--bg-elevated)] p-3">
                  <p className="text-[10px] font-bold uppercase text-sky-400">Blue Corner</p>
                  <p className="font-bold mt-0.5">{match.kushti.akhadaAway}</p>
                  <p className="text-[11px] text-[var(--text-muted)] mt-1">Pin control: {match.kushti.awayPinProgress}%</p>
                  <div className="h-1.5 rounded-full bg-[var(--bg-canvas)] mt-1 overflow-hidden">
                    <div className="h-full bg-sky-500 transition-all" style={{ width: `${match.kushti.awayPinProgress}%` }} />
                  </div>
                </div>
              </div>
              <div className="divide-y divide-[var(--border-subtle)] text-xs">
                {match.kushti.bouts.map((b) => (
                  <div key={b.num} className="py-2 flex items-center justify-between gap-2">
                    <span className="font-mono-num text-[var(--text-muted)]">B{b.num} ({b.weight})</span>
                    <span className="font-semibold flex-1 text-center">{b.red} vs {b.blue}</span>
                    <span className={`font-semibold text-[11px] ${b.status === 'live' ? 'text-[var(--live)]' : 'text-[var(--text-muted)]'}`}>
                      {b.result}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          )}

          {match.curling && (
            <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 sm:p-5 space-y-3">
              <h2 className="font-display text-sm font-bold uppercase tracking-wider text-[var(--accent)]">
                End-by-End Scoreboard · Hammer: {match.curling.hammer === 'home' ? home?.shortName : away?.shortName}
              </h2>
              <div className="overflow-x-auto">
                <table className="w-full text-center text-xs font-mono-num">
                  <thead>
                    <tr className="text-[var(--text-muted)] border-b border-[var(--border-subtle)]">
                      <th className="py-1.5 text-left font-sans">Team</th>
                      {Array.from({ length: match.curling.totalEnds }).map((_, i) => (
                        <th key={i} className="py-1.5 px-2">{i + 1}</th>
                      ))}
                      <th className="py-1.5 px-2 text-[var(--accent)]">Tot</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-subtle)]">
                    <tr>
                      <td className="py-2 text-left font-sans font-semibold">{home?.shortName}</td>
                      {Array.from({ length: match.curling.totalEnds }).map((_, i) => (
                        <td key={i} className="py-2 px-2">{match.curling!.homeEnds[i] ?? '–'}</td>
                      ))}
                      <td className="py-2 px-2 font-bold text-[var(--accent)]">{match.homeScore}</td>
                    </tr>
                    <tr>
                      <td className="py-2 text-left font-sans font-semibold">{away?.shortName}</td>
                      {Array.from({ length: match.curling.totalEnds }).map((_, i) => (
                        <td key={i} className="py-2 px-2">{match.curling!.awayEnds[i] ?? '–'}</td>
                      ))}
                      <td className="py-2 px-2 font-bold">{match.awayScore}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {match.hockey && (
            <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 grid grid-cols-2 sm:grid-cols-4 gap-3 text-center text-xs">
              <div className="rounded-xl bg-[var(--bg-elevated)] p-3">
                <p className="text-[10px] text-[var(--text-muted)]">Shots on Goal</p>
                <p className="font-mono-num text-sm font-bold mt-0.5">{match.hockey.homeShots} – {match.hockey.awayShots}</p>
              </div>
              <div className="rounded-xl bg-[var(--bg-elevated)] p-3">
                <p className="text-[10px] text-[var(--text-muted)]">Power Play</p>
                <p className="font-bold text-sm mt-0.5 text-[var(--accent)]">
                  {match.hockey.powerPlay === 'none' ? 'Even' : `${match.hockey.powerPlay === 'home' ? home?.abbr : away?.abbr} ${match.hockey.ppClock}`}
                </p>
              </div>
              <div className="rounded-xl bg-[var(--bg-elevated)] p-3">
                <p className="text-[10px] text-[var(--text-muted)]">Faceoff %</p>
                <p className="font-mono-num text-sm font-bold mt-0.5">{match.hockey.faceoffPctHome}% – {100 - match.hockey.faceoffPctHome}%</p>
              </div>
              <div className="rounded-xl bg-[var(--bg-elevated)] p-3">
                <p className="text-[10px] text-[var(--text-muted)]">Hits</p>
                <p className="font-mono-num text-sm font-bold mt-0.5">{match.hockey.hitsHome} – {match.hockey.hitsAway}</p>
              </div>
            </section>
          )}

          {match.rugby && (
            <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 grid grid-cols-2 sm:grid-cols-4 gap-3 text-center text-xs">
              <div className="rounded-xl bg-[var(--bg-elevated)] p-3">
                <p className="text-[10px] text-[var(--text-muted)]">Territory</p>
                <p className="font-mono-num text-sm font-bold mt-0.5">{match.rugby.territoryHome}% – {100 - match.rugby.territoryHome}%</p>
              </div>
              <div className="rounded-xl bg-[var(--bg-elevated)] p-3">
                <p className="text-[10px] text-[var(--text-muted)]">Tries</p>
                <p className="font-mono-num text-sm font-bold mt-0.5">{match.rugby.triesHome} – {match.rugby.triesAway}</p>
              </div>
              <div className="rounded-xl bg-[var(--bg-elevated)] p-3">
                <p className="text-[10px] text-[var(--text-muted)]">Scrums Won</p>
                <p className="font-mono-num text-sm font-bold mt-0.5">{match.rugby.scrumsWonHome} – {match.rugby.scrumsWonAway}</p>
              </div>
              <div className="rounded-xl bg-[var(--bg-elevated)] p-3">
                <p className="text-[10px] text-[var(--text-muted)]">Lineouts</p>
                <p className="font-mono-num text-sm font-bold mt-0.5">{match.rugby.lineoutsWonHome} – {match.rugby.lineoutsWonAway}</p>
              </div>
            </section>
          )}

          {match.rodeo && (
            <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 sm:p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display text-sm font-bold uppercase tracking-wider text-[var(--accent)]">
                  Rodeo Judges & Ride Board
                </h2>
                <span className="text-xs font-mono-num">
                  Rider {match.rodeo.judgeRiderScore} + Stock {match.rodeo.judgeStockScore} = <strong>{match.rodeo.roundLeaderScore}</strong>
                </span>
              </div>
              <div className="divide-y divide-[var(--border-subtle)] text-xs">
                {match.rodeo.attempts.map((a, i) => (
                  <div key={i} className="py-2 flex items-center justify-between gap-2">
                    <span className="font-semibold">{a.rider} <span className="text-[var(--text-muted)] font-normal">on {a.stock}</span></span>
                    <span className="font-mono-num">{a.time} · <strong className={a.qualified ? 'text-emerald-400' : 'text-[var(--text-muted)]'}>{a.qualified ? a.score : 'No score'}</strong></span>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Match Center Tabs */}
          <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden">
            <div className="flex items-center gap-1 overflow-x-auto no-scrollbar border-b border-[var(--border-subtle)] px-3 pt-2">
              {(
                [
                  { id: 'stats', label: 'Live Stats' },
                  { id: 'events', label: 'Key Events' },
                  { id: 'lineups', label: match.lineups.label },
                  { id: 'h2h', label: 'Head-to-Head' },
                  { id: 'polls', label: 'Polls' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-3.5 py-2.5 text-xs font-bold whitespace-nowrap border-b-2 transition-colors ${
                    activeTab === tab.id
                      ? 'border-[var(--accent)] text-[var(--accent)]'
                      : 'border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="p-4 sm:p-5">
              {activeTab === 'stats' && (
                <div className="space-y-4">
                  {/* Possession */}
                  <div>
                    <div className="flex justify-between text-xs font-semibold mb-1.5">
                      <span>{home?.shortName} {match.possessionHome}%</span>
                      <span className="text-[var(--text-muted)]">Control / Momentum</span>
                      <span>{100 - match.possessionHome}% {away?.shortName}</span>
                    </div>
                    <div className="h-2.5 rounded-full bg-[var(--bg-elevated)] overflow-hidden flex">
                      <div className="h-full bg-[var(--accent)] transition-all duration-500" style={{ width: `${match.possessionHome}%` }} />
                      <div className="h-full bg-sky-500/80 transition-all duration-500" style={{ width: `${100 - match.possessionHome}%` }} />
                    </div>
                  </div>

                  {match.stats.length === 0 ? (
                    <p className="text-xs text-[var(--text-muted)] py-4 text-center">Live statistics begin once play starts.</p>
                  ) : (
                    match.stats.map((st) => {
                      const total = Math.max(1, st.home + st.away);
                      return (
                        <div key={st.label}>
                          <div className="flex justify-between text-xs mb-1">
                            <span className="font-mono-num font-bold">{st.home}</span>
                            <span className="text-[var(--text-muted)]">{st.label}</span>
                            <span className="font-mono-num font-bold">{st.away}</span>
                          </div>
                          <div className="grid grid-cols-2 gap-1.5 h-2">
                            <div className="flex justify-end bg-[var(--bg-elevated)] rounded-l-full overflow-hidden">
                              <div className="h-full bg-[var(--accent)]" style={{ width: `${(st.home / total) * 100}%` }} />
                            </div>
                            <div className="flex justify-start bg-[var(--bg-elevated)] rounded-r-full overflow-hidden">
                              <div className="h-full bg-sky-500/80" style={{ width: `${(st.away / total) * 100}%` }} />
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              )}

              {activeTab === 'events' && (
                <div className="divide-y divide-[var(--border-subtle)]">
                  {match.events.length === 0 ? (
                    <p className="text-xs text-[var(--text-muted)] py-6 text-center">No events recorded yet.</p>
                  ) : (
                    match.events.map((ev) => (
                      <div key={ev.id} className="py-3 flex items-start gap-3">
                        <span className="rounded-lg bg-[var(--bg-elevated)] px-2 py-1 font-mono-num text-[11px] font-bold text-[var(--accent)] shrink-0">
                          {ev.minuteOrTime}
                        </span>
                        <div>
                          <p className="text-xs font-bold text-[var(--text-primary)]">{ev.title}</p>
                          <p className="text-[11px] text-[var(--text-muted)] mt-0.5">{ev.detail}</p>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}

              {activeTab === 'lineups' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div>
                    <p className="text-xs font-bold mb-2.5 flex items-center gap-2">
                      {home && <TeamCrest crest={home.crest} size={22} />} {home?.name}
                    </p>
                    <div className="divide-y divide-[var(--border-subtle)] text-xs">
                      {match.lineups.home.map((pl, idx) => (
                        <div key={idx} className="py-2 flex items-center justify-between">
                          <span className="font-semibold">{pl.name}</span>
                          <span className="text-[var(--text-muted)]">{pl.role} · <span className="font-mono-num">{pl.num}</span></span>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div>
                    <p className="text-xs font-bold mb-2.5 flex items-center gap-2">
                      {away && <TeamCrest crest={away.crest} size={22} />} {away?.name}
                    </p>
                    <div className="divide-y divide-[var(--border-subtle)] text-xs">
                      {match.lineups.away.map((pl, idx) => (
                        <div key={idx} className="py-2 flex items-center justify-between">
                          <span className="font-semibold">{pl.name}</span>
                          <span className="text-[var(--text-muted)]">{pl.role} · <span className="font-mono-num">{pl.num}</span></span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'h2h' && (
                <div className="space-y-4 text-xs">
                  <div className="grid grid-cols-3 gap-3 text-center">
                    <div className="rounded-xl bg-[var(--bg-elevated)] p-3">
                      <p className="font-mono-num text-xl font-extrabold text-[var(--accent)]">{match.h2h.homeWins}</p>
                      <p className="text-[var(--text-muted)] mt-0.5">{home?.shortName} Wins</p>
                    </div>
                    <div className="rounded-xl bg-[var(--bg-elevated)] p-3">
                      <p className="font-mono-num text-xl font-extrabold">{match.h2h.draws}</p>
                      <p className="text-[var(--text-muted)] mt-0.5">Draws</p>
                    </div>
                    <div className="rounded-xl bg-[var(--bg-elevated)] p-3">
                      <p className="font-mono-num text-xl font-extrabold text-sky-400">{match.h2h.awayWins}</p>
                      <p className="text-[var(--text-muted)] mt-0.5">{away?.shortName} Wins</p>
                    </div>
                  </div>
                  <div className="divide-y divide-[var(--border-subtle)]">
                    {match.h2h.lastMeetings.map((mt, i) => (
                      <div key={i} className="py-2.5 flex items-center justify-between">
                        <span className="text-[var(--text-muted)]">{mt.date} · {mt.venue}</span>
                        <span className="font-mono-num font-bold">{mt.score}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'polls' && (
                <div className="space-y-5">
                  {match.polls.map((poll) => {
                    const voteKey = `${match.id}:${poll.id}`;
                    const votedId = pollVotes[voteKey];
                    const totalVotes = Math.max(1, poll.options.reduce((s, o) => s + o.votes, 0));
                    return (
                      <div key={poll.id} className="space-y-2.5">
                        <p className="font-bold text-sm">{poll.question}</p>
                        {poll.options.map((opt) => {
                          const pct = Math.round((opt.votes / totalVotes) * 100);
                          const chosen = votedId === opt.id;
                          return (
                            <button
                              key={opt.id}
                              type="button"
                              disabled={Boolean(votedId)}
                              onClick={() => votePoll(match.id, poll.id, opt.id)}
                              className={`relative w-full overflow-hidden rounded-xl border p-3 text-left text-xs transition-colors ${
                                chosen ? 'border-[var(--accent)]' : 'border-[var(--border-subtle)] hover:border-[var(--border-strong)]'
                              }`}
                            >
                              {votedId && (
                                <div
                                  className={`absolute inset-y-0 left-0 transition-all duration-500 ${
                                    chosen ? 'bg-[var(--accent-soft)]' : 'bg-[var(--bg-elevated)]'
                                  }`}
                                  style={{ width: `${pct}%` }}
                                />
                              )}
                              <div className="relative z-10 flex items-center justify-between gap-2">
                                <span className="font-semibold">{opt.label}</span>
                                {votedId && <span className="font-mono-num font-bold">{pct}%</span>}
                              </div>
                            </button>
                          );
                        })}
                        <p className="text-[11px] text-[var(--text-muted)] font-mono-num">
                          {totalVotes.toLocaleString()} total votes{votedId ? ' · Your vote counted' : ''}
                        </p>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </section>
        </div>

        {/* RIGHT RAIL: Score Card + LIVE CHAT + Other Live Feeds */}
        <aside className="space-y-4">
          {/* Live Score Summary */}
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
            <div className="flex items-center justify-between mb-3">
              <span className="text-[10.5px] font-bold uppercase tracking-wider text-[var(--text-muted)]">Scoreboard</span>
              {match.status === 'live' ? <LiveBadge compact /> : <span className="text-[10.5px] uppercase text-[var(--text-muted)]">{match.status}</span>}
            </div>
            <div className="flex items-center justify-between gap-2">
              <button type="button" onClick={() => home && navigate(`/team/${home.id}`)} className="flex flex-col items-center gap-1.5 flex-1 min-w-0">
                {home && <TeamCrest crest={home.crest} size={42} />}
                <span className="text-xs font-bold truncate max-w-full hover:text-[var(--accent)]">{home?.shortName}</span>
              </button>
              <div className="text-center px-2">
                <p className="font-mono-num text-2xl font-extrabold">
                  {match.status === 'upcoming' ? 'VS' : `${match.homeScore}–${match.awayScore}`}
                </p>
                <p className="text-[10.5px] font-mono-num text-[var(--text-muted)]">{match.clock}</p>
              </div>
              <button type="button" onClick={() => away && navigate(`/team/${away.id}`)} className="flex flex-col items-center gap-1.5 flex-1 min-w-0">
                {away && <TeamCrest crest={away.crest} size={42} />}
                <span className="text-xs font-bold truncate max-w-full hover:text-[var(--accent)]">{away?.shortName}</span>
              </button>
            </div>
          </div>

          {/* LIVE CHAT */}
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] flex flex-col h-[430px] overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3 border-b border-[var(--border-subtle)]">
              <h3 className="font-display text-xs font-bold uppercase tracking-wider">Live Chat</h3>
              <span className="text-[10px] text-[var(--text-muted)]">
                {slowMode ? 'Slow mode on' : 'Open chat'}
              </span>
            </div>

            <div className="flex-1 overflow-y-auto scrollbar-thin px-3.5 py-3 space-y-2.5 text-xs">
              {messages.length === 0 ? (
                <p className="text-center text-[var(--text-muted)] py-8">Be the first to cheer in chat.</p>
              ) : (
                messages.map((msg) => (
                  <div key={msg.id} className="group rounded-xl bg-[var(--bg-canvas)]/70 px-3 py-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className={`font-bold text-[11px] ${msg.role === 'broadcaster' ? 'text-[var(--accent)]' : 'text-[var(--text-primary)]'}`}>
                        {msg.author}{msg.role === 'broadcaster' ? ' · Host' : ''}
                      </span>
                      <div className="flex items-center gap-1 opacity-70 group-hover:opacity-100">
                        <button
                          type="button"
                          onClick={() => reactChatMessage(match.id, msg.id)}
                          className="inline-flex items-center gap-0.5 text-[10px] text-[var(--text-muted)] hover:text-red-400"
                          aria-label="React to message"
                        >
                          <Heart className="h-3 w-3" /> {msg.reactions > 0 ? msg.reactions : ''}
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleMuteUser(msg.author)}
                          aria-label={`Mute ${msg.author}`}
                          className="text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                        >
                          <MuteUserIcon className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => reportChatMessage(match.id, msg.id)}
                          aria-label="Report message"
                          className={`${msg.reported ? 'text-amber-500' : 'text-[var(--text-muted)] hover:text-amber-500'}`}
                        >
                          <Flag className="h-3 w-3" />
                        </button>
                      </div>
                    </div>
                    <p className="mt-1 text-[11.5px] text-[var(--text-secondary)] leading-snug">{msg.text}</p>
                  </div>
                ))
              )}
            </div>

            <form onSubmit={handleSendChat} className="p-3 border-t border-[var(--border-subtle)] flex gap-2">
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="Join the match conversation..."
                className="flex-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs text-[var(--text-primary)]"
              />
              <button
                type="submit"
                aria-label="Send message"
                className="rounded-xl bg-[var(--accent)] px-3 py-2 text-[var(--accent-text)] hover:opacity-90"
              >
                <Send className="h-3.5 w-3.5" />
              </button>
            </form>
          </div>

          {/* Other Live Feeds */}
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
            <h3 className="font-display text-xs font-bold uppercase tracking-wider mb-3">Other Live Feeds</h3>
            <div className="space-y-2.5">
              {otherLive.map((om) => {
                const oh = getTeamById(om.homeTeamId);
                const oa = getTeamById(om.awayTeamId);
                return (
                  <button
                    key={om.id}
                    type="button"
                    onClick={() => navigate(`/match/${om.id}`)}
                    className="w-full flex items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] p-2.5 text-left hover:border-[var(--accent)] transition-colors"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-semibold truncate">{oh?.abbr} vs {oa?.abbr}</p>
                      <p className="text-[10.5px] text-[var(--text-muted)] truncate">
                        {getSportById(om.sportId)?.shortName} · {om.clock}
                      </p>
                    </div>
                    <span className="font-mono-num text-xs font-bold text-[var(--accent)] shrink-0">
                      {om.homeScore}–{om.awayScore}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};
