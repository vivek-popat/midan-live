import React, { useMemo, useState } from 'react';
import { Bell, BellOff, Calendar as CalendarIcon, CalendarPlus, Clock } from 'lucide-react';
import { COUNTRIES, getCountryMeta } from '../data/countries';
import { LEAGUES, getTeamById } from '../data/leaguesTeams';
import { getSportById, SPORTS } from '../data/sports';
import { useApp } from '../context/AppContext';
import type { CountryCode, TimeZoneId } from '../types';
import { navigate } from '../utils/router';
import { downloadMatchICS, formatDayHeading, getDayKey, TIME_ZONES } from '../utils/time';
import { EmptyState, StatusBadge, TeamCrest, TimeZoneStrip } from '../components/common/SharedUI';

export const SchedulePage: React.FC = () => {
  const { prefs, updatePrefs, setCountryGlobal, matches, reminders, toggleReminder, showToast, t } = useApp();
  const [selectedSport, setSelectedSport] = useState('all');
  const [selectedLeague, setSelectedLeague] = useState('all');
  const [selectedDay, setSelectedDay] = useState('all');

  const filtered = useMemo(() => {
    return matches
      .filter((m) => {
        if (prefs.country !== 'ALL' && m.country !== prefs.country) return false;
        if (selectedSport !== 'all' && m.sportId !== selectedSport) return false;
        if (selectedLeague !== 'all' && m.leagueId !== selectedLeague) return false;
        if (selectedDay !== 'all' && getDayKey(m.startTimeISO, prefs.myTimeZone) !== selectedDay) return false;
        return true;
      })
      .sort((a, b) => new Date(a.startTimeISO).getTime() - new Date(b.startTimeISO).getTime());
  }, [matches, prefs.country, prefs.myTimeZone, selectedSport, selectedLeague, selectedDay]);

  const availableDays = useMemo(() => {
    const map = new Map<string, string>();
    matches.forEach((m) => {
      const k = getDayKey(m.startTimeISO, prefs.myTimeZone);
      if (!map.has(k)) map.set(k, formatDayHeading(m.startTimeISO, prefs.myTimeZone));
    });
    return Array.from(map.entries()).sort(([a], [b]) => a.localeCompare(b));
  }, [matches, prefs.myTimeZone]);

  const groupedByDay = useMemo(() => {
    const groups = new Map<string, { heading: string; items: typeof filtered }>();
    filtered.forEach((m) => {
      const k = getDayKey(m.startTimeISO, prefs.myTimeZone);
      const existing = groups.get(k) || { heading: formatDayHeading(m.startTimeISO, prefs.myTimeZone), items: [] };
      existing.items.push(m);
      groups.set(k, existing);
    });
    return Array.from(groups.entries());
  }, [filtered, prefs.myTimeZone]);

  return (
    <div className="space-y-6">
      {/* Header + Persistent My Time Picker */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight flex items-center gap-2.5">
            <CalendarIcon className="h-6 w-6 text-[var(--accent)]" />
            Four-Time-Zone {t.schedule}
          </h1>
          <p className="text-xs sm:text-sm text-[var(--text-muted)] mt-1">
            Built for diaspora fans — every fixture displays live DST-accurate IST, ET, PT, and NZT times.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-1.5">
          <Clock className="h-3.5 w-3.5 text-[var(--accent)] ml-2" />
          <span className="text-[11px] font-semibold text-[var(--text-muted)] whitespace-nowrap">{t.myTime}:</span>
          {TIME_ZONES.map((tz) => (
            <button
              key={tz.id}
              type="button"
              onClick={() => updatePrefs({ myTimeZone: tz.id as TimeZoneId })}
              className={`rounded-xl px-2.5 py-1 text-xs font-mono-num font-bold transition-colors ${
                prefs.myTimeZone === tz.id
                  ? 'bg-[var(--accent)] text-[var(--accent-text)]'
                  : 'text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)]'
              }`}
            >
              {tz.shortLabel}
            </button>
          ))}
        </div>
      </div>

      {/* Filters */}
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 flex flex-wrap items-center gap-2.5">
        <select
          aria-label="Filter schedule by country"
          value={prefs.country}
          onChange={(e) => setCountryGlobal(e.target.value as CountryCode)}
          className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs"
        >
          {COUNTRIES.map((c) => (
            <option key={c.code} value={c.code}>{c.flag} {c.name}</option>
          ))}
        </select>

        <select
          aria-label="Filter schedule by sport"
          value={selectedSport}
          onChange={(e) => setSelectedSport(e.target.value)}
          className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs"
        >
          <option value="all">All Sports</option>
          {SPORTS.map((s) => (
            <option key={s.id} value={s.id}>{s.name}</option>
          ))}
        </select>

        <select
          aria-label="Filter schedule by league"
          value={selectedLeague}
          onChange={(e) => setSelectedLeague(e.target.value)}
          className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs"
        >
          <option value="all">All Leagues</option>
          {LEAGUES.map((l) => (
            <option key={l.id} value={l.id}>{l.shortName} ({l.country})</option>
          ))}
        </select>

        <button
          type="button"
          onClick={() => {
            setCountryGlobal('ALL');
            setSelectedSport('all');
            setSelectedLeague('all');
            setSelectedDay('all');
          }}
          className="ml-auto text-xs font-semibold text-[var(--accent)] hover:underline"
        >
          Reset
        </button>
      </div>

      {/* Date strip */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        <button
          type="button"
          onClick={() => setSelectedDay('all')}
          className={`rounded-full px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 ${
            selectedDay === 'all'
              ? 'bg-[var(--accent)] text-[var(--accent-text)]'
              : 'border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
          }`}
        >
          All Dates ({matches.length})
        </button>
        {availableDays.map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setSelectedDay(key)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 ${
              selectedDay === key
                ? 'bg-[var(--accent)] text-[var(--accent-text)]'
                : 'border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Grouped Schedule */}
      {groupedByDay.length === 0 ? (
        <EmptyState
          title="No scheduled matches on this date"
          description="Try choosing All Dates or clearing your sport and country filters."
          actionLabel="Show all fixtures"
          onAction={() => {
            setCountryGlobal('ALL');
            setSelectedSport('all');
            setSelectedLeague('all');
            setSelectedDay('all');
          }}
        />
      ) : (
        <div className="space-y-6">
          {groupedByDay.map(([key, grp]) => (
            <section key={key} className="space-y-2.5">
              <h2 className="font-display text-sm font-bold uppercase tracking-wider text-[var(--text-muted)]">
                {grp.heading}
              </h2>
              <div className="divide-y divide-[var(--border-subtle)] rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden">
                {grp.items.map((m) => {
                  const home = getTeamById(m.homeTeamId);
                  const away = getTeamById(m.awayTeamId);
                  const sp = getSportById(m.sportId);
                  const hasRem = reminders.includes(m.id);
                  return (
                    <div
                      key={m.id}
                      className="p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:bg-[var(--bg-elevated)]/35 transition-colors"
                    >
                      <div className="flex items-start sm:items-center gap-3.5 min-w-0 flex-1">
                        <div className="shrink-0">
                          <StatusBadge status={m.status} clock={m.status === 'live' ? m.clock : undefined} />
                        </div>
                        <button
                          type="button"
                          onClick={() => navigate(`/match/${m.id}`)}
                          className="text-left min-w-0 group"
                        >
                          <div className="flex items-center gap-2">
                            {home && <TeamCrest crest={home.crest} size={24} />}
                            <span className="font-semibold text-sm text-[var(--text-primary)] group-hover:text-[var(--accent)] truncate">
                              {home?.name} vs {away?.name}
                            </span>
                            {away && <TeamCrest crest={away.crest} size={24} />}
                          </div>
                          <p className="text-[11px] text-[var(--text-muted)] mt-1 truncate">
                            {getCountryMeta(m.country).flag} {sp?.name} · {m.venue}
                          </p>
                        </button>
                      </div>

                      <div className="flex flex-wrap items-center gap-2.5">
                        <TimeZoneStrip iso={m.startTimeISO} />
                        <div className="flex items-center gap-1.5 ml-auto">
                          <button
                            type="button"
                            onClick={() => toggleReminder(m.id, `${home?.shortName} vs ${away?.shortName}`)}
                            className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-[11px] font-semibold whitespace-nowrap ${
                              hasRem
                                ? 'bg-[var(--accent-soft)] text-[var(--accent)] border border-[var(--accent)]/40'
                                : 'bg-[var(--bg-elevated)] text-[var(--text-primary)]'
                            }`}
                          >
                            {hasRem ? <Bell className="h-3 w-3 fill-current" /> : <BellOff className="h-3 w-3" />}
                            {hasRem ? t.reminderSet : t.notifyMe}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              downloadMatchICS(m, home?.name || 'Home', away?.name || 'Away');
                              showToast('Calendar file (.ics) downloaded', 'success');
                            }}
                            aria-label="Add to calendar (.ics)"
                            className="inline-flex items-center gap-1 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1.5 text-[11px] font-semibold"
                          >
                            <CalendarPlus className="h-3.5 w-3.5" />
                            .ics
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
};
