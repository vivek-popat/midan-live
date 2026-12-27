import React, { useEffect, useRef } from 'react';
import { Bell, BellOff, Eye, Play, RotateCcw, Star, X } from 'lucide-react';
import { getCountryMeta } from '../../data/countries';
import { getLeagueById, getTeamById } from '../../data/leaguesTeams';
import { getSportById } from '../../data/sports';
import { useApp } from '../../context/AppContext';
import type { CrestConfig, Match } from '../../types';
import { navigate } from '../../utils/router';
import { formatInTimeZone, formatViewerCount, getAllFourTimes } from '../../utils/time';

export const TeamCrest: React.FC<{ crest: CrestConfig; size?: number; className?: string }> = ({
  crest,
  size = 40,
  className = '',
}) => {
  const clipPath =
    crest.shape === 'circle'
      ? 'M 50 4 A 46 46 0 1 1 49.99 4 Z'
      : crest.shape === 'hex'
        ? 'M 50 4 L 90 27 L 90 73 L 50 96 L 10 73 L 10 27 Z'
        : crest.shape === 'diamond'
          ? 'M 50 4 L 94 50 L 50 96 L 6 50 Z'
          : 'M 50 5 L 88 18 L 88 52 C 88 74 71 89 50 96 C 29 89 12 74 12 52 L 12 18 Z';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      className={`shrink-0 ${className}`}
      aria-hidden="true"
    >
      <path d={clipPath} fill={crest.bg} stroke={crest.accent} strokeWidth="6" />
      <text
        x="50"
        y="59"
        textAnchor="middle"
        fill={crest.text}
        fontSize="31"
        fontWeight="800"
        fontFamily="Montserrat, sans-serif"
        letterSpacing="1"
      >
        {crest.initials}
      </text>
    </svg>
  );
};

export const LiveBadge: React.FC<{ compact?: boolean }> = ({ compact = false }) => (
  <span
    className={`inline-flex items-center gap-1.5 rounded-full bg-[var(--live)] text-white font-display font-bold uppercase tracking-wider whitespace-nowrap shrink-0 ${
      compact ? 'px-2 py-0.5 text-[10px]' : 'px-2.5 py-0.5 text-[10.5px]'
    }`}
  >
    <span className="h-1.5 w-1.5 rounded-full bg-white animate-live-dot" aria-hidden="true" />
    LIVE
  </span>
);

export const StatusBadge: React.FC<{ status: Match['status']; clock?: string }> = ({ status, clock }) => {
  if (status === 'live') {
    return (
      <div className="inline-flex items-center gap-2">
        <LiveBadge compact />
        {clock && (
          <span className="text-[11px] font-mono-num text-[var(--text-secondary)] whitespace-nowrap">
            {clock}
          </span>
        )}
      </div>
    );
  }
  if (status === 'upcoming') {
    return (
      <span className="inline-flex items-center rounded-full bg-[var(--bg-elevated)] border border-[var(--border-subtle)] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[var(--text-secondary)] whitespace-nowrap shrink-0">
        Upcoming
      </span>
    );
  }
  return (
    <span className="inline-flex items-center rounded-full bg-[var(--bg-elevated)] border border-[var(--border-subtle)] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)] whitespace-nowrap shrink-0">
      Replay · FT
    </span>
  );
};

export const EmptyState: React.FC<{
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}> = ({ title, description, actionLabel, onAction }) => (
  <div className="flex flex-col items-center justify-center rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-6 py-14 text-center">
    <p className="font-display text-base font-bold text-[var(--text-primary)]">{title}</p>
    <p className="mt-1.5 max-w-md text-sm text-[var(--text-muted)]">{description}</p>
    {actionLabel && onAction && (
      <button
        type="button"
        onClick={onAction}
        className="mt-5 inline-flex items-center gap-2 rounded-full bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-[var(--accent-text)] transition-opacity hover:opacity-90 whitespace-nowrap"
      >
        <RotateCcw className="h-3.5 w-3.5" />
        {actionLabel}
      </button>
    )}
  </div>
);

export const SkeletonCard: React.FC = () => (
  <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 animate-pulse">
    <div className="flex justify-between mb-4">
      <div className="h-4 w-24 rounded bg-[var(--bg-elevated)]" />
      <div className="h-4 w-12 rounded bg-[var(--bg-elevated)]" />
    </div>
    <div className="space-y-3">
      <div className="h-8 w-full rounded bg-[var(--bg-elevated)]" />
      <div className="h-8 w-full rounded bg-[var(--bg-elevated)]" />
    </div>
    <div className="mt-4 h-3 w-36 rounded bg-[var(--bg-elevated)]" />
  </div>
);

export const TimeZoneStrip: React.FC<{ iso: string; compact?: boolean }> = ({ iso, compact = false }) => {
  const { prefs } = useApp();
  const times = getAllFourTimes(iso);

  return (
    <div className={`flex flex-wrap items-center gap-1.5 ${compact ? 'text-[10.5px]' : 'text-[11px]'}`}>
      {times.map((tz) => {
        const isMine = tz.id === prefs.myTimeZone;
        return (
          <span
            key={tz.id}
            className={`inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 font-mono-num whitespace-nowrap ${
              isMine
                ? 'bg-[var(--accent-soft)] text-[var(--accent)] font-semibold border border-[var(--accent)]/35'
                : 'bg-[var(--bg-elevated)] text-[var(--text-muted)]'
            }`}
            title={`${tz.region}${isMine ? ' (Your selected time)' : ''}`}
          >
            <span className="font-sans uppercase text-[9.5px] opacity-80">{tz.abbr}</span>
            <span>{tz.time}</span>
          </span>
        );
      })}
    </div>
  );
};

export const MatchCard: React.FC<{ match: Match; showTimeZones?: boolean }> = ({
  match,
  showTimeZones = false,
}) => {
  const { favorites, toggleFavorite, reminders, toggleReminder, scoreFlashIds, prefs, t } = useApp();
  const home = getTeamById(match.homeTeamId);
  const away = getTeamById(match.awayTeamId);
  const sport = getSportById(match.sportId);
  const league = getLeagueById(match.leagueId);
  const country = getCountryMeta(match.country);
  const isFav = favorites.includes(match.id);
  const hasReminder = reminders.includes(match.id);
  const flash = Boolean(scoreFlashIds[match.id] && Date.now() - scoreFlashIds[match.id] < 1200);

  if (!home || !away) return null;

  return (
    <article className="group flex flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 transition-all duration-150 hover:-translate-y-0.5 hover:border-[var(--border-strong)]">
      <div>
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-1.5 min-w-0">
            <StatusBadge status={match.status} clock={match.status === 'live' ? match.clock : undefined} />
          </div>
          <div className="flex items-center gap-1 shrink-0">
            {match.status === 'live' && (
              <span className="inline-flex items-center gap-1 text-[11px] font-mono-num text-[var(--text-muted)]">
                <Eye className="h-3 w-3" />
                {formatViewerCount(match.viewers)}
              </span>
            )}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                toggleFavorite(match.id);
              }}
              aria-label={isFav ? 'Remove from favorites' : 'Save to favorites'}
              className={`rounded-full p-1.5 transition-colors hover:bg-[var(--bg-elevated)] ${
                isFav ? 'text-[var(--accent)]' : 'text-[var(--text-muted)]'
              }`}
            >
              <Star className={`h-3.5 w-3.5 ${isFav ? 'fill-current' : ''}`} />
            </button>
          </div>
        </div>

        <button
          type="button"
          onClick={() => navigate(`/match/${match.id}`)}
          className="w-full text-left focus-visible:rounded-lg"
        >
          <p className="text-[11px] text-[var(--text-muted)] truncate mb-2.5">
            {country.flag} {sport?.shortName} · {league?.shortName || match.matchday}
          </p>

          <div className={`space-y-2.5 rounded-xl p-1 -mx-1 ${flash ? 'animate-score-flash' : ''}`}>
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <TeamCrest crest={home.crest} size={30} />
                <span className="font-semibold text-sm text-[var(--text-primary)] truncate group-hover:text-[var(--accent)] transition-colors">
                  {home.name}
                </span>
              </div>
              <span className="font-mono-num text-sm font-bold text-[var(--text-primary)] whitespace-nowrap">
                {match.status === 'upcoming' ? '–' : match.homeScoreDisplay || match.homeScore}
              </span>
            </div>

            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <TeamCrest crest={away.crest} size={30} />
                <span className="font-semibold text-sm text-[var(--text-primary)] truncate group-hover:text-[var(--accent)] transition-colors">
                  {away.name}
                </span>
              </div>
              <span className="font-mono-num text-sm font-bold text-[var(--text-primary)] whitespace-nowrap">
                {match.status === 'upcoming' ? '–' : match.awayScoreDisplay || match.awayScore}
              </span>
            </div>
          </div>
        </button>
      </div>

      <div className="mt-4 pt-3 border-t border-[var(--border-subtle)] flex items-center justify-between gap-2">
        <div className="min-w-0 flex-1">
          {showTimeZones || match.status === 'upcoming' ? (
            <TimeZoneStrip iso={match.startTimeISO} compact />
          ) : (
            <p className="text-[11px] text-[var(--text-muted)] truncate">
              {match.period} · {formatInTimeZone(match.startTimeISO, prefs.myTimeZone)} {prefs.myTimeZone}
            </p>
          )}
        </div>

        {match.status === 'upcoming' ? (
          <button
            type="button"
            onClick={() => toggleReminder(match.id, `${home.shortName} vs ${away.shortName}`)}
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap shrink-0 transition-colors ${
              hasReminder
                ? 'bg-[var(--accent-soft)] text-[var(--accent)] border border-[var(--accent)]/40'
                : 'bg-[var(--bg-elevated)] text-[var(--text-primary)] hover:bg-[var(--bg-hover)]'
            }`}
          >
            {hasReminder ? <Bell className="h-3 w-3 fill-current" /> : <BellOff className="h-3 w-3" />}
            {hasReminder ? t.reminderSet : t.notifyMe}
          </button>
        ) : (
          <button
            type="button"
            onClick={() => navigate(`/match/${match.id}`)}
            className="inline-flex items-center gap-1 rounded-full bg-[var(--bg-elevated)] px-2.5 py-1 text-[11px] font-semibold text-[var(--text-primary)] hover:bg-[var(--accent)] hover:text-[var(--accent-text)] transition-colors whitespace-nowrap shrink-0"
          >
            <Play className="h-3 w-3 fill-current" />
            {match.status === 'live' ? t.watchNow : 'Replay'}
          </button>
        )}
      </div>
    </article>
  );
};

export const Modal: React.FC<{
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  maxWidth?: string;
}> = ({ open, onClose, title, children, maxWidth = 'max-w-lg' }) => {
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const prev = document.activeElement as HTMLElement | null;
    const timer = window.setTimeout(() => {
      panelRef.current?.focus();
    }, 10);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', onKey);
      prev?.focus?.();
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-sm p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div
        ref={panelRef}
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
        className={`w-full ${maxWidth} max-h-[88vh] overflow-y-auto scrollbar-thin rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-2xl animate-modal focus:outline-none`}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] px-5 py-4">
          <h2 className="font-display text-base font-bold">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-full p-1.5 text-[var(--text-muted)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)] transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  );
};

export const ToastStack: React.FC = () => {
  const { toasts, dismissToast } = useApp();
  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed bottom-20 md:bottom-5 right-4 z-50 flex flex-col gap-2 pointer-events-none"
      aria-live="polite"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`pointer-events-auto flex items-center gap-3 rounded-xl border px-4 py-2.5 text-xs font-medium shadow-lg animate-toast ${
            toast.tone === 'success'
              ? 'border-emerald-500/40 bg-[var(--bg-surface)] text-[var(--text-primary)]'
              : toast.tone === 'warn'
                ? 'border-amber-500/50 bg-[var(--bg-surface)] text-[var(--text-primary)]'
                : 'border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)]'
          }`}
        >
          <span>{toast.text}</span>
          <button
            type="button"
            onClick={() => dismissToast(toast.id)}
            aria-label="Dismiss notification"
            className="text-[var(--text-muted)] hover:text-[var(--text-primary)]"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
};
