import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Search, TrendingUp, X } from 'lucide-react';
import { NEWS_ARTICLES, TRENDING_SEARCHES } from '../../data/editorial';
import { PLAYERS, TEAMS } from '../../data/leaguesTeams';
import { SPORTS } from '../../data/sports';
import { useApp } from '../../context/AppContext';
import { navigate } from '../../utils/router';
import { Modal, TeamCrest } from '../common/SharedUI';

export const SearchPaletteModal: React.FC = () => {
  const { searchPaletteOpen, setSearchPaletteOpen, matches } = useApp();
  const [query, setQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | 'matches' | 'teams' | 'players' | 'news' | 'sports'>('all');

  useEffect(() => {
    if (!searchPaletteOpen) {
      setQuery('');
      setTypeFilter('all');
    }
  }, [searchPaletteOpen]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return { matches: [], teams: [], players: [], news: [], sports: [] };
    return {
      matches: matches.filter((m) => m.title.toLowerCase().includes(q) || m.venue.toLowerCase().includes(q) || m.sportId.includes(q)).slice(0, 6),
      teams: TEAMS.filter((t) => t.name.toLowerCase().includes(q) || t.city.toLowerCase().includes(q) || t.abbr.toLowerCase().includes(q)).slice(0, 6),
      players: PLAYERS.filter((p) => p.name.toLowerCase().includes(q) || p.role.toLowerCase().includes(q)).slice(0, 6),
      news: NEWS_ARTICLES.filter((n) => n.title.toLowerCase().includes(q) || n.tags.some((tg) => tg.toLowerCase().includes(q))).slice(0, 5),
      sports: SPORTS.filter((s) => s.name.toLowerCase().includes(q) || s.originNote.toLowerCase().includes(q)).slice(0, 8),
    };
  }, [query, matches]);

  const totalCount =
    results.matches.length +
    results.teams.length +
    results.players.length +
    results.news.length +
    results.sports.length;

  const go = (path: string) => {
    setSearchPaletteOpen(false);
    navigate(path);
  };

  return (
    <Modal open={searchPaletteOpen} onClose={() => setSearchPaletteOpen(false)} title="Search Midan Live" maxWidth="max-w-2xl">
      <div className="relative">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--text-muted)]" />
        <input
          type="text"
          autoFocus
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search matches, teams, pehlwans, ki-o-rahi, curling, news..."
          className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] pl-10 pr-10 py-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent)]"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery('')}
            aria-label="Clear search"
            className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {!query.trim() ? (
        <div className="mt-5">
          <p className="flex items-center gap-1.5 text-[11px] font-display font-bold uppercase tracking-wider text-[var(--text-muted)] mb-2.5">
            <TrendingUp className="h-3.5 w-3.5 text-[var(--accent)]" />
            Trending Searches
          </p>
          <div className="flex flex-wrap gap-2">
            {TRENDING_SEARCHES.map((term) => (
              <button
                key={term}
                type="button"
                onClick={() => setQuery(term)}
                className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors"
              >
                {term}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => go('/search')}
            className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent)] hover:underline"
          >
            Open full search page <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      ) : (
        <div className="mt-4">
          <div className="flex flex-wrap items-center gap-1.5 mb-4">
            {[
              { id: 'all', label: 'All', count: totalCount },
              { id: 'matches', label: 'Matches', count: results.matches.length },
              { id: 'teams', label: 'Teams', count: results.teams.length },
              { id: 'players', label: 'Players', count: results.players.length },
              { id: 'sports', label: 'Sports', count: results.sports.length },
              { id: 'news', label: 'News', count: results.news.length },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setTypeFilter(tab.id as typeof typeFilter)}
                className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                  typeFilter === tab.id
                    ? 'bg-[var(--accent)] text-[var(--accent-text)]'
                    : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)]'
                }`}
              >
                {tab.label} ({tab.count})
              </button>
            ))}
          </div>

          {totalCount === 0 ? (
            <div className="py-10 text-center">
              <p className="font-semibold text-sm">No results for “{query}”</p>
              <p className="mt-1 text-xs text-[var(--text-muted)]">Try searching for Kushti, Deccan Royals, Curling, Rodeo, or Ki-o-Rahi.</p>
            </div>
          ) : (
            <div className="space-y-4 max-h-96 overflow-y-auto scrollbar-thin pr-1">
              {(typeFilter === 'all' || typeFilter === 'matches') && results.matches.length > 0 && (
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)] mb-1.5">Matches</p>
                  <div className="space-y-1">
                    {results.matches.map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => go(`/match/${m.id}`)}
                        className="w-full flex items-center justify-between rounded-xl px-3 py-2 text-left text-xs hover:bg-[var(--bg-elevated)]"
                      >
                        <span className="font-semibold truncate">{m.title}</span>
                        <span className="text-[10px] uppercase font-bold text-[var(--accent)] shrink-0">{m.status}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {(typeFilter === 'all' || typeFilter === 'teams') && results.teams.length > 0 && (
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)] mb-1.5">Teams</p>
                  <div className="space-y-1">
                    {results.teams.map((tm) => (
                      <button
                        key={tm.id}
                        type="button"
                        onClick={() => go(`/team/${tm.id}`)}
                        className="w-full flex items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs hover:bg-[var(--bg-elevated)]"
                      >
                        <TeamCrest crest={tm.crest} size={24} />
                        <span className="font-semibold">{tm.name}</span>
                        <span className="text-[var(--text-muted)] ml-auto">{tm.city}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {(typeFilter === 'all' || typeFilter === 'players') && results.players.length > 0 && (
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)] mb-1.5">Athletes & Players</p>
                  <div className="space-y-1">
                    {results.players.map((pl) => (
                      <button
                        key={pl.id}
                        type="button"
                        onClick={() => go(`/player/${pl.id}`)}
                        className="w-full flex items-center justify-between rounded-xl px-3 py-2 text-left text-xs hover:bg-[var(--bg-elevated)]"
                      >
                        <span className="font-semibold">{pl.name}</span>
                        <span className="text-[var(--text-muted)]">{pl.role}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {(typeFilter === 'all' || typeFilter === 'sports') && results.sports.length > 0 && (
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)] mb-1.5">Sports Catalog</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                    {results.sports.map((sp) => (
                      <button
                        key={sp.id}
                        type="button"
                        onClick={() => go(`/sport/${sp.id}`)}
                        className="rounded-xl px-3 py-2 text-left text-xs hover:bg-[var(--bg-elevated)] border border-[var(--border-subtle)]"
                      >
                        <p className="font-semibold">{sp.name}</p>
                        <p className="text-[10.5px] text-[var(--text-muted)] truncate">{sp.countries.join(', ')}</p>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {(typeFilter === 'all' || typeFilter === 'news') && results.news.length > 0 && (
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)] mb-1.5">News</p>
                  <div className="space-y-1">
                    {results.news.map((ar) => (
                      <button
                        key={ar.id}
                        type="button"
                        onClick={() => go(`/news/${ar.id}`)}
                        className="w-full rounded-xl px-3 py-2 text-left text-xs hover:bg-[var(--bg-elevated)]"
                      >
                        <p className="font-semibold truncate">{ar.title}</p>
                        <p className="text-[10.5px] text-[var(--text-muted)]">{ar.category} · {ar.readTime}</p>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </Modal>
  );
};

export const AuthModal: React.FC = () => {
  const { authModalOpen, setAuthModalOpen, setUser, showToast, setOnboardingOpen } = useApp();
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const displayName = name.trim() || (email.split('@')[0] || 'Midan Viewer');
    setUser((prev) => ({
      ...prev,
      signedIn: true,
      name: displayName,
      email: email || 'viewer@midanlive.example',
      handle: `@${displayName.toLowerCase().replace(/[^a-z0-9]/g, '') || 'viewer'}`,
    }));
    setAuthModalOpen(false);
    showToast(mode === 'signin' ? `Welcome back, ${displayName}!` : 'Demo account created!', 'success');
    if (mode === 'signup') setOnboardingOpen(true);
  };

  return (
    <Modal
      open={authModalOpen}
      onClose={() => setAuthModalOpen(false)}
      title={mode === 'signin' ? 'Sign in to Midan Live' : 'Create your demo account'}
      maxWidth="max-w-md"
    >
      <p className="text-xs text-[var(--text-muted)] mb-4">
        Demo authentication only — stored locally in your browser. No real credentials or passwords required.
      </p>
      <form onSubmit={handleSubmit} className="space-y-3">
        {mode === 'signup' && (
          <div>
            <label className="text-xs font-semibold block mb-1">Display name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Jaspreet Singh"
              className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3 py-2 text-sm"
            />
          </div>
        )}
        <div>
          <label className="text-xs font-semibold block mb-1">Email</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3 py-2 text-sm"
          />
        </div>
        <button
          type="submit"
          className="w-full rounded-full bg-[var(--accent)] py-2.5 text-sm font-bold text-[var(--accent-text)] hover:opacity-90"
        >
          {mode === 'signin' ? 'Sign in (Demo)' : 'Continue & Pick Sports'}
        </button>
      </form>
      <div className="mt-4 pt-3 border-t border-[var(--border-subtle)] flex items-center justify-between text-xs">
        <span className="text-[var(--text-muted)]">
          {mode === 'signin' ? 'New to Midan Live?' : 'Already have a demo profile?'}
        </span>
        <button
          type="button"
          onClick={() => setMode(mode === 'signin' ? 'signup' : 'signin')}
          className="font-semibold text-[var(--accent)] hover:underline"
        >
          {mode === 'signin' ? 'Create account' : 'Sign in'}
        </button>
      </div>
    </Modal>
  );
};

export const OnboardingModal: React.FC = () => {
  const { onboardingOpen, setOnboardingOpen, prefs, updatePrefs, user, setUser, showToast } = useApp();
  const [selectedSports, setSelectedSports] = useState<string[]>(user.preferredSports);

  const toggleSport = (id: string) => {
    setSelectedSports((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  return (
    <Modal open={onboardingOpen} onClose={() => setOnboardingOpen(false)} title="Personalize Your Ground" maxWidth="max-w-lg">
      <p className="text-xs text-[var(--text-secondary)] mb-4">
        Pick your preferred home edition and sports. You can change these anytime from the top bar.
      </p>
      <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)] mb-2">Primary Country Edition</p>
      <div className="flex flex-wrap gap-2 mb-5">
        {(['ALL', 'IN', 'CA', 'US', 'NZ'] as const).map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => updatePrefs({ country: c })}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold ${
              prefs.country === c
                ? 'bg-[var(--accent)] text-[var(--accent-text)]'
                : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)]'
            }`}
          >
            {c === 'ALL' ? '🌏 All Nations' : c === 'IN' ? '🇮🇳 India' : c === 'CA' ? '🇨🇦 Canada' : c === 'US' ? '🇺🇸 USA' : '🇳🇿 New Zealand'}
          </button>
        ))}
      </div>

      <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)] mb-2">Follow Sports</p>
      <div className="flex flex-wrap gap-2 mb-6">
        {['cricket', 'kabaddi', 'kushti', 'ice-hockey', 'curling', 'lacrosse', 'american-football', 'rodeo', 'rugby-union', 'netball', 'ki-o-rahi', 'vallam-kali'].map((sid) => {
          const sp = SPORTS.find((s) => s.id === sid);
          const active = selectedSports.includes(sid);
          return (
            <button
              key={sid}
              type="button"
              onClick={() => toggleSport(sid)}
              className={`rounded-full px-3 py-1.5 text-xs font-semibold border ${
                active
                  ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)]'
              }`}
            >
              {sp?.shortName || sid}
            </button>
          );
        })}
      </div>

      <button
        type="button"
        onClick={() => {
          setUser((u) => ({ ...u, preferredSports: selectedSports, onboarded: true }));
          setOnboardingOpen(false);
          showToast('Feed personalized!', 'success');
        }}
        className="w-full rounded-full bg-[var(--accent)] py-2.5 text-sm font-bold text-[var(--accent-text)]"
      >
        Save Preferences
      </button>
    </Modal>
  );
};
