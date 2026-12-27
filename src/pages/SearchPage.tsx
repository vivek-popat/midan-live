import React, { useMemo, useState } from 'react';
import { Search, TrendingUp, X } from 'lucide-react';
import { NEWS_ARTICLES, TRENDING_SEARCHES } from '../data/editorial';
import { LEAGUES, PLAYERS, TEAMS } from '../data/leaguesTeams';
import { SPORTS } from '../data/sports';
import { useApp } from '../context/AppContext';
import { navigate } from '../utils/router';
import { EmptyState, MatchCard, TeamCrest } from '../components/common/SharedUI';

export const SearchPage: React.FC = () => {
  const { matches } = useApp();
  const [query, setQuery] = useState('');
  const [type, setType] = useState<'all' | 'matches' | 'teams' | 'players' | 'sports' | 'news'>('all');

  const q = query.trim().toLowerCase();

  const results = useMemo(() => {
    if (!q) return { matches: [], teams: [], players: [], sports: [], news: [], leagues: [] };
    return {
      matches: matches.filter((m) => m.title.toLowerCase().includes(q) || m.venue.toLowerCase().includes(q) || m.sportId.includes(q)),
      teams: TEAMS.filter((t) => t.name.toLowerCase().includes(q) || t.city.toLowerCase().includes(q) || t.abbr.toLowerCase().includes(q)),
      players: PLAYERS.filter((p) => p.name.toLowerCase().includes(q) || p.role.toLowerCase().includes(q)),
      sports: SPORTS.filter((s) => s.name.toLowerCase().includes(q) || s.originNote.toLowerCase().includes(q)),
      news: NEWS_ARTICLES.filter((n) => n.title.toLowerCase().includes(q) || n.category.toLowerCase().includes(q)),
      leagues: LEAGUES.filter((l) => l.name.toLowerCase().includes(q) || l.shortName.toLowerCase().includes(q)),
    };
  }, [q, matches]);

  const total =
    results.matches.length +
    results.teams.length +
    results.players.length +
    results.sports.length +
    results.news.length +
    results.leagues.length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight">Search Midan Live</h1>
        <p className="text-xs sm:text-sm text-[var(--text-muted)] mt-1">
          Find matches, teams, pehlwans, sports, leagues, and heritage features across all four nations.
        </p>
      </div>

      <div className="relative max-w-2xl">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4.5 w-4.5 text-[var(--text-muted)]" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Try: Kushti, Ki-o-Rahi, Deccan, Curling, Rodeo, Vallam Kali..."
          className="w-full rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] pl-11 pr-11 py-3.5 text-sm"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery('')}
            aria-label="Clear search"
            className="absolute right-4 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {!q ? (
        <div className="space-y-3">
          <p className="flex items-center gap-1.5 text-xs font-display font-bold uppercase tracking-wider text-[var(--text-muted)]">
            <TrendingUp className="h-3.5 w-3.5 text-[var(--accent)]" />
            Trending Searches
          </p>
          <div className="flex flex-wrap gap-2">
            {TRENDING_SEARCHES.map((term) => (
              <button
                key={term}
                type="button"
                onClick={() => setQuery(term)}
                className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2 text-xs font-semibold hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors"
              >
                {term}
              </button>
            ))}
          </div>
        </div>
      ) : total === 0 ? (
        <EmptyState
          title={`No results for “${query}”`}
          description="Check the spelling or browse one of our four-nation sports or trending topics."
          actionLabel="Clear Search"
          onAction={() => setQuery('')}
        />
      ) : (
        <div className="space-y-6">
          <div className="flex flex-wrap gap-2">
            {[
              { id: 'all', label: 'All', count: total },
              { id: 'matches', label: 'Matches', count: results.matches.length },
              { id: 'teams', label: 'Teams', count: results.teams.length },
              { id: 'players', label: 'Athletes', count: results.players.length },
              { id: 'sports', label: 'Sports', count: results.sports.length },
              { id: 'news', label: 'News', count: results.news.length },
            ].map((tb) => (
              <button
                key={tb.id}
                type="button"
                onClick={() => setType(tb.id as typeof type)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold ${
                  type === tb.id ? 'bg-[var(--accent)] text-[var(--accent-text)]' : 'bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-secondary)]'
                }`}
              >
                {tb.label} ({tb.count})
              </button>
            ))}
          </div>

          {(type === 'all' || type === 'matches') && results.matches.length > 0 && (
            <section>
              <h2 className="font-display text-sm font-bold uppercase tracking-wider text-[var(--text-muted)] mb-3">Matches</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {results.matches.slice(0, 6).map((m) => <MatchCard key={m.id} match={m} showTimeZones />)}
              </div>
            </section>
          )}

          {(type === 'all' || type === 'sports') && results.sports.length > 0 && (
            <section>
              <h2 className="font-display text-sm font-bold uppercase tracking-wider text-[var(--text-muted)] mb-3">Sports</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {results.sports.map((s) => (
                  <button key={s.id} type="button" onClick={() => navigate(`/sport/${s.id}`)} className="text-left rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 hover:border-[var(--accent)]">
                    <p className="font-bold text-sm">{s.name}</p>
                    <p className="text-xs text-[var(--text-muted)] mt-1 line-clamp-2">{s.originNote}</p>
                  </button>
                ))}
              </div>
            </section>
          )}

          {(type === 'all' || type === 'teams') && results.teams.length > 0 && (
            <section>
              <h2 className="font-display text-sm font-bold uppercase tracking-wider text-[var(--text-muted)] mb-3">Teams</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {results.teams.slice(0, 9).map((tm) => (
                  <button key={tm.id} type="button" onClick={() => navigate(`/team/${tm.id}`)} className="flex items-center gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5 text-left hover:border-[var(--accent)]">
                    <TeamCrest crest={tm.crest} size={36} />
                    <div>
                      <p className="font-bold text-sm">{tm.name}</p>
                      <p className="text-[11px] text-[var(--text-muted)]">{tm.city}</p>
                    </div>
                  </button>
                ))}
              </div>
            </section>
          )}

          {(type === 'all' || type === 'players') && results.players.length > 0 && (
            <section>
              <h2 className="font-display text-sm font-bold uppercase tracking-wider text-[var(--text-muted)] mb-3">Athletes</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {results.players.map((pl) => (
                  <button key={pl.id} type="button" onClick={() => navigate(`/player/${pl.id}`)} className="text-left rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 hover:border-[var(--accent)]">
                    <p className="font-bold text-sm">{pl.name}</p>
                    <p className="text-xs text-[var(--text-muted)]">{pl.role} · {pl.primaryStatLabel}: {pl.primaryStatValue}</p>
                  </button>
                ))}
              </div>
            </section>
          )}

          {(type === 'all' || type === 'news') && results.news.length > 0 && (
            <section>
              <h2 className="font-display text-sm font-bold uppercase tracking-wider text-[var(--text-muted)] mb-3">News</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {results.news.map((ar) => (
                  <button key={ar.id} type="button" onClick={() => navigate(`/news/${ar.id}`)} className="text-left rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 hover:border-[var(--accent)]">
                    <p className="text-[11px] text-[var(--text-muted)]">{ar.category} · {ar.readTime}</p>
                    <p className="font-bold text-sm mt-1">{ar.title}</p>
                  </button>
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
};
