import React, { useState } from 'react';
import { ArrowLeft, Maximize2, Volume2, VolumeX } from 'lucide-react';
import { getTeamById } from '../data/leaguesTeams';
import { getSportById } from '../data/sports';
import { useApp } from '../context/AppContext';
import { navigate } from '../utils/router';
import { LiveBadge } from '../components/common/SharedUI';
import { SportVisualizer } from '../components/visualizers/SportVisualizer';

export const MultiViewPage: React.FC = () => {
  const { matches, multiViewIds, toggleMultiViewMatch } = useApp();
  const [audioFocusId, setAudioFocusId] = useState<string>(multiViewIds[0] || '');

  const liveMatches = matches.filter((m) => m.status === 'live');
  const activeFeeds = multiViewIds
    .map((id) => matches.find((m) => m.id === id))
    .filter(Boolean) as typeof matches;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <button
            type="button"
            onClick={() => navigate('/live')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-muted)] hover:text-[var(--accent)] mb-1"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Live
          </button>
          <h1 className="font-display text-2xl font-extrabold tracking-tight">
            Multi-View Broadcast Grid (2×2)
          </h1>
          <p className="text-xs text-[var(--text-muted)]">
            Pick up to 4 live matches simultaneously. Click any tile to switch primary audio focus.
          </p>
        </div>
        <span className="text-xs font-mono-num text-[var(--accent)] font-semibold">
          {activeFeeds.length} / 4 feeds active
        </span>
      </div>

      {/* Picker */}
      <div className="flex flex-wrap gap-2">
        {liveMatches.map((m) => {
          const selected = multiViewIds.includes(m.id);
          const home = getTeamById(m.homeTeamId);
          const away = getTeamById(m.awayTeamId);
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => toggleMultiViewMatch(m.id)}
              className={`rounded-full px-3 py-1.5 text-xs font-semibold border transition-colors ${
                selected
                  ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
              }`}
            >
              {getSportById(m.sportId)?.shortName}: {home?.abbr} vs {away?.abbr}
            </button>
          );
        })}
      </div>

      {/* 2x2 Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        {activeFeeds.map((m) => {
          const focused = audioFocusId === m.id || (!audioFocusId && m.id === activeFeeds[0]?.id);
          const home = getTeamById(m.homeTeamId);
          const away = getTeamById(m.awayTeamId);
          return (
            <div
              key={m.id}
              onClick={() => setAudioFocusId(m.id)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') setAudioFocusId(m.id); }}
              className={`relative aspect-video overflow-hidden rounded-2xl border-2 cursor-pointer transition-colors ${
                focused ? 'border-[var(--accent)]' : 'border-[var(--border-subtle)]'
              }`}
            >
              <SportVisualizer match={m} playing />
              <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <LiveBadge compact />
                  <span className="rounded-full bg-black/75 px-2.5 py-0.5 text-[11px] font-bold text-white">
                    {home?.abbr} {m.homeScore}–{m.awayScore} {away?.abbr}
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${focused ? 'bg-[#F5A623] text-[#0C1210]' : 'bg-black/70 text-white/80'}`}>
                    {focused ? <Volume2 className="h-3 w-3" /> : <VolumeX className="h-3 w-3" />}
                    {focused ? 'Audio' : 'Muted'}
                  </span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      navigate(`/match/${m.id}`);
                    }}
                    aria-label="Open full player"
                    className="rounded-full bg-black/70 p-1.5 text-white hover:bg-[#F5A623] hover:text-[#0C1210]"
                  >
                    <Maximize2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
              <div className="absolute bottom-3 left-3 text-white">
                <p className="text-xs font-semibold drop-shadow">{m.title}</p>
                <p className="text-[10.5px] text-white/75 font-mono-num">{m.clock} · {m.period}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
