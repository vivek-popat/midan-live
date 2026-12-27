import React, { useMemo, useState } from 'react';
import {
  Activity,
  Award,
  Bell,
  Calendar,
  Car,
  ChevronDown,
  CircleDot,
  Compass,
  Flame,
  Globe,
  Home,
  Menu,
  Moon,
  Newspaper,
  Radio,
  Search,
  Settings,
  Shield,
  Sparkles,
  Sun,
  Swords,
  Target,
  TrendingUp,
  Trophy,
  Tv,
  User,
  Users,
  Video,
  Volleyball,
  X,
} from 'lucide-react';
import { COUNTRIES, getCountryMeta, UI_LANGUAGES } from '../../data/countries';
import { LEAGUES } from '../../data/leaguesTeams';
import { RAIL_GROUPS } from '../../data/sports';
import { useApp } from '../../context/AppContext';
import type { SportRailGroup, TimeZoneId } from '../../types';
import { navigate, type ParsedRoute } from '../../utils/router';
import { TIME_ZONES } from '../../utils/time';

const RAIL_ICONS: Record<SportRailGroup, React.FC<{ className?: string }>> = {
  cricket: Target,
  kabaddi: Flame,
  kushti: Swords,
  hockey: Shield,
  rugby: Trophy,
  american_football: Award,
  baseball: CircleDot,
  basketball: Activity,
  soccer: Globe,
  netball: Volleyball,
  curling: Compass,
  rodeo: Sparkles,
  combat: Swords,
  motorsport: Car,
  traditional: LandmarkIcon,
};

function LandmarkIcon({ className }: { className?: string }) {
  return <Sparkles className={className} />;
}

interface AppShellProps {
  route: ParsedRoute;
  children: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({ route, children }) => {
  const {
    prefs,
    updatePrefs,
    setCountryGlobal,
    t,
    matches,
    activeRailSport,
    setActiveRailSport,
    selectedLeagueId,
    setSelectedLeagueId,
    notifications,
    markAllNotificationsRead,
    markNotificationRead,
    setSearchPaletteOpen,
    setAuthModalOpen,
    user,
    setUser,
  } = useApp();

  const [countryOpen, setCountryOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [avatarOpen, setAvatarOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const unreadCount = notifications.filter((n) => !n.read).length;
  const activeCountry = getCountryMeta(prefs.country);

  const showLeagueSidebar = route.name === 'home' || route.name === 'live';

  const leagueGroups = useMemo(() => {
    const filteredMatches =
      prefs.country === 'ALL' ? matches : matches.filter((m) => m.country === prefs.country);

    const matchCounts: Record<string, number> = {};
    filteredMatches.forEach((m) => {
      matchCounts[m.leagueId] = (matchCounts[m.leagueId] || 0) + 1;
    });

    const coreLeagues = LEAGUES.filter((l) => (matchCounts[l.id] || 0) > 0);
    const byCountry = ['IN', 'CA', 'US', 'NZ']
      .filter((c) => prefs.country === 'ALL' || prefs.country === c)
      .map((c) => ({
        country: c,
        meta: getCountryMeta(c as 'IN' | 'CA' | 'US' | 'NZ'),
        leagues: coreLeagues.filter((l) => l.country === c && !l.isTraditional && !l.isCommunity).slice(0, 6),
      }))
      .filter((g) => g.leagues.length > 0);

    const traditional = coreLeagues.filter((l) => l.isTraditional && !l.isCommunity).slice(0, 10);
    const community = coreLeagues.filter((l) => l.isCommunity).slice(0, 6);

    return { byCountry, traditional, community, matchCounts, total: filteredMatches.length };
  }, [matches, prefs.country]);

  const navItems: { label: string; path: string; match: string[] }[] = [
    { label: t.home, path: '/', match: ['home'] },
    { label: t.live, path: '/live', match: ['live', 'multiview'] },
    { label: t.schedule, path: '/schedule', match: ['schedule'] },
    { label: t.news, path: '/news', match: ['news', 'article'] },
    { label: t.stats, path: '/stats', match: ['stats'] },
    { label: t.transfers, path: '/transfers', match: ['transfers'] },
    { label: t.competitions, path: '/competitions', match: ['competitions', 'competition'] },
    { label: t.heritage, path: '/heritage', match: ['heritage'] },
  ];

  const handleRailSelect = (group: SportRailGroup | 'all') => {
    setActiveRailSport(group);
    setSelectedLeagueId('all');
    if (route.name !== 'home' && route.name !== 'live') {
      navigate(group === 'all' ? '/' : `/live?sport=${group}`);
    }
  };

  const handleLeagueSelect = (leagueId: string | 'all') => {
    setSelectedLeagueId(leagueId);
    setActiveRailSport('all');
    if (leagueId === 'all') {
      navigate(route.name === 'live' ? '/live' : '/');
    } else {
      navigate(route.name === 'live' ? `/live?league=${leagueId}` : `/?league=${leagueId}`);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      {/* TOP BAR */}
      <header className="sticky top-0 z-40 h-15 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]/95 backdrop-blur-md">
        <div className="h-full px-3 sm:px-4 flex items-center justify-between gap-3">
          {/* Left: Mobile Menu + Brand Wordmark */}
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden rounded-lg p-2 text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)]"
            >
              <Menu className="h-5 w-5" />
            </button>

            <button
              type="button"
              onClick={() => {
                setActiveRailSport('all');
                setSelectedLeagueId('all');
                navigate('/');
              }}
              className="flex items-center gap-2.5 whitespace-nowrap shrink-0 focus-visible:rounded-lg"
            >
              <svg width="28" height="28" viewBox="0 0 36 36" aria-hidden="true" className="shrink-0">
                <rect width="36" height="36" rx="10" fill="var(--accent)" />
                <path d="M9 25V11l4.8 7.5L18 12l4.2 6.5L27 11v14" stroke="#0C1210" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
              </svg>
              <span className="font-display text-base font-extrabold tracking-tight">
                MIDAN <span className="text-[var(--accent)]">LIVE</span>
              </span>
            </button>
          </div>

          {/* Center: Desktop Nav */}
          <nav className="hidden xl:flex items-center gap-1 overflow-x-auto no-scrollbar" aria-label="Primary navigation">
            {navItems.map((item) => {
              const active = item.match.includes(route.name);
              return (
                <button
                  key={item.path}
                  type="button"
                  onClick={() => navigate(item.path)}
                  className={`px-3 py-1.5 rounded-lg text-sm font-medium whitespace-nowrap shrink-0 transition-colors ${
                    active
                      ? 'bg-[var(--accent-soft)] text-[var(--accent)] font-semibold'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Right controls */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Country Switcher */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setCountryOpen((v) => !v);
                  setNotifOpen(false);
                  setAvatarOpen(false);
                }}
                aria-label="Switch country edition"
                className="flex items-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-2.5 sm:px-3 py-1.5 text-xs font-semibold hover:bg-[var(--bg-hover)] transition-colors whitespace-nowrap shrink-0"
              >
                <span>{activeCountry.flag}</span>
                <span className="hidden sm:inline">{activeCountry.shortName}</span>
                <ChevronDown className="h-3.5 w-3.5 text-[var(--text-muted)]" />
              </button>

              {countryOpen && (
                <>
                  <div className="fixed inset-0 z-30" onClick={() => setCountryOpen(false)} />
                  <div className="absolute right-0 mt-2 w-56 z-40 rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-1.5 shadow-xl">
                    <p className="px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                      Edition & Region
                    </p>
                    {COUNTRIES.map((c) => {
                      const active = c.code === prefs.country;
                      return (
                        <button
                          key={c.code}
                          type="button"
                          onClick={() => {
                            setCountryGlobal(c.code);
                            setCountryOpen(false);
                          }}
                          className={`w-full flex items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-xs transition-colors ${
                            active
                              ? 'bg-[var(--accent-soft)] text-[var(--accent)] font-semibold'
                              : 'text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]'
                          }`}
                        >
                          <span className="flex items-center gap-2">
                            <span className="text-sm">{c.flag}</span>
                            <span>{c.name}</span>
                          </span>
                          {active && <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />}
                        </button>
                      );
                    })}
                    <div className="mt-1 pt-1 border-t border-[var(--border-subtle)] px-2 py-1.5">
                      <label className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)] block mb-1">
                        {t.myTime}
                      </label>
                      <select
                        value={prefs.myTimeZone}
                        onChange={(e) => updatePrefs({ myTimeZone: e.target.value as TimeZoneId })}
                        className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2 py-1 text-xs text-[var(--text-primary)]"
                      >
                        {TIME_ZONES.map((tz) => (
                          <option key={tz.id} value={tz.id}>
                            {tz.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Search ⌘K */}
            <button
              type="button"
              onClick={() => setSearchPaletteOpen(true)}
              aria-label="Search (Command K)"
              className="flex items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 sm:px-3 py-1.5 text-xs text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] transition-colors whitespace-nowrap shrink-0"
            >
              <Search className="h-3.5 w-3.5" />
              <span className="hidden md:inline">{t.search}</span>
              <kbd className="hidden lg:inline rounded bg-[var(--bg-surface)] px-1.5 py-0.5 text-[10px] font-mono-num text-[var(--text-muted)]">
                ⌘K
              </kbd>
            </button>

            {/* Go Live quick action */}
            <button
              type="button"
              onClick={() => navigate('/go-live')}
              className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-[var(--accent)] px-3 py-1.5 text-xs font-bold text-[var(--accent-text)] hover:opacity-90 transition-opacity whitespace-nowrap shrink-0"
            >
              <Video className="h-3.5 w-3.5" />
              {t.goLive}
            </button>

            {/* Notifications */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setNotifOpen((v) => !v);
                  setCountryOpen(false);
                  setAvatarOpen(false);
                }}
                aria-label="Notifications"
                className="relative rounded-full p-2 text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)] transition-colors"
              >
                <Bell className="h-4.5 w-4.5" />
                {unreadCount > 0 && (
                  <span className="absolute top-1 right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[var(--live)] px-1 text-[9.5px] font-bold text-white font-mono-num">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <>
                  <div className="fixed inset-0 z-30" onClick={() => setNotifOpen(false)} />
                  <div className="absolute right-0 mt-2 w-80 max-w-[90vw] z-40 rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] shadow-xl overflow-hidden">
                    <div className="flex items-center justify-between px-4 py-3 border-b border-[var(--border-subtle)]">
                      <span className="font-display text-xs font-bold uppercase tracking-wider">Notifications</span>
                      <button
                        type="button"
                        onClick={markAllNotificationsRead}
                        className="text-[11px] font-semibold text-[var(--accent)] hover:underline"
                      >
                        Mark all read
                      </button>
                    </div>
                    <div className="max-h-80 overflow-y-auto scrollbar-thin divide-y divide-[var(--border-subtle)]">
                      {notifications.map((n) => (
                        <button
                          key={n.id}
                          type="button"
                          onClick={() => {
                            markNotificationRead(n.id);
                            setNotifOpen(false);
                            navigate(n.route);
                          }}
                          className={`w-full text-left px-4 py-3 hover:bg-[var(--bg-elevated)] transition-colors ${
                            n.read ? 'opacity-70' : 'bg-[var(--accent-soft)]/30'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-xs font-semibold text-[var(--text-primary)]">{n.title}</p>
                            <span className="text-[10px] text-[var(--text-muted)] shrink-0">{n.time}</span>
                          </div>
                          <p className="mt-1 text-[11px] text-[var(--text-secondary)]">{n.body}</p>
                        </button>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Theme toggle */}
            <button
              type="button"
              onClick={() => updatePrefs({ theme: prefs.theme === 'dark' ? 'light' : 'dark' })}
              aria-label={prefs.theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
              className="rounded-full p-2 text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)] transition-colors"
            >
              {prefs.theme === 'dark' ? <Sun className="h-4.5 w-4.5" /> : <Moon className="h-4.5 w-4.5" />}
            </button>

            {/* Avatar menu */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setAvatarOpen((v) => !v);
                  setCountryOpen(false);
                  setNotifOpen(false);
                }}
                aria-label="Account menu"
                className="flex h-8.5 w-8.5 items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--bg-elevated)] text-xs font-bold text-[var(--accent)] hover:bg-[var(--bg-hover)] transition-colors shrink-0"
              >
                {user.signedIn ? user.name.slice(0, 2).toUpperCase() : <User className="h-4 w-4" />}
              </button>

              {avatarOpen && (
                <>
                  <div className="fixed inset-0 z-30" onClick={() => setAvatarOpen(false)} />
                  <div className="absolute right-0 mt-2 w-56 z-40 rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-1.5 shadow-xl">
                    <div className="px-3 py-2 border-b border-[var(--border-subtle)] mb-1">
                      <p className="text-xs font-bold text-[var(--text-primary)] truncate">{user.name}</p>
                      <p className="text-[11px] text-[var(--text-muted)] truncate">
                        {user.signedIn ? `${user.plan === 'premium' ? 'Premium' : 'Free'} · ${user.handle}` : 'Demo guest mode'}
                      </p>
                    </div>
                    {[
                      { label: t.profile, path: '/profile', icon: User },
                      { label: t.community, path: '/community', icon: Users },
                      { label: t.goLive, path: '/go-live', icon: Video },
                      { label: t.plans, path: '/plans', icon: Sparkles },
                      { label: t.settings, path: '/settings', icon: Settings },
                    ].map((it) => {
                      const Icon = it.icon;
                      return (
                        <button
                          key={it.path}
                          type="button"
                          onClick={() => {
                            setAvatarOpen(false);
                            navigate(it.path);
                          }}
                          className="w-full flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]"
                        >
                          <Icon className="h-3.5 w-3.5 text-[var(--text-muted)]" />
                          {it.label}
                        </button>
                      );
                    })}
                    <div className="mt-1 pt-1 border-t border-[var(--border-subtle)]">
                      {user.signedIn ? (
                        <button
                          type="button"
                          onClick={() => {
                            setUser((u) => ({ ...u, signedIn: false, name: 'Guest Viewer', handle: '@guest_midan' }));
                            setAvatarOpen(false);
                          }}
                          className="w-full text-left rounded-xl px-3 py-2 text-xs text-red-500 hover:bg-[var(--bg-elevated)] font-medium"
                        >
                          Sign out (Demo)
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            setAvatarOpen(false);
                            setAuthModalOpen(true);
                          }}
                          className="w-full text-left rounded-xl px-3 py-2 text-xs text-[var(--accent)] font-semibold hover:bg-[var(--bg-elevated)]"
                        >
                          Sign in / Create account
                        </button>
                      )}
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* BODY: Sport Rail + Optional League Sidebar + Main Canvas */}
      <div className="flex flex-1 min-w-0">
        {/* Far-left Sport Icon Rail (Desktop) */}
        <aside
          aria-label="Sports rail"
          className="hidden lg:flex flex-col items-center gap-1.5 w-15 shrink-0 border-r border-[var(--border-subtle)] bg-[var(--bg-surface)] py-3 sticky top-15 h-[calc(100vh-3.75rem)] overflow-y-auto no-scrollbar"
        >
          <button
            type="button"
            onClick={() => handleRailSelect('all')}
            title="All Sports"
            aria-label="All Sports"
            className={`flex h-10 w-10 items-center justify-center rounded-full transition-colors shrink-0 ${
              activeRailSport === 'all' && selectedLeagueId === 'all'
                ? 'bg-[var(--accent)] text-[var(--accent-text)]'
                : 'text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)]'
            }`}
          >
            <Tv className="h-4.5 w-4.5" />
          </button>

          <div className="w-6 h-px bg-[var(--border-subtle)] my-1 shrink-0" />

          {RAIL_GROUPS.map((grp) => {
            const Icon = RAIL_ICONS[grp.id];
            const active = activeRailSport === grp.id;
            return (
              <button
                key={grp.id}
                type="button"
                onClick={() => handleRailSelect(grp.id)}
                title={grp.label}
                aria-label={grp.label}
                className={`flex h-9.5 w-9.5 items-center justify-center rounded-full transition-colors shrink-0 ${
                  active
                    ? 'bg-[var(--accent)] text-[var(--accent-text)] shadow-sm'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]'
                }`}
              >
                <Icon className="h-4 w-4" />
              </button>
            );
          })}

          <div className="mt-auto pt-2 shrink-0">
            <button
              type="button"
              onClick={() => navigate('/settings')}
              title={t.settings}
              aria-label={t.settings}
              className={`flex h-9.5 w-9.5 items-center justify-center rounded-full transition-colors ${
                route.name === 'settings'
                  ? 'bg-[var(--accent)] text-[var(--accent-text)]'
                  : 'text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)]'
              }`}
            >
              <Settings className="h-4 w-4" />
            </button>
          </div>
        </aside>

        {/* Second Sidebar: Leagues grouped by country + Traditional + Community */}
        {showLeagueSidebar && (
          <aside
            aria-label="Leagues filter"
            className="hidden xl:flex flex-col w-60 shrink-0 border-r border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-4 sticky top-15 h-[calc(100vh-3.75rem)] overflow-y-auto scrollbar-thin"
          >
            <div className="flex items-center justify-between px-2 mb-2">
              <span className="text-[10.5px] font-display font-bold uppercase tracking-wider text-[var(--text-muted)]">
                Competitions
              </span>
              {(selectedLeagueId !== 'all' || activeRailSport !== 'all') && (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedLeagueId('all');
                    setActiveRailSport('all');
                    navigate(route.name === 'live' ? '/live' : '/');
                  }}
                  className="text-[10.5px] font-semibold text-[var(--accent)] hover:underline"
                >
                  Reset
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => handleLeagueSelect('all')}
              className={`flex items-center justify-between rounded-xl px-2.5 py-2 text-xs font-medium mb-3 transition-colors ${
                selectedLeagueId === 'all' && activeRailSport === 'all'
                  ? 'bg-[var(--accent-soft)] text-[var(--accent)] font-semibold'
                  : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface)]'
              }`}
            >
              <span>All Fixtures</span>
              <span className="font-mono-num text-[11px]">{leagueGroups.total}</span>
            </button>

            {leagueGroups.byCountry.map((grp) => (
              <div key={grp.country} className="mb-4">
                <p className="px-2.5 mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                  {grp.meta.flag} {grp.meta.name}
                </p>
                <div className="space-y-0.5">
                  {grp.leagues.map((lg) => {
                    const active = selectedLeagueId === lg.id;
                    return (
                      <button
                        key={lg.id}
                        type="button"
                        onClick={() => handleLeagueSelect(lg.id)}
                        className={`w-full flex items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-xs transition-colors ${
                          active
                            ? 'bg-[var(--accent-soft)] text-[var(--accent)] font-semibold'
                            : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)]'
                        }`}
                      >
                        <span className="truncate">{lg.shortName}</span>
                        <span className="font-mono-num text-[10.5px] opacity-80 shrink-0">
                          {leagueGroups.matchCounts[lg.id] || 0}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}

            {leagueGroups.traditional.length > 0 && (
              <div className="mb-4 pt-3 border-t border-[var(--border-subtle)]">
                <p className="px-2.5 mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                  Traditional & Heritage
                </p>
                <div className="space-y-0.5">
                  {leagueGroups.traditional.map((lg) => {
                    const active = selectedLeagueId === lg.id;
                    return (
                      <button
                        key={lg.id}
                        type="button"
                        onClick={() => handleLeagueSelect(lg.id)}
                        className={`w-full flex items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-xs transition-colors ${
                          active
                            ? 'bg-[var(--accent-soft)] text-[var(--accent)] font-semibold'
                            : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)]'
                        }`}
                      >
                        <span className="truncate">{lg.shortName}</span>
                        <span className="font-mono-num text-[10.5px] opacity-80 shrink-0">
                          {leagueGroups.matchCounts[lg.id] || 0}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {leagueGroups.community.length > 0 && (
              <div className="mb-4 pt-3 border-t border-[var(--border-subtle)]">
                <div className="flex items-center justify-between px-2.5 mb-1.5">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                    Community Leagues
                  </p>
                  <button
                    type="button"
                    onClick={() => navigate('/community')}
                    className="text-[10px] font-semibold text-[var(--accent)] hover:underline"
                  >
                    Hub
                  </button>
                </div>
                <div className="space-y-0.5">
                  {leagueGroups.community.map((lg) => {
                    const active = selectedLeagueId === lg.id;
                    return (
                      <button
                        key={lg.id}
                        type="button"
                        onClick={() => handleLeagueSelect(lg.id)}
                        className={`w-full flex items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-xs transition-colors ${
                          active
                            ? 'bg-[var(--accent-soft)] text-[var(--accent)] font-semibold'
                            : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)]'
                        }`}
                      >
                        <span className="truncate">{lg.shortName}</span>
                        <span className="font-mono-num text-[10.5px] opacity-80 shrink-0">
                          {leagueGroups.matchCounts[lg.id] || 0}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </aside>
        )}

        {/* Main Content */}
        <main className="flex-1 min-w-0 pb-20 lg:pb-8">
          {/* Mobile/Tablet horizontal sport rail */}
          {(route.name === 'home' || route.name === 'live') && (
            <div className="lg:hidden flex items-center gap-1.5 overflow-x-auto no-scrollbar border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2">
              <button
                type="button"
                onClick={() => handleRailSelect('all')}
                className={`rounded-full px-3 py-1 text-xs font-semibold whitespace-nowrap shrink-0 ${
                  activeRailSport === 'all' && selectedLeagueId === 'all'
                    ? 'bg-[var(--accent)] text-[var(--accent-text)]'
                    : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)]'
                }`}
              >
                All Sports
              </button>
              {RAIL_GROUPS.map((grp) => (
                <button
                  key={grp.id}
                  type="button"
                  onClick={() => handleRailSelect(grp.id)}
                  className={`rounded-full px-3 py-1 text-xs font-semibold whitespace-nowrap shrink-0 ${
                    activeRailSport === grp.id
                      ? 'bg-[var(--accent)] text-[var(--accent-text)]'
                      : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)]'
                  }`}
                >
                  {grp.label}
                </button>
              ))}
            </div>
          )}

          <div className="px-3 sm:px-5 lg:px-6 py-4 sm:py-5 max-w-[1600px] mx-auto">
            {children}
          </div>

          {/* Footer (compact, clean, rights note + language selector) */}
          <footer className="mt-10 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 sm:px-6 py-7">
            <div className="max-w-[1600px] mx-auto grid grid-cols-1 md:grid-cols-4 gap-6 text-xs">
              <div className="md:col-span-2">
                <p className="font-display text-sm font-extrabold tracking-tight">
                  MIDAN <span className="text-[var(--accent)]">LIVE</span>
                </p>
                <p className="mt-1.5 text-[var(--text-secondary)] max-w-md">
                  Every ground. Every game. Live. Covering India, Canada, USA, and New Zealand — celebrating flagship leagues alongside local and traditional heritage sports.
                </p>
                <p className="mt-2.5 text-[11px] text-[var(--text-muted)] font-medium">
                  {t.rightsNote}
                </p>
              </div>
              <div className="space-y-1.5">
                <p className="font-display font-bold uppercase tracking-wider text-[10px] text-[var(--text-muted)] mb-2">
                  Explore
                </p>
                {[
                  { label: t.live, path: '/live' },
                  { label: t.schedule, path: '/schedule' },
                  { label: t.heritage, path: '/heritage' },
                  { label: t.community, path: '/community' },
                  { label: t.goLive, path: '/go-live' },
                ].map((l) => (
                  <button
                    key={l.path}
                    type="button"
                    onClick={() => navigate(l.path)}
                    className="block text-[var(--text-secondary)] hover:text-[var(--accent)]"
                  >
                    {l.label}
                  </button>
                ))}
              </div>
              <div className="space-y-2.5">
                <p className="font-display font-bold uppercase tracking-wider text-[10px] text-[var(--text-muted)]">
                  Language & Time
                </p>
                <select
                  aria-label="UI language"
                  value={prefs.uiLanguage}
                  onChange={(e) => updatePrefs({ uiLanguage: e.target.value as typeof prefs.uiLanguage })}
                  className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1.5 text-xs text-[var(--text-primary)]"
                >
                  {UI_LANGUAGES.map((l) => (
                    <option key={l.code} value={l.code}>
                      {l.native} ({l.label})
                    </option>
                  ))}
                </select>
                <select
                  aria-label="Default time zone"
                  value={prefs.myTimeZone}
                  onChange={(e) => updatePrefs({ myTimeZone: e.target.value as TimeZoneId })}
                  className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1.5 text-xs text-[var(--text-primary)]"
                >
                  {TIME_ZONES.map((tz) => (
                    <option key={tz.id} value={tz.id}>
                      {tz.label}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => navigate('/plans')}
                  className="text-[var(--accent)] font-semibold hover:underline block"
                >
                  View Plans (CAD / USD / INR / NZD)
                </button>
              </div>
            </div>
          </footer>
        </main>
      </div>

      {/* Mobile Bottom Tab Bar */}
      <nav
        aria-label="Mobile navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 h-15 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)]/98 backdrop-blur-md grid grid-cols-5"
      >
        {[
          { label: t.home, path: '/', icon: Home, active: route.name === 'home' },
          { label: t.live, path: '/live', icon: Radio, active: route.name === 'live' || route.name === 'match' },
          { label: t.schedule, path: '/schedule', icon: Calendar, active: route.name === 'schedule' },
          { label: t.search, path: '/search', icon: Search, active: route.name === 'search' },
          { label: t.profile, path: '/profile', icon: User, active: route.name === 'profile' || route.name === 'settings' },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.path}
              type="button"
              onClick={() => navigate(item.path)}
              className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium transition-colors ${
                item.active ? 'text-[var(--accent)]' : 'text-[var(--text-muted)]'
              }`}
            >
              <Icon className="h-4.5 w-4.5" />
              <span className="truncate max-w-full px-1">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Mobile Slide-out Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="fixed inset-0 bg-black/60" onClick={() => setMobileMenuOpen(false)} />
          <div className="relative z-10 w-72 max-w-[85vw] bg-[var(--bg-surface)] h-full overflow-y-auto p-4 flex flex-col border-r border-[var(--border-strong)]">
            <div className="flex items-center justify-between mb-4">
              <span className="font-display text-base font-extrabold">
                MIDAN <span className="text-[var(--accent)]">LIVE</span>
              </span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close navigation menu"
                className="rounded-full p-1.5 hover:bg-[var(--bg-elevated)]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="space-y-1">
              {[
                ...navItems,
                { label: t.community, path: '/community', match: ['community'] },
                { label: t.goLive, path: '/go-live', match: ['go-live'] },
                { label: t.plans, path: '/plans', match: ['plans'] },
                { label: t.settings, path: '/settings', match: ['settings'] },
              ].map((it) => (
                <button
                  key={it.path}
                  type="button"
                  onClick={() => {
                    navigate(it.path);
                    setMobileMenuOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium ${
                    it.match.includes(route.name)
                      ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                      : 'text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]'
                  }`}
                >
                  {it.path === '/news' && <Newspaper className="h-4 w-4" />}
                  {it.path === '/transfers' && <TrendingUp className="h-4 w-4" />}
                  {it.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
