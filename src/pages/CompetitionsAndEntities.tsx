import React, { useMemo, useState } from 'react';
import { ArrowLeft, Award, Share2, Trophy } from 'lucide-react';
import { getCountryMeta } from '../data/countries';
import { NEWS_ARTICLES } from '../data/editorial';
import { getLeagueById, getPlayerById, getTeamById, getTeamsByLeague, LEAGUES, PLAYERS } from '../data/leaguesTeams';
import { getSportById, SPORTS } from '../data/sports';
import { useApp } from '../context/AppContext';
import { navigate } from '../utils/router';
import { EmptyState, MatchCard, TeamCrest } from '../components/common/SharedUI';

export const CompetitionsPage: React.FC = () => {
  const { prefs, t } = useApp();
  const [filter, setFilter] = useState<'all' | 'traditional' | 'community'>('all');

  const list = useMemo(() => {
    return LEAGUES.filter((l) => {
      if (prefs.country !== 'ALL' && l.country !== prefs.country) return false;
      if (filter === 'traditional' && !l.isTraditional) return false;
      if (filter === 'community' && !l.isCommunity) return false;
      return true;
    });
  }, [prefs.country, filter]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight flex items-center gap-2.5">
            <Trophy className="h-6 w-6 text-[var(--accent)]" />
            {t.competitions} & Leagues
          </h1>
          <p className="text-xs sm:text-sm text-[var(--text-muted)] mt-1">
            {list.length} active championships spanning flagship leagues, heritage cups, and grassroots circuits.
          </p>
        </div>

        <div className="flex items-center gap-1 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-1">
          {(
            [
              { id: 'all', label: 'All' },
              { id: 'traditional', label: 'Heritage' },
              { id: 'community', label: 'Community' },
            ] as const
          ).map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilter(f.id)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                filter === f.id ? 'bg-[var(--accent)] text-[var(--accent-text)]' : 'text-[var(--text-secondary)]'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {list.map((lg) => {
          const sp = getSportById(lg.sportId);
          return (
            <button
              key={lg.id}
              type="button"
              onClick={() => navigate(`/competition/${lg.id}`)}
              className="group text-left rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 hover:border-[var(--accent)] transition-colors flex flex-col justify-between gap-4"
            >
              <div>
                <p className="text-[11px] font-semibold text-[var(--text-muted)]">
                  {getCountryMeta(lg.country).flag} {sp?.name} · {lg.season}
                </p>
                <h2 className="mt-1 font-display text-base font-bold group-hover:text-[var(--accent)] transition-colors">
                  {lg.name}
                </h2>
                <p className="mt-1.5 text-xs text-[var(--text-secondary)] line-clamp-2">{lg.description}</p>
              </div>
              <div className="pt-3 border-t border-[var(--border-subtle)] flex items-center justify-between text-[11px]">
                <span className="text-[var(--text-muted)]">{lg.format}</span>
                <span className="font-semibold text-[var(--accent)]">{lg.trophyName} →</span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export const CompetitionDetailPage: React.FC<{ leagueId?: string }> = ({ leagueId }) => {
  const { matches } = useApp();
  const [tab, setTab] = useState<'overview' | 'teams' | 'table' | 'fixtures' | 'news'>('overview');
  const league = leagueId ? getLeagueById(leagueId) : undefined;

  if (!league) {
    return (
      <EmptyState
        title="Competition not found"
        description="Browse all four-nation leagues and heritage championships."
        actionLabel="All Competitions"
        onAction={() => navigate('/competitions')}
      />
    );
  }

  const teams = getTeamsByLeague(league.id);
  const fixtures = matches.filter((m) => m.leagueId === league.id);
  const sport = getSportById(league.sportId);
  const relatedNews = NEWS_ARTICLES.filter((n) => n.sportId === league.sportId || n.country === league.country).slice(0, 4);

  return (
    <div className="space-y-6">
      <button type="button" onClick={() => navigate('/competitions')} className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-muted)] hover:text-[var(--accent)]">
        <ArrowLeft className="h-3.5 w-3.5" /> All Competitions
      </button>

      <header className="rounded-3xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-6 sm:p-8 space-y-3">
        <p className="text-xs font-bold uppercase tracking-wider text-[var(--accent)]">
          {getCountryMeta(league.country).flag} {sport?.name} · {league.season}
        </p>
        <h1 className="font-display text-2xl sm:text-4xl font-extrabold">{league.name}</h1>
        <p className="text-sm text-[var(--text-secondary)] max-w-2xl">{league.description}</p>
        <div className="flex flex-wrap gap-3 pt-2 text-xs font-mono-num">
          <span className="rounded-full bg-[var(--bg-elevated)] px-3 py-1">Teams: {teams.length}</span>
          <span className="rounded-full bg-[var(--bg-elevated)] px-3 py-1">Fixtures: {fixtures.length}</span>
          <span className="rounded-full bg-[var(--bg-elevated)] px-3 py-1">Trophy: {league.trophyName}</span>
        </div>
        {sport?.isTraditional && (
          <p className="rounded-xl bg-[var(--accent-soft)]/50 border border-[var(--accent)]/25 px-3.5 py-2 text-xs text-[var(--text-secondary)]">
            <strong className="text-[var(--accent)]">Cultural context:</strong> {sport.originNote}
          </p>
        )}
      </header>

      <div className="flex items-center gap-1 border-b border-[var(--border-subtle)] overflow-x-auto no-scrollbar">
        {(['overview', 'teams', 'table', 'fixtures', 'news'] as const).map((tb) => (
          <button
            key={tb}
            type="button"
            onClick={() => setTab(tb)}
            className={`px-4 py-2.5 text-xs font-bold capitalize border-b-2 whitespace-nowrap ${
              tab === tb ? 'border-[var(--accent)] text-[var(--accent)]' : 'border-transparent text-[var(--text-muted)]'
            }`}
          >
            {tb}
          </button>
        ))}
      </div>

      {tab === 'overview' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {fixtures.slice(0, 6).map((m) => (
            <MatchCard key={m.id} match={m} />
          ))}
        </div>
      )}

      {tab === 'teams' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {teams.map((tm) => (
            <button
              key={tm.id}
              type="button"
              onClick={() => navigate(`/team/${tm.id}`)}
              className="flex items-center gap-3.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 text-left hover:border-[var(--accent)]"
            >
              <TeamCrest crest={tm.crest} size={44} />
              <div>
                <p className="font-bold text-sm">{tm.name}</p>
                <p className="text-xs text-[var(--text-muted)]">{tm.venue}</p>
              </div>
            </button>
          ))}
        </div>
      )}

      {tab === 'table' && (
        <div className="overflow-x-auto rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
          <table className="w-full text-left text-xs min-w-[500px]">
            <thead className="border-b border-[var(--border-subtle)] text-[var(--text-muted)] uppercase text-[10.5px]">
              <tr>
                <th className="py-2.5 px-3">Pos</th>
                <th className="py-2.5 px-3">Team</th>
                <th className="py-2.5 px-3 text-right">P</th>
                <th className="py-2.5 px-3 text-right">W</th>
                <th className="py-2.5 px-3 text-right">L</th>
                <th className="py-2.5 px-3 text-right">Pts</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {[...teams].sort((a, b) => b.stats.points - a.stats.points).map((tm, i) => (
                <tr key={tm.id}>
                  <td className="py-2.5 px-3 font-mono-num font-bold">{i + 1}</td>
                  <td className="py-2.5 px-3">
                    <button type="button" onClick={() => navigate(`/team/${tm.id}`)} className="font-semibold hover:text-[var(--accent)]">
                      {tm.name}
                    </button>
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono-num">{tm.stats.played}</td>
                  <td className="py-2.5 px-3 text-right font-mono-num">{tm.stats.won}</td>
                  <td className="py-2.5 px-3 text-right font-mono-num">{tm.stats.lost}</td>
                  <td className="py-2.5 px-3 text-right font-mono-num font-bold text-[var(--accent)]">{tm.stats.points}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'fixtures' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {fixtures.map((m) => (
            <MatchCard key={m.id} match={m} showTimeZones />
          ))}
        </div>
      )}

      {tab === 'news' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {relatedNews.map((n) => (
            <button key={n.id} type="button" onClick={() => navigate(`/news/${n.id}`)} className="text-left rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 hover:border-[var(--accent)]">
              <p className="text-[11px] text-[var(--text-muted)]">{n.category} · {n.publishedAt}</p>
              <p className="font-bold text-sm mt-1">{n.title}</p>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export const TeamPage: React.FC<{ teamId?: string }> = ({ teamId }) => {
  const { matches, followedTeams, toggleFollowTeam, showToast } = useApp();
  const [tab, setTab] = useState<'overview' | 'fixtures' | 'roster' | 'stats'>('overview');
  const team = teamId ? getTeamById(teamId) : undefined;

  if (!team) {
    return (
      <EmptyState
        title="Team not found"
        description="Explore competitions to view active teams and squads."
        actionLabel="Browse Competitions"
        onAction={() => navigate('/competitions')}
      />
    );
  }

  const league = getLeagueById(team.leagueId);
  const sport = getSportById(team.sportId);
  const roster = PLAYERS.filter((p) => p.teamId === team.id);
  const fixtures = matches.filter((m) => m.homeTeamId === team.id || m.awayTeamId === team.id);
  const isFollowed = followedTeams.includes(team.id);

  return (
    <div className="space-y-6">
      <button type="button" onClick={() => league && navigate(`/competition/${league.id}`)} className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-muted)] hover:text-[var(--accent)]">
        <ArrowLeft className="h-3.5 w-3.5" /> {league?.name || 'Competitions'}
      </button>

      <header className="rounded-3xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-5">
          <TeamCrest crest={team.crest} size={76} />
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[var(--accent)]">
              {getCountryMeta(team.country).flag} {sport?.name} · {team.venueType}
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold mt-0.5">{team.name}</h1>
            <p className="text-xs text-[var(--text-muted)] mt-1">
              {team.venue} · Founded {team.founded} · Coach: {team.coach}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => toggleFollowTeam(team.id)}
            className={`rounded-full px-4 py-2 text-xs font-bold ${
              isFollowed ? 'bg-[var(--accent-soft)] text-[var(--accent)] border border-[var(--accent)]/40' : 'bg-[var(--accent)] text-[var(--accent-text)]'
            }`}
          >
            {isFollowed ? 'Following' : 'Follow Team'}
          </button>
          <button
            type="button"
            onClick={() => {
              navigator.clipboard?.writeText(window.location.href).catch(() => {});
              showToast('Team link copied!', 'success');
            }}
            className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-2"
            aria-label="Share team"
          >
            <Share2 className="h-4 w-4" />
          </button>
        </div>
      </header>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
          <p className="text-[10.5px] uppercase text-[var(--text-muted)]">Record</p>
          <p className="font-mono-num text-xl font-extrabold mt-0.5">{team.stats.won}–{team.stats.lost}</p>
        </div>
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
          <p className="text-[10.5px] uppercase text-[var(--text-muted)]">Points</p>
          <p className="font-mono-num text-xl font-extrabold text-[var(--accent)] mt-0.5">{team.stats.points}</p>
        </div>
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
          <p className="text-[10.5px] uppercase text-[var(--text-muted)]">Titles</p>
          <p className="font-mono-num text-xl font-extrabold mt-0.5">{team.titles}</p>
        </div>
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
          <p className="text-[10.5px] uppercase text-[var(--text-muted)]">Recent Form</p>
          <p className="font-mono-num text-sm font-bold mt-1.5">{team.stats.form.join(' · ')}</p>
        </div>
      </div>

      <div className="flex items-center gap-1 border-b border-[var(--border-subtle)]">
        {(['overview', 'fixtures', 'roster', 'stats'] as const).map((tb) => (
          <button
            key={tb}
            type="button"
            onClick={() => setTab(tb)}
            className={`px-4 py-2.5 text-xs font-bold capitalize border-b-2 ${
              tab === tb ? 'border-[var(--accent)] text-[var(--accent)]' : 'border-transparent text-[var(--text-muted)]'
            }`}
          >
            {tb}
          </button>
        ))}
      </div>

      {tab === 'overview' && (
        <div className="space-y-4">
          <p className="text-sm text-[var(--text-secondary)] max-w-3xl">{team.bio}</p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {fixtures.map((m) => <MatchCard key={m.id} match={m} showTimeZones />)}
          </div>
        </div>
      )}

      {tab === 'fixtures' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {fixtures.length === 0 ? <p className="text-xs text-[var(--text-muted)]">No fixtures scheduled.</p> : fixtures.map((m) => <MatchCard key={m.id} match={m} showTimeZones />)}
        </div>
      )}

      {tab === 'roster' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {roster.length === 0 ? (
            <p className="text-xs text-[var(--text-muted)] col-span-full">Featured squad profiles populate on match day inside the player page.</p>
          ) : (
            roster.map((pl) => (
              <button key={pl.id} type="button" onClick={() => navigate(`/player/${pl.id}`)} className="text-left rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 hover:border-[var(--accent)]">
                <p className="font-bold text-sm">{pl.name}</p>
                <p className="text-xs text-[var(--text-muted)]">{pl.role} · #{pl.number}</p>
                <p className="mt-2 font-mono-num text-xs text-[var(--accent)]">{pl.primaryStatLabel}: {pl.primaryStatValue}</p>
              </button>
            ))
          )}
        </div>
      )}

      {tab === 'stats' && (
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 text-xs space-y-2">
          <p><strong>Matches Played:</strong> {team.stats.played}</p>
          <p><strong>Points / Runs For:</strong> {team.stats.pointsFor}</p>
          <p><strong>Points / Runs Against:</strong> {team.stats.pointsAgainst}</p>
          {team.stats.nrr && <p><strong>Net Run Rate:</strong> {team.stats.nrr}</p>}
        </div>
      )}
    </div>
  );
};

export const PlayerPage: React.FC<{ playerId?: string }> = ({ playerId }) => {
  const player = playerId ? getPlayerById(playerId) : undefined;
  if (!player) {
    return (
      <EmptyState
        title="Athlete profile not found"
        description="Explore the Stats page to compare athletes across all four nations."
        actionLabel="Go to Stats"
        onAction={() => navigate('/stats')}
      />
    );
  }
  const team = getTeamById(player.teamId);
  const sport = getSportById(player.sportId);

  return (
    <div className="space-y-6">
      <button type="button" onClick={() => team && navigate(`/team/${team.id}`)} className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-muted)] hover:text-[var(--accent)]">
        <ArrowLeft className="h-3.5 w-3.5" /> {team?.name || 'Back'}
      </button>

      <header className="rounded-3xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-6 sm:p-8 flex flex-wrap items-center justify-between gap-6">
        <div className="flex items-center gap-5">
          <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-[var(--accent-soft)] border border-[var(--accent)]/40 font-display text-2xl font-extrabold text-[var(--accent)]">
            {player.name.split(' ').map((w) => w[0]).join('').slice(0, 2)}
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[var(--accent)]">
              {getCountryMeta(player.country).flag} {sport?.name} · {player.role}
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold mt-0.5">{player.name}</h1>
            <p className="text-xs text-[var(--text-muted)] mt-1">
              {team?.name} · Age {player.age} · {player.height}{player.weight ? ` · ${player.weight}` : ''} · {player.hometown}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => navigate('/stats')}
          className="inline-flex items-center gap-2 rounded-full bg-[var(--accent)] px-4 py-2 text-xs font-bold text-[var(--accent-text)]"
        >
          <Award className="h-4 w-4" /> Compare Athlete
        </button>
      </header>

      <p className="text-sm text-[var(--text-secondary)] max-w-3xl">{player.bio}</p>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
          <p className="text-[10.5px] uppercase text-[var(--text-muted)]">{player.primaryStatLabel}</p>
          <p className="font-mono-num text-2xl font-extrabold text-[var(--accent)] mt-0.5">{player.primaryStatValue}</p>
        </div>
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
          <p className="text-[10.5px] uppercase text-[var(--text-muted)]">{player.secondaryStatLabel}</p>
          <p className="font-mono-num text-2xl font-extrabold mt-0.5">{player.secondaryStatValue}</p>
        </div>
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
          <p className="text-[10.5px] uppercase text-[var(--text-muted)]">{player.tertiaryStatLabel}</p>
          <p className="font-mono-num text-2xl font-extrabold mt-0.5">{player.tertiaryStatValue}</p>
        </div>
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
          <p className="text-[10.5px] uppercase text-[var(--text-muted)]">Form Rating</p>
          <p className="font-mono-num text-2xl font-extrabold mt-0.5">{player.rating}/10</p>
        </div>
      </div>

      <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-3">
        <h2 className="font-display text-sm font-bold uppercase tracking-wider">Recent Match Form</h2>
        <div className="flex items-end gap-3 h-28 pt-2 border-b border-[var(--border-subtle)]">
          {player.recentForm.map((val, i) => (
            <div key={i} className="flex-1 flex flex-col items-center justify-end gap-1 h-full">
              <span className="font-mono-num text-[11px] font-bold">{val}</span>
              <div className="w-full max-w-12 rounded-t-lg bg-[var(--accent)]" style={{ height: `${val}%` }} />
              <span className="text-[10px] text-[var(--text-muted)]">M{i + 1}</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export const SportCatalogPage: React.FC<{ sportId?: string }> = ({ sportId }) => {
  const { matches } = useApp();
  const sport = sportId ? getSportById(sportId) : undefined;

  if (!sport) {
    return (
      <div className="space-y-6">
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold">Complete Sports Catalog ({SPORTS.length})</h1>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {SPORTS.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => navigate(`/sport/${s.id}`)}
              className="text-left rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 hover:border-[var(--accent)]"
            >
              <p className="font-bold text-sm">{s.name}</p>
              <p className="text-[11px] text-[var(--text-muted)] mt-0.5">{s.countries.join(' · ')} {s.isTraditional ? '· Heritage' : ''}</p>
            </button>
          ))}
        </div>
      </div>
    );
  }

  const leagues = LEAGUES.filter((l) => l.sportId === sport.id);
  const fixtures = matches.filter((m) => m.sportId === sport.id);

  return (
    <div className="space-y-6">
      <button type="button" onClick={() => navigate('/heritage')} className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-muted)] hover:text-[var(--accent)]">
        <ArrowLeft className="h-3.5 w-3.5" /> Sports & Heritage
      </button>

      <header className="rounded-3xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-6 sm:p-8 space-y-3">
        <p className="text-xs font-bold uppercase tracking-wider text-[var(--accent)]">
          {sport.countries.map((c) => getCountryMeta(c).flag).join(' ')} {sport.isTraditional ? 'Traditional & Heritage Sport' : 'League Sport'}
        </p>
        <h1 className="font-display text-2xl sm:text-4xl font-extrabold">{sport.name}</h1>
        <p className="text-sm text-[var(--text-secondary)] max-w-3xl">{sport.description}</p>
        <div className="rounded-xl border border-[var(--accent)]/30 bg-[var(--accent-soft)]/40 p-3.5 text-xs text-[var(--text-secondary)] max-w-3xl">
          <strong className="text-[var(--accent)] mr-1">Origins & cultural context:</strong>
          {sport.originNote}
        </div>
      </header>

      <section>
        <h2 className="font-display text-base font-bold mb-3">Leagues & Circuits ({leagues.length})</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {leagues.map((lg) => (
            <button
              key={lg.id}
              type="button"
              onClick={() => navigate(`/competition/${lg.id}`)}
              className="text-left rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 hover:border-[var(--accent)]"
            >
              <p className="font-bold text-sm">{lg.name}</p>
              <p className="text-xs text-[var(--text-muted)] mt-1">{lg.format} · {lg.season}</p>
            </button>
          ))}
        </div>
      </section>

      <section>
        <h2 className="font-display text-base font-bold mb-3">Live, Upcoming & Replay Coverage ({fixtures.length})</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {fixtures.map((m) => <MatchCard key={m.id} match={m} showTimeZones />)}
        </div>
      </section>
    </div>
  );
};
