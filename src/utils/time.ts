import type { Match, TimeZoneId } from '../types';

export const TIME_ZONES: {
  id: TimeZoneId;
  label: string;
  shortLabel: string;
  iana: string;
  region: string;
}[] = [
  { id: 'IST', label: 'India Standard (IST)', shortLabel: 'IST', iana: 'Asia/Kolkata', region: 'India' },
  { id: 'ET', label: 'Eastern Time (ET)', shortLabel: 'ET', iana: 'America/New_York', region: 'US / Canada East' },
  { id: 'PT', label: 'Pacific Time (PT)', shortLabel: 'PT', iana: 'America/Los_Angeles', region: 'US / Canada West' },
  { id: 'NZST', label: 'New Zealand (NZT)', shortLabel: 'NZT', iana: 'Pacific/Auckland', region: 'New Zealand' },
];

export function formatInTimeZone(isoString: string, tzId: TimeZoneId, includeDate = false): string {
  const tz = TIME_ZONES.find((t) => t.id === tzId) ?? TIME_ZONES[0];
  const date = new Date(isoString);
  const options: Intl.DateTimeFormatOptions = includeDate
    ? {
        timeZone: tz.iana,
        weekday: 'short',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
      }
    : {
        timeZone: tz.iana,
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
      };
  try {
    return new Intl.DateTimeFormat('en-US', options).format(date);
  } catch {
    return date.toLocaleTimeString();
  }
}

export function getTzAbbr(isoString: string, tzId: TimeZoneId): string {
  const tz = TIME_ZONES.find((t) => t.id === tzId) ?? TIME_ZONES[0];
  try {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: tz.iana,
      timeZoneName: 'short',
    }).formatToParts(new Date(isoString));
    const name = parts.find((p) => p.type === 'timeZoneName')?.value;
    if (name && name.length <= 5 && !name.startsWith('GMT')) return name;
  } catch {
    // fallback below
  }
  return tz.shortLabel;
}

export function getAllFourTimes(isoString: string) {
  return TIME_ZONES.map((tz) => ({
    id: tz.id,
    label: tz.shortLabel,
    abbr: getTzAbbr(isoString, tz.id),
    time: formatInTimeZone(isoString, tz.id, false),
    full: formatInTimeZone(isoString, tz.id, true),
    region: tz.region,
  }));
}

export function getDayKey(isoString: string, tzId: TimeZoneId): string {
  const tz = TIME_ZONES.find((t) => t.id === tzId) ?? TIME_ZONES[0];
  try {
    return new Intl.DateTimeFormat('en-CA', {
      timeZone: tz.iana,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(new Date(isoString));
  } catch {
    return isoString.slice(0, 10);
  }
}

export function formatDayHeading(isoString: string, tzId: TimeZoneId): string {
  const tz = TIME_ZONES.find((t) => t.id === tzId) ?? TIME_ZONES[0];
  try {
    return new Intl.DateTimeFormat('en-US', {
      timeZone: tz.iana,
      weekday: 'long',
      month: 'long',
      day: 'numeric',
    }).format(new Date(isoString));
  } catch {
    return isoString.slice(0, 10);
  }
}

export function formatViewerCount(count: number): string {
  if (count >= 1_000_000) return `${(count / 1_000_000).toFixed(2)}M`;
  if (count >= 1_000) return `${(count / 1_000).toFixed(1)}K`;
  return String(count);
}

export function formatDuration(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  const hrs = Math.floor(s / 3600);
  const mins = Math.floor((s % 3600) / 60);
  const secs = s % 60;
  if (hrs > 0) {
    return `${hrs}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function downloadMatchICS(match: Match, homeName: string, awayName: string): void {
  const start = new Date(match.startTimeISO);
  const end = new Date(start.getTime() + 2 * 60 * 60 * 1000);
  const fmt = (d: Date) =>
    d
      .toISOString()
      .replace(/[-:]/g, '')
      .replace(/\.\d{3}/, '');

  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Midan Live//Four-Nation Sports//EN',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    `UID:midan-${match.id}@midanlive.example`,
    `DTSTAMP:${fmt(new Date())}`,
    `DTSTART:${fmt(start)}`,
    `DTEND:${fmt(end)}`,
    `SUMMARY:${homeName} vs ${awayName} — Midan Live`,
    `DESCRIPTION:${match.title} (${match.matchday}). Watch on Midan Live.`,
    `LOCATION:${match.venue}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `midan-${match.id}.ics`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
