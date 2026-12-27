import React, { useMemo, useState } from 'react';
import { Bell, BellOff, Eye, Grid2x2, Play, Search } from 'lucide-react';
import { COUNTRIES, getCountryMeta } from '../data/countries';
import { LEAGUES, getLeagueById, getTeamById } from '../data/leaguesTeams';
import { getSportById, SPORTS } from '../data/sports';
import { useApp } from '../context/AppContext';
import type { CountryCode, MatchStatus } from '../types';
import { navigate } from '../utils/router';
import { formatInTimeZone, formatViewerCount, getDayKey } from '../utils/time';
import { EmptyState, LiveBadge, MatchCard, StatusBadge, TeamCrest } from '../components/common/SharedUI';
import { SportVisualizer } from '../components/visualizers/SportVisualizer';

export const LivePage: React.FC<{ querySport?: string; queryLeague?: string }> = ({
  querySport,
  queryLeague,
}) => {
  const {
    prefs,
    setCountryGlobal,
    matches,
    activeRailSport,
    selectedLeagueId,
    setSelectedLeagueId,
    reminders,
    toggleReminder,
    t,
  } = useApp();

  const [statusFilter, setStatusFilter] = useState<'all' | MatchStatus>('all');
  const [dateFilter, setDateFilter] = useState<'all' | 'today' | 'tomorrow' | 'week'>('all');
  const [searchText, setSearchText] = useState('');
  const [sportFilter, setSportFilter] = useState<string>(querySport || 'all');

  const activeLeague = queryLeague || (selectedLeagueId !== 'all' ? selectedLeagueId : 'all');

  const todayKey = getDayKey(new Date().toISOString(), prefs.myTimeZone);
  const tomorrowKey = getDayKey(new Date(Date.now() + 86400 * 1000).toISOString(), prefs.myTimeZone);

  const filtered = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    return matches.filter((m) => {
      if (prefs.country !== 'ALL' && m.country !== prefs.country) return false;
      if (statusFilter !== 'all' && m.status !== statusFilter) return false;
      if (activeLeague !== 'all' && m.leagueId !== activeLeague) return false;
      if (activeRailSport !== 'all') {
        const sp = getSportById(m.sportId);
        if (!sp || sp.railGroup !== activeRailSport) return false;
      }
      if (sportFilter !== 'all') {
        const sp = getSportById(m.sportId);
        if (m.sportId !== sportFilter && sp?.railGroup !== sportFilter) return false;
      }
      if (dateFilter !== 'all') {
        const dKey = getDayKey(m.startTimeISO, prefs.myTimeZone);
        if (dateFilter === 'today' && dKey !== todayKey) return false;
        if (dateFilter === 'tomorrow' && dKey !== tomorrowKey) return false;
      }
      if (q) {
        const h = getTeamById(m.homeTeamId)?.name.toLowerCase() || '';
        const a = getTeamById(m.awayTeamId)?.name.toLowerCase() || '';
        const sp = getSportById(m.sportId)?.name.toLowerCase() || '';
        if (!m.title.toLowerCase().includes(q) && !h.includes(q) && !a.includes(q) && !sp.includes(q)) {
          return false;
        }
      }
      return true;
    });
  }, [matches, prefs.country, prefs.myTimeZone, statusFilter, activeLeague, activeRailSport, sportFilter, dateFilter, searchText, todayKey, tomorrowKey]);

  const liveTrending = useMemo(
    () => filtered.filter((m) => m.status === 'live').sort((a, b) => b.viewers - a.viewers),
    [filtered]
  );
  const upcomingList = useMemo(
    () => filtered.filter((m) => m.status === 'upcoming').slice(0, 8),
    [filtered]
  );

  const broadcasters = useMemo(() => {
    const map = new Map<string, { name: string; liveCount: number; viewers: number }>();
    matches.forEach((m) => {
      if (m.status !== 'live') return;
      const cur = map.get(m.broadcaster) || { name: m.broadcaster, liveCount: 0, viewers: 0 };
      cur.liveCount += 1;
      cur.viewers += m.viewers;
      map.set(m.broadcaster, cur);
    });
    return Array.from(map.values()).sort((a, b) => b.viewers - a.viewers).slice(0, 5);
  }, [matches]);

  const resetAll = () => {
    setCountryGlobal('ALL');
    setStatusFilter('all');
    setDateFilter('all');
    setSportFilter('all');
    setSelectedLeagueId('all');
    setSearchText('');
    navigate('/live');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight flex items-center gap-2.5">
            {t.live} Broadcasts
            <LiveBadge />
          </h1>
          <p className="text-xs sm:text-sm text-[var(--text-muted)] mt-1">
            {liveTrending.length} live streams · {filtered.length} total matching fixtures
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate('/multiview')}
          className="inline-flex items-center gap-2 rounded-full bg-[var(--accent)] px-4 py-2 text-xs font-bold text-[var(--accent-text)] hover:opacity-90 whitespace-nowrap"
        >
          <Grid2x2 className="h-4 w-4" />
          Open {t.multiView} (2×2)
        </button>
      </div>

      {/* Working Filters Bar */}
      <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-2.5">
          <div className="relative lg:col-span-2">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[var(--text-muted)]" />
            <input
              type="text"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder="Search team, sport, fixture..."
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] pl-9 pr-3 py-2 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
            />
          </div>

          <select
            aria-label="Filter by country"
            value={prefs.country}
            onChange={(e) => setCountryGlobal(e.target.value as CountryCode)}
            className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs"
          >
            {COUNTRIES.map((c) => (
              <option key={c.code} value={c.code}>
                {c.flag} {c.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by sport"
            value={sportFilter}
            onChange={(e) => setSportFilter(e.target.value)}
            className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs"
          >
            <option value="all">All Sports</option>
            {SPORTS.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by league"
            value={activeLeague}
            onChange={(e) => setSelectedLeagueId(e.target.value)}
            className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs"
          >
            <option value="all">All Leagues</option>
            {LEAGUES.map((l) => (
              <option key={l.id} value={l.id}>
                {l.shortName} ({l.country})
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'all' | MatchStatus)}
            className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs"
          >
            <option value="all">All Statuses</option>
            <option value="live">Live Now</option>
            <option value="upcoming">Upcoming</option>
            <option value="finished">Finished / Replay</option>
          </select>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1">
            {(['all', 'today', 'tomorrow', 'week'] as const).map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setDateFilter(d)}
                className={`rounded-full px-3 py-1 text-[11px] font-semibold capitalize ${
                  dateFilter === d
                    ? 'bg-[var(--accent)] text-[var(--accent-text)]'
                    : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)]'
                }`}
              >
                {d === 'all' ? 'Any date' : d === 'week' ? 'This week' : d}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={resetAll}
            className="text-[11px] font-semibold text-[var(--accent)] hover:underline"
          >
            Reset all filters
          </button>
        </div>
      </section>

      {/* Trending Now Live Stream Cards */}
      {liveTrending.length > 0 && (
        <section>
          <h2 className="font-display text-base font-bold mb-3">Trending Now</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {liveTrending.map((m) => {
              const home = getTeamById(m.homeTeamId);
              const away = getTeamById(m.awayTeamId);
              const league = getLeagueById(m.leagueId);
              return (
                <div
                  key={m.id}
                  className="group overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] flex flex-col hover:border-[var(--border-strong)] transition-colors"
                >
                  <button
                    type="button"
                    onClick={() => navigate(`/match/${m.id}`)}
                    className="relative aspect-video w-full overflow-hidden"
                  >
                    <SportVisualizer match={m} playing compact />
                    <div className="absolute top-3 left-3 flex items-center gap-2">
                      <LiveBadge compact />
                      <span className="rounded-full bg-black/75 px-2 py-0.5 text-[10.5px] font-mono-num text-white flex items-center gap-1">
                        <Eye className="h-3 w-3" /> {formatViewerCount(m.viewers)}
                      </span>
                    </div>
                    <div className="absolute bottom-3 inset-x-3 flex items-center justify-between text-white">
                      <span className="font-mono-num text-sm font-extrabold bg-black/70 px-2.5 py-1 rounded-lg">
                        {home?.abbr} {m.homeScore} – {m.awayScore} {away?.abbr}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#F5A623] px-3 py-1 text-[11px] font-bold text-[#0C1210]">
                        <Play className="h-3 w-3 fill-current" /> Watch
                      </span>
                    </div>
                  </button>
                  <div className="p-3.5">
                    <p className="font-semibold text-sm text-[var(--text-primary)] truncate">{m.title}</p>
                    <p className="text-[11px] text-[var(--text-muted)] mt-0.5 truncate">
                      {getCountryMeta(m.country).flag} {league?.name} · {m.broadcaster}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Top Broadcasters + Upcoming */}
      <div className="grid grid-cols-1 xl:grid-cols-[1fr_320px] gap-6">
        <section>
          <h2 className="font-display text-base font-bold mb-3">All Matching Fixtures</h2>
          {filtered.length === 0 ? (
            <EmptyState
              title="No streams found"
              description="Adjust your country, sport, date, or search filter to explore live and upcoming matches."
              actionLabel="Reset filters"
              onAction={resetAll}
            />
          ) : (
            <div className="overflow-x-auto rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
              <table className="w-full text-left text-xs min-w-[640px]">
                <thead className="border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)]/60 text-[10.5px] uppercase tracking-wider text-[var(--text-muted)]">
                  <tr>
                    <th className="py-2.5 px-3">Status</th>
                    <th className="py-2.5 px-3">Matchup</th>
                    <th className="py-2.5 px-3">League / Sport</th>
                    <th className="py-2.5 px-3 text-right">Score</th>
                    <th className="py-2.5 px-3 text-right">Time ({prefs.myTimeZone})</th>
                    <th className="py-2.5 px-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)]">
                  {filtered.slice(0, 24).map((m) => {
                    const home = getTeamById(m.homeTeamId);
                    const away = getTeamById(m.awayTeamId);
                    const sp = getSportById(m.sportId);
                    const hasRem = reminders.includes(m.id);
                    return (
                      <tr key={m.id} className="hover:bg-[var(--bg-elevated)]/40 transition-colors">
                        <td className="py-2.5 px-3">
                          <StatusBadge status={m.status} clock={m.status === 'live' ? m.clock : undefined} />
                        </td>
                        <td className="py-2.5 px-3">
                          <button
                            type="button"
                            onClick={() => navigate(`/match/${m.id}`)}
                            className="flex items-center gap-2 font-semibold text-[var(--text-primary)] hover:text-[var(--accent)]"
                          >
                            {home && <TeamCrest crest={home.crest} size={22} />}
                            <span>{home?.shortName} vs {away?.shortName}</span>
                          </button>
                        </td>
                        <td className="py-2.5 px-3 text-[var(--text-muted)]">
                          {getCountryMeta(m.country).flag} {sp?.shortName}
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono-num font-bold">
                          {m.status === 'upcoming' ? '–' : `${m.homeScore} – ${m.awayScore}`}
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono-num text-[var(--text-muted)]">
                          {formatInTimeZone(m.startTimeISO, prefs.myTimeZone)}
                        </td>
                        <td className="py-2.5 px-3 text-right">
                          {m.status === 'upcoming' ? (
                            <button
                              type="button"
                              onClick={() => toggleReminder(m.id)}
                              className="inline-flex items-center gap-1 rounded-full bg-[var(--bg-elevated)] px-2.5 py-1 text-[10.5px] font-semibold"
                            >
                              {hasRem ? <Bell className="h-3 w-3 text-[var(--accent)] fill-current" /> : <BellOff className="h-3 w-3" />}
                              {hasRem ? 'Set' : 'Notify'}
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => navigate(`/match/${m.id}`)}
                              className="rounded-full bg-[var(--accent-soft)] text-[var(--accent)] px-2.5 py-1 text-[10.5px] font-bold"
                            >
                              {m.status === 'live' ? 'Watch' : 'Replay'}
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <aside className="space-y-5">
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
            <h3 className="font-display text-xs font-bold uppercase tracking-wider mb-3">Top Broadcasters Live</h3>
            <div className="space-y-2.5">
              {broadcasters.map((b) => (
                <div key={b.name} className="flex items-center justify-between text-xs">
                  <div>
                    <p className="font-semibold text-[var(--text-primary)]">{b.name}</p>
                    <p className="text-[10.5px] text-[var(--text-muted)]">{b.liveCount} live feed(s)</p>
                  </div>
                  <span className="font-mono-num text-[var(--accent)] font-semibold">
                    {formatViewerCount(b.viewers)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
            <h3 className="font-display text-xs font-bold uppercase tracking-wider mb-3">Upcoming Live</h3>
            <div className="space-y-3">
              {upcomingList.slice(0, 3).map((m) => (
                <MatchCard key={m.id} match={m} showTimeZones />
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};
