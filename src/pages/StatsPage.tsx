import React, { useMemo, useState } from 'react';
import { BarChart3, TrendingUp } from 'lucide-react';
import { getCountryMeta } from '../data/countries';
import { getTeamsByLeague, LEAGUES, PLAYERS } from '../data/leaguesTeams';
import { useApp } from '../context/AppContext';
import { navigate } from '../utils/router';
import { Modal, TeamCrest } from '../components/common/SharedUI';

export const StatsPage: React.FC = () => {
  const { prefs, matches, t } = useApp();
  const [selectedLeagueId, setSelectedLeagueId] = useState('lg-subcontinent-t20');
  const [seeAllOpen, setSeeAllOpen] = useState(false);
  const [playerA, setPlayerA] = useState(PLAYERS[0].id);
  const [playerB, setPlayerB] = useState(PLAYERS[3].id);

  const leagueOptions = useMemo(
    () => LEAGUES.filter((l) => getTeamsByLeague(l.id).length >= 2 && (prefs.country === 'ALL' || l.country === prefs.country)),
    [prefs.country]
  );

  const activeLeague = leagueOptions.find((l) => l.id === selectedLeagueId) || leagueOptions[0] || LEAGUES[0];
  const standings = useMemo(
    () => [...getTeamsByLeague(activeLeague.id)].sort((a, b) => b.stats.points - a.stats.points),
    [activeLeague.id]
  );

  const pA = PLAYERS.find((p) => p.id === playerA) || PLAYERS[0];
  const pB = PLAYERS.find((p) => p.id === playerB) || PLAYERS[1];

  const liveCount = matches.filter((m) => m.status === 'live').length;
  const totalViewers = matches.filter((m) => m.status === 'live').reduce((s, m) => s + m.viewers, 0);

  return (
    <div className="space-y-7">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight flex items-center gap-2.5">
          <BarChart3 className="h-6 w-6 text-[var(--accent)]" />
          {t.stats} & Standings
        </h1>
        <p className="text-xs sm:text-sm text-[var(--text-muted)] mt-1">
          League tables, season momentum, top athletes, and head-to-head player comparisons.
        </p>
      </div>

      {/* Season Overview KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        {[
          { label: 'Active Leagues', value: String(LEAGUES.length), delta: 'Across 4 nations' },
          { label: 'Live Right Now', value: String(liveCount), delta: 'Ticking live feeds' },
          { label: 'Concurrent Viewers', value: `${Math.round(totalViewers / 1000)}K`, delta: '+14.2% vs last wk' },
          { label: 'Tracked Athletes', value: String(PLAYERS.length), delta: 'Verified demo stats' },
        ].map((kpi) => (
          <div key={kpi.label} className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">{kpi.label}</p>
            <p className="mt-1 font-mono-num text-2xl font-extrabold text-[var(--text-primary)]">{kpi.value}</p>
            <p className="mt-1 text-[11px] text-[var(--accent)] inline-flex items-center gap-1">
              <TrendingUp className="h-3 w-3" /> {kpi.delta}
            </p>
          </div>
        ))}
      </div>

      {/* Standings Table */}
      <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-base font-bold">{activeLeague.name}</h2>
            <p className="text-xs text-[var(--text-muted)]">
              {getCountryMeta(activeLeague.country).flag} {activeLeague.format} · {activeLeague.season}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <select
              aria-label="Select league standings"
              value={activeLeague.id}
              onChange={(e) => setSelectedLeagueId(e.target.value)}
              className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1.5 text-xs"
            >
              {leagueOptions.map((lg) => (
                <option key={lg.id} value={lg.id}>{lg.name} ({lg.country})</option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => setSeeAllOpen(true)}
              className="rounded-full bg-[var(--bg-elevated)] px-3 py-1.5 text-xs font-semibold hover:text-[var(--accent)]"
            >
              See All
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs min-w-[600px]">
            <thead className="border-b border-[var(--border-subtle)] text-[10.5px] uppercase tracking-wider text-[var(--text-muted)]">
              <tr>
                <th className="py-2 px-2">Pos</th>
                <th className="py-2 px-2">Team</th>
                <th className="py-2 px-2 text-right">P</th>
                <th className="py-2 px-2 text-right">W</th>
                <th className="py-2 px-2 text-right">D</th>
                <th className="py-2 px-2 text-right">L</th>
                <th className="py-2 px-2 text-right">For/Ag</th>
                <th className="py-2 px-2 text-right">Pts</th>
                <th className="py-2 px-2 text-right">Form</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {standings.map((tm, idx) => (
                <tr key={tm.id} className="hover:bg-[var(--bg-elevated)]/40">
                  <td className="py-2.5 px-2 font-mono-num font-bold">
                    <span className={idx < 2 ? 'text-emerald-400' : 'text-[var(--text-muted)]'}>{idx + 1}</span>
                  </td>
                  <td className="py-2.5 px-2">
                    <button
                      type="button"
                      onClick={() => navigate(`/team/${tm.id}`)}
                      className="flex items-center gap-2 font-semibold hover:text-[var(--accent)]"
                    >
                      <TeamCrest crest={tm.crest} size={24} />
                      <span>{tm.name}</span>
                    </button>
                  </td>
                  <td className="py-2.5 px-2 text-right font-mono-num">{tm.stats.played}</td>
                  <td className="py-2.5 px-2 text-right font-mono-num">{tm.stats.won}</td>
                  <td className="py-2.5 px-2 text-right font-mono-num">{tm.stats.drawn}</td>
                  <td className="py-2.5 px-2 text-right font-mono-num">{tm.stats.lost}</td>
                  <td className="py-2.5 px-2 text-right font-mono-num text-[var(--text-muted)]">
                    {tm.stats.pointsFor}/{tm.stats.pointsAgainst}
                  </td>
                  <td className="py-2.5 px-2 text-right font-mono-num font-bold text-[var(--accent)]">{tm.stats.points}</td>
                  <td className="py-2.5 px-2 text-right">
                    <div className="inline-flex items-center gap-1">
                      {tm.stats.form.map((res, i) => (
                        <span
                          key={i}
                          className={`inline-flex h-4.5 w-4.5 items-center justify-center rounded text-[9.5px] font-bold ${
                            res === 'W'
                              ? 'bg-emerald-500/20 text-emerald-400'
                              : res === 'D'
                                ? 'bg-slate-500/20 text-slate-300'
                                : 'bg-red-500/20 text-red-400'
                          }`}
                        >
                          {res}
                        </span>
                      ))}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-[11px] text-[var(--text-muted)]">
          Top 2 (green index) qualify for {activeLeague.trophyName} knockout stage.
        </p>
      </section>

      {/* Player Comparison */}
      <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 sm:p-5 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-base font-bold">Athlete Comparison Tool</h2>
            <p className="text-xs text-[var(--text-muted)]">Compare form, stamina, and clutch metrics across any two sports or nations.</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Select first athlete"
              value={playerA}
              onChange={(e) => setPlayerA(e.target.value)}
              className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1.5 text-xs"
            >
              {PLAYERS.map((p) => (
                <option key={p.id} value={p.id}>{p.name} ({p.country})</option>
              ))}
            </select>
            <span className="text-xs text-[var(--text-muted)]">vs</span>
            <select
              aria-label="Select second athlete"
              value={playerB}
              onChange={(e) => setPlayerB(e.target.value)}
              className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1.5 text-xs"
            >
              {PLAYERS.map((p) => (
                <option key={p.id} value={p.id}>{p.name} ({p.country})</option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <button
            type="button"
            onClick={() => navigate(`/player/${pA.id}`)}
            className="rounded-xl border border-[var(--accent)]/40 bg-[var(--accent-soft)]/30 p-3.5 text-left hover:border-[var(--accent)]"
          >
            <p className="font-bold text-sm">{pA.name}</p>
            <p className="text-xs text-[var(--text-muted)]">{pA.role} · Rating {pA.rating}/10</p>
            <p className="mt-2 font-mono-num text-xs text-[var(--accent)]">{pA.primaryStatLabel}: {pA.primaryStatValue}</p>
          </button>
          <button
            type="button"
            onClick={() => navigate(`/player/${pB.id}`)}
            className="rounded-xl border border-sky-500/40 bg-sky-500/10 p-3.5 text-left hover:border-sky-400"
          >
            <p className="font-bold text-sm">{pB.name}</p>
            <p className="text-xs text-[var(--text-muted)]">{pB.role} · Rating {pB.rating}/10</p>
            <p className="mt-2 font-mono-num text-xs text-sky-400">{pB.primaryStatLabel}: {pB.primaryStatValue}</p>
          </button>
        </div>

        <div className="space-y-3">
          {(['attack', 'defense', 'stamina', 'consistency', 'clutch'] as const).map((metric) => (
            <div key={metric}>
              <div className="flex justify-between text-xs mb-1">
                <span className="font-mono-num font-bold text-[var(--accent)]">{pA.compareMetrics[metric]}</span>
                <span className="capitalize text-[var(--text-muted)] font-semibold">{metric}</span>
                <span className="font-mono-num font-bold text-sky-400">{pB.compareMetrics[metric]}</span>
              </div>
              <div className="grid grid-cols-2 gap-1.5 h-2.5">
                <div className="flex justify-end bg-[var(--bg-elevated)] rounded-l-full overflow-hidden">
                  <div className="h-full bg-[var(--accent)] transition-all duration-300" style={{ width: `${pA.compareMetrics[metric]}%` }} />
                </div>
                <div className="flex justify-start bg-[var(--bg-elevated)] rounded-r-full overflow-hidden">
                  <div className="h-full bg-sky-500 transition-all duration-300" style={{ width: `${pB.compareMetrics[metric]}%` }} />
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <Modal open={seeAllOpen} onClose={() => setSeeAllOpen(false)} title={`${activeLeague.name} — Full Table`} maxWidth="max-w-2xl">
        <div className="space-y-2 text-xs">
          {standings.map((tm, i) => (
            <div key={tm.id} className="flex items-center justify-between py-2 border-b border-[var(--border-subtle)]">
              <div className="flex items-center gap-2.5">
                <span className="font-mono-num font-bold w-5">{i + 1}.</span>
                <TeamCrest crest={tm.crest} size={26} />
                <div>
                  <p className="font-bold">{tm.name}</p>
                  <p className="text-[10.5px] text-[var(--text-muted)]">{tm.venue}</p>
                </div>
              </div>
              <span className="font-mono-num font-bold text-[var(--accent)]">{tm.stats.points} pts ({tm.stats.won}W-{tm.stats.lost}L)</span>
            </div>
          ))}
        </div>
      </Modal>
    </div>
  );
};
