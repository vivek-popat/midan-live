import React, { useMemo, useState } from 'react';
import { ArrowRight, Eye, Flame, Play, Sparkles, TrendingUp, Users } from 'lucide-react';
import { getCountryMeta, NATION_CODES } from '../data/countries';
import { NEWS_ARTICLES, TRANSFER_MOVES } from '../data/editorial';
import { getLeagueById, getTeamById } from '../data/leaguesTeams';
import { getSportById } from '../data/sports';
import { useApp } from '../context/AppContext';
import { navigate } from '../utils/router';
import { formatViewerCount } from '../utils/time';
import { EmptyState, LiveBadge, MatchCard, TeamCrest } from '../components/common/SharedUI';
import { SportVisualizer } from '../components/visualizers/SportVisualizer';

export const HomePage: React.FC<{ queryLeague?: string }> = ({ queryLeague }) => {
  const {
    prefs,
    t,
    matches,
    activeRailSport,
    setActiveRailSport,
    selectedLeagueId,
    setSelectedLeagueId,
    scoreFlashIds,
  } = useApp();

  const [statusTab, setStatusTab] = useState<'all' | 'live' | 'upcoming' | 'finished'>('all');
  const activeLeague = queryLeague || (selectedLeagueId !== 'all' ? selectedLeagueId : undefined);
  const countryMeta = getCountryMeta(prefs.country);

  // Filter matches by country, sport rail, and league sidebar
  const filteredMatches = useMemo(() => {
    return matches.filter((m) => {
      if (prefs.country !== 'ALL' && m.country !== prefs.country) return false;
      if (activeLeague && m.leagueId !== activeLeague) return false;
      if (activeRailSport !== 'all') {
        const sp = getSportById(m.sportId);
        if (!sp || sp.railGroup !== activeRailSport) return false;
      }
      return true;
    });
  }, [matches, prefs.country, activeLeague, activeRailSport]);

  // Country-edition-aware hero selection
  const heroMatch = useMemo(() => {
    const livePool = filteredMatches.filter((m) => m.status === 'live');
    const pool = livePool.length > 0 ? livePool : filteredMatches;
    if (pool.length === 0) return matches[0];

    if (prefs.country === 'IN') {
      return pool.find((m) => m.sportId === 'cricket') || pool.find((m) => m.sportId === 'kushti') || pool[0];
    }
    if (prefs.country === 'CA') {
      return pool.find((m) => m.sportId === 'ice-hockey') || pool.find((m) => m.sportId === 'curling') || pool[0];
    }
    if (prefs.country === 'US') {
      return pool.find((m) => m.sportId === 'american-football') || pool.find((m) => m.sportId === 'rodeo') || pool[0];
    }
    if (prefs.country === 'NZ') {
      return pool.find((m) => m.sportId === 'rugby-union') || pool.find((m) => m.sportId === 'ki-o-rahi') || pool[0];
    }
    return pool.find((m) => m.featured) || pool[0];
  }, [filteredMatches, matches, prefs.country]);

  const heroHome = getTeamById(heroMatch.homeTeamId);
  const heroAway = getTeamById(heroMatch.awayTeamId);
  const heroLeague = getLeagueById(heroMatch.leagueId);
  const heroSport = getSportById(heroMatch.sportId);
  const heroFlash = Boolean(scoreFlashIds[heroMatch.id] && Date.now() - scoreFlashIds[heroMatch.id] < 1200);

  // Flagship live card per nation (4 nations strip)
  const fourNationLive = useMemo(() => {
    return NATION_CODES.map((code) => {
      return (
        matches.find((m) => m.country === code && m.status === 'live' && m.featured) ||
        matches.find((m) => m.country === code && m.status === 'live') ||
        matches.find((m) => m.country === code)
      );
    }).filter(Boolean) as typeof matches;
  }, [matches]);

  const mostWatched = useMemo(() => {
    const byStatus =
      statusTab === 'all' ? filteredMatches : filteredMatches.filter((m) => m.status === statusTab);
    return [...byStatus]
      .sort((a, b) => {
        if (a.status === 'live' && b.status !== 'live') return -1;
        if (b.status === 'live' && a.status !== 'live') return 1;
        return b.viewers - a.viewers;
      })
      .slice(0, 9);
  }, [filteredMatches, statusTab]);

  const traditionalSpotlight = useMemo(() => {
    const priorityIds = ['kushti', 'kho-kho', 'curling', 'rodeo', 'ki-o-rahi', 'vallam-kali', 'kabaddi', 'lacrosse'];
    const base = matches.filter(
      (m) =>
        m.isTraditional &&
        (prefs.country === 'ALL' || m.country === prefs.country)
    );
    return base.sort((a, b) => {
      const ai = priorityIds.indexOf(a.sportId);
      const bi = priorityIds.indexOf(b.sportId);
      return (ai === -1 ? 99 : ai) - (bi === -1 ? 99 : bi);
    }).slice(0, 6);
  }, [matches, prefs.country]);

  const communityLive = useMemo(
    () =>
      matches.filter(
        (m) =>
          m.isCommunity &&
          m.status === 'live' &&
          (prefs.country === 'ALL' || m.country === prefs.country)
      ),
    [matches, prefs.country]
  );

  const countryNews = useMemo(
    () =>
      (prefs.country === 'ALL'
        ? NEWS_ARTICLES
        : NEWS_ARTICLES.filter((n) => n.country === prefs.country)
      ).slice(0, 4),
    [prefs.country]
  );

  const countryMoves = useMemo(
    () =>
      (prefs.country === 'ALL'
        ? TRANSFER_MOVES
        : TRANSFER_MOVES.filter((tr) => tr.country === prefs.country)
      ).slice(0, 4),
    [prefs.country]
  );

  const hasActiveFilter = Boolean(activeLeague || activeRailSport !== 'all');

  return (
    <div className="grid grid-cols-1 2xl:grid-cols-[1fr_320px] gap-6">
      <div className="min-w-0 space-y-7">
        {/* Edition bar */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-[11px] font-display font-bold uppercase tracking-wider text-[var(--country-accent)]">
              {countryMeta.flag} {countryMeta.editionTitle}
            </p>
            <p className="text-xs text-[var(--text-muted)]">{countryMeta.tagline}</p>
          </div>
          {hasActiveFilter && (
            <button
              type="button"
              onClick={() => {
                setSelectedLeagueId('all');
                setActiveRailSport('all');
                navigate('/');
              }}
              className="rounded-full border border-[var(--accent)]/40 bg-[var(--accent-soft)] px-3 py-1 text-xs font-semibold text-[var(--accent)] hover:opacity-90"
            >
              Clear active filter ({filteredMatches.length} matches)
            </button>
          )}
        </div>

        {/* HERO FEATURED MATCH */}
        <section
          className={`relative overflow-hidden rounded-3xl border border-[var(--border-strong)] bg-gradient-to-br ${countryMeta.heroGradient} text-white`}
        >
          {/* Ambient subtle SVG visualizer background */}
          <div className="absolute inset-0 opacity-30 pointer-events-none">
            <SportVisualizer match={heroMatch} playing={heroMatch.status === 'live'} compact />
          </div>
          <div className="absolute inset-0 bg-gradient-to-r from-[#0C1210]/95 via-[#0C1210]/80 to-[#0C1210]/45" />

          <div className="relative z-10 p-5 sm:p-7 lg:p-9 flex flex-col justify-between gap-6 min-h-[290px]">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2.5 text-xs text-white/85">
                {heroMatch.status === 'live' ? (
                  <LiveBadge />
                ) : (
                  <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-[10.5px] font-bold uppercase tracking-wider">
                    {heroMatch.status}
                  </span>
                )}
                <span className="font-semibold">{heroLeague?.name}</span>
                <span aria-hidden="true">·</span>
                <span className="text-white/70">{heroMatch.matchday}</span>
                {heroSport?.isTraditional && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="text-[#F5A623] font-semibold">Heritage Spotlight</span>
                  </>
                )}
              </div>

              {heroMatch.status === 'live' && (
                <div className="flex items-center gap-1.5 text-xs font-mono-num text-white/90">
                  <Eye className="h-3.5 w-3.5 text-[#F5A623]" />
                  <span>{formatViewerCount(heroMatch.viewers)} watching</span>
                </div>
              )}
            </div>

            {heroHome && heroAway && (
              <div className={`grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] items-center gap-5 rounded-2xl ${heroFlash ? 'animate-score-flash' : ''}`}>
                <div className="flex items-center gap-4 min-w-0">
                  <TeamCrest crest={heroHome.crest} size={60} />
                  <div className="min-w-0">
                    <p className="text-[11px] uppercase tracking-wider text-white/60 font-semibold">{heroHome.city}</p>
                    <h1 className="font-display text-xl sm:text-2xl lg:text-3xl font-extrabold uppercase tracking-tight leading-tight">
                      {heroHome.name}
                    </h1>
                  </div>
                </div>

                <div className="flex flex-col items-center justify-center px-3">
                  <div className="flex items-center gap-3 font-mono-num text-2xl sm:text-4xl font-extrabold tabular-nums">
                    <span>{heroMatch.status === 'upcoming' ? '–' : heroMatch.homeScore}</span>
                    <span className="text-xs font-display font-bold uppercase tracking-widest text-[#F5A623] px-2 py-0.5 rounded-full bg-white/10">
                      VS
                    </span>
                    <span>{heroMatch.status === 'upcoming' ? '–' : heroMatch.awayScore}</span>
                  </div>
                  <p className="mt-1.5 text-xs font-mono-num text-white/75">
                    {heroMatch.homeScoreDisplay ? `${heroMatch.homeScoreDisplay}` : `${heroMatch.period} · ${heroMatch.clock}`}
                  </p>
                </div>

                <div className="flex items-center md:justify-end gap-4 min-w-0 md:text-right">
                  <div className="min-w-0 order-2 md:order-1">
                    <p className="text-[11px] uppercase tracking-wider text-white/60 font-semibold">{heroAway.city}</p>
                    <h2 className="font-display text-xl sm:text-2xl lg:text-3xl font-extrabold uppercase tracking-tight leading-tight">
                      {heroAway.name}
                    </h2>
                  </div>
                  <TeamCrest crest={heroAway.crest} size={60} className="order-1 md:order-2" />
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
              <p className="text-xs text-white/70">{heroMatch.venue}</p>
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => navigate(`/match/${heroMatch.id}`)}
                  className="inline-flex items-center gap-2 rounded-full bg-[#F5A623] px-5 py-2.5 text-xs sm:text-sm font-bold text-[#0C1210] hover:bg-[#FFB940] transition-colors whitespace-nowrap"
                >
                  <Play className="h-4 w-4 fill-current" />
                  {t.watchNow}
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/multiview')}
                  className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-2.5 text-xs sm:text-sm font-semibold text-white hover:bg-white/20 transition-colors whitespace-nowrap"
                >
                  {t.multiView} 2×2
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Live Across Four Nations */}
        <section>
          <div className="flex items-center justify-between gap-3 mb-3.5">
            <h2 className="font-display text-base sm:text-lg font-bold tracking-tight flex items-center gap-2">
              <Flame className="h-4.5 w-4.5 text-[var(--live)]" />
              {t.liveAcross}
            </h2>
            <button
              type="button"
              onClick={() => navigate('/live')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent)] hover:underline whitespace-nowrap"
            >
              All live <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5">
            {fourNationLive.map((m) => (
              <MatchCard key={m.id} match={m} />
            ))}
          </div>
        </section>

        {/* Community Leagues Live Now */}
        {communityLive.length > 0 && (
          <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-3.5">
              <div>
                <h2 className="font-display text-sm sm:text-base font-bold flex items-center gap-2">
                  <Users className="h-4 w-4 text-[var(--accent)]" />
                  Live from Community Leagues & Akhadas
                </h2>
                <p className="text-xs text-[var(--text-muted)]">Streamed directly by neighborhood clubs using Midan Go Live.</p>
              </div>
              <button
                type="button"
                onClick={() => navigate('/community')}
                className="text-xs font-semibold text-[var(--accent)] hover:underline whitespace-nowrap"
              >
                Explore Community Hub
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {communityLive.map((m) => (
                <MatchCard key={m.id} match={m} />
              ))}
            </div>
          </section>
        )}

        {/* Most Watched Grid with Working Segmented Tabs */}
        <section>
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <h2 className="font-display text-base sm:text-lg font-bold tracking-tight">
              {t.mostWatched} <span className="text-xs font-normal text-[var(--text-muted)] ml-1">({mostWatched.length})</span>
            </h2>
            <div className="flex items-center gap-1 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-1">
              {(
                [
                  { id: 'all', label: t.all },
                  { id: 'live', label: t.liveNow },
                  { id: 'upcoming', label: t.upcoming },
                  { id: 'finished', label: t.finished },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setStatusTab(tab.id)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                    statusTab === tab.id
                      ? 'bg-[var(--accent)] text-[var(--accent-text)]'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {mostWatched.length === 0 ? (
            <EmptyState
              title="No fixtures match these filters"
              description="Try switching back to All Nations or clearing your active sport or league filter."
              actionLabel="Reset filters"
              onAction={() => {
                setStatusTab('all');
                setSelectedLeagueId('all');
                setActiveRailSport('all');
                navigate('/');
              }}
            />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {mostWatched.map((m) => (
                <MatchCard key={m.id} match={m} showTimeZones={m.status === 'upcoming'} />
              ))}
            </div>
          )}
        </section>

        {/* Traditional & Heritage Spotlight Rail */}
        <section>
          <div className="flex items-center justify-between gap-3 mb-3.5">
            <h2 className="font-display text-base sm:text-lg font-bold tracking-tight flex items-center gap-2">
              <Sparkles className="h-4.5 w-4.5 text-[var(--accent)]" />
              {t.traditionalSpotlight}
            </h2>
            <button
              type="button"
              onClick={() => navigate('/heritage')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent)] hover:underline whitespace-nowrap"
            >
              Heritage Hub <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {traditionalSpotlight.map((m) => {
              const sp = getSportById(m.sportId);
              const meta = getCountryMeta(m.country);
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => navigate(`/match/${m.id}`)}
                  className="group text-left overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] transition-transform hover:-translate-y-0.5 hover:border-[var(--border-strong)]"
                >
                  <div className="relative h-32 w-full">
                    <SportVisualizer match={m} playing={false} compact />
                    <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5">
                      {m.status === 'live' ? (
                        <LiveBadge compact />
                      ) : (
                        <span className="rounded-full bg-black/70 px-2 py-0.5 text-[10px] font-bold uppercase text-white">
                          {m.status === 'upcoming' ? 'Upcoming' : 'Replay'}
                        </span>
                      )}
                    </div>
                    <span className="absolute top-2.5 right-2.5 text-xs bg-black/65 text-white px-2 py-0.5 rounded-full">
                      {meta.flag} {sp?.shortName}
                    </span>
                  </div>
                  <div className="p-3.5">
                    <p className="font-semibold text-sm text-[var(--text-primary)] truncate group-hover:text-[var(--accent)]">
                      {m.title}
                    </p>
                    <p className="mt-1 text-[11px] text-[var(--text-muted)] line-clamp-2">
                      {sp?.originNote}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      </div>

      {/* Right Rail: Trending Athlete Moves + Hot News */}
      <aside className="space-y-6">
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
          <div className="flex items-center justify-between gap-2 mb-3">
            <h3 className="font-display text-xs font-bold uppercase tracking-wider flex items-center gap-1.5">
              <TrendingUp className="h-3.5 w-3.5 text-[var(--accent)]" />
              {t.trendingMoves}
            </h3>
            <button
              type="button"
              onClick={() => navigate('/transfers')}
              className="text-[11px] font-semibold text-[var(--accent)] hover:underline"
            >
              See all
            </button>
          </div>
          <div className="divide-y divide-[var(--border-subtle)]">
            {countryMoves.map((tr) => (
              <button
                key={tr.id}
                type="button"
                onClick={() => navigate('/transfers')}
                className="w-full py-3 first:pt-1 last:pb-1 text-left group"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-bold text-[var(--text-primary)] group-hover:text-[var(--accent)] truncate">
                    {tr.playerName}
                  </p>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[9.5px] font-bold uppercase shrink-0 ${
                      tr.status === 'Confirmed'
                        ? 'bg-emerald-500/15 text-emerald-500'
                        : tr.status === 'Loan'
                          ? 'bg-sky-500/15 text-sky-400'
                          : 'bg-amber-500/15 text-amber-500'
                    }`}
                  >
                    {tr.status}
                  </span>
                </div>
                <p className="mt-1 text-[11px] text-[var(--text-muted)] truncate">
                  {tr.fromTeam} → {tr.toTeam}
                </p>
                <p className="mt-0.5 text-[11px] font-mono-num text-[var(--text-secondary)]">
                  {tr.fee} · {tr.reliability}% reliability
                </p>
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
          <div className="flex items-center justify-between gap-2 mb-3">
            <h3 className="font-display text-xs font-bold uppercase tracking-wider">{t.hotNews}</h3>
            <button
              type="button"
              onClick={() => navigate('/news')}
              className="text-[11px] font-semibold text-[var(--accent)] hover:underline"
            >
              Newsroom
            </button>
          </div>
          <div className="divide-y divide-[var(--border-subtle)]">
            {countryNews.map((n, i) => (
              <button
                key={n.id}
                type="button"
                onClick={() => navigate(`/news/${n.id}`)}
                className="w-full py-3 first:pt-1 last:pb-1 text-left group flex items-start gap-2.5"
              >
                <span className="font-mono-num text-xs font-bold text-[var(--text-muted)] mt-0.5">
                  0{i + 1}
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent)] leading-snug line-clamp-2">
                    {n.title}
                  </p>
                  <p className="mt-1 text-[10.5px] text-[var(--text-muted)]">
                    {n.category} · {n.readTime}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </aside>
    </div>
  );
};
