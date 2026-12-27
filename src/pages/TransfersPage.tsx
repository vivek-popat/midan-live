import React, { useMemo, useState } from 'react';
import { ArrowRight, TrendingUp } from 'lucide-react';
import { getCountryMeta } from '../data/countries';
import { NEWS_ARTICLES, TRANSFER_MOVES } from '../data/editorial';
import { getSportById } from '../data/sports';
import { useApp } from '../context/AppContext';
import type { TransferMove } from '../types';
import { navigate } from '../utils/router';

export const TransfersPage: React.FC = () => {
  const { prefs, t } = useApp();
  const [statusFilter, setStatusFilter] = useState<'All' | TransferMove['status']>('All');

  const filtered = useMemo(() => {
    return TRANSFER_MOVES.filter((tr) => {
      if (prefs.country !== 'ALL' && tr.country !== prefs.country) return false;
      if (statusFilter !== 'All' && tr.status !== statusFilter) return false;
      return true;
    });
  }, [prefs.country, statusFilter]);

  const featured = filtered.find((tr) => tr.featured) || filtered[0] || TRANSFER_MOVES[0];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight flex items-center gap-2.5">
            <TrendingUp className="h-6 w-6 text-[var(--accent)]" />
            {t.transfers} & Athlete Moves
          </h1>
          <p className="text-xs sm:text-sm text-[var(--text-muted)] mt-1">
            Confirmed signings, loans, and verified rumors across all four nations and sports.
          </p>
        </div>

        <div className="flex items-center gap-1 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-1">
          {(['All', 'Confirmed', 'Rumor', 'Loan'] as const).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setStatusFilter(s)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                statusFilter === s
                  ? 'bg-[var(--accent)] text-[var(--accent-text)]'
                  : 'text-[var(--text-secondary)]'
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* Featured Move Hero */}
      {featured && (
        <section className="rounded-3xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2.5 max-w-2xl">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--accent)]">
              {getCountryMeta(featured.country).flag} Featured Move · {getSportById(featured.sportId)?.name} · {featured.status}
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold">{featured.playerName}</h2>
            <p className="text-sm font-semibold text-[var(--text-primary)] flex flex-wrap items-center gap-2">
              <span className="text-[var(--text-muted)]">{featured.fromTeam}</span>
              <ArrowRight className="h-4 w-4 text-[var(--accent)]" />
              <span>{featured.toTeam}</span>
            </p>
            <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">{featured.summary}</p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-1 gap-3 shrink-0 min-w-[200px]">
            <div className="rounded-xl bg-[var(--bg-elevated)] p-3">
              <p className="text-[10px] uppercase tracking-wider text-[var(--text-muted)]">Reported Fee</p>
              <p className="font-mono-num text-base font-extrabold text-[var(--accent)]">{featured.fee}</p>
            </div>
            <div className="rounded-xl bg-[var(--bg-elevated)] p-3">
              <p className="text-[10px] uppercase tracking-wider text-[var(--text-muted)]">Contract</p>
              <p className="text-xs font-bold">{featured.contract}</p>
            </div>
            <div className="rounded-xl bg-[var(--bg-elevated)] p-3">
              <p className="text-[10px] uppercase tracking-wider text-[var(--text-muted)]">Reliability</p>
              <p className="font-mono-num text-sm font-bold text-emerald-400">{featured.reliability}%</p>
            </div>
          </div>
        </section>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-[1fr_320px] gap-6">
        <div className="space-y-5">
          {/* Card Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {filtered.map((tr) => (
              <div key={tr.id} className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 flex flex-col justify-between gap-3">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-[11px] text-[var(--text-muted)]">
                      {getCountryMeta(tr.country).flag} {getSportById(tr.sportId)?.shortName} · {tr.date}
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                        tr.status === 'Confirmed'
                          ? 'bg-emerald-500/15 text-emerald-400'
                          : tr.status === 'Loan'
                            ? 'bg-sky-500/15 text-sky-400'
                            : 'bg-amber-500/15 text-amber-400'
                      }`}
                    >
                      {tr.status}
                    </span>
                  </div>
                  <h3 className="font-display text-base font-bold">{tr.playerName}</h3>
                  <p className="text-xs text-[var(--text-muted)]">{tr.role}</p>
                  <p className="mt-2 text-xs font-semibold">
                    {tr.fromTeam} <span className="text-[var(--accent)]">→</span> {tr.toTeam}
                  </p>
                  <p className="mt-1.5 text-xs text-[var(--text-secondary)]">{tr.summary}</p>
                </div>
                <div className="pt-3 border-t border-[var(--border-subtle)] flex items-center justify-between text-xs font-mono-num">
                  <span className="font-bold text-[var(--accent)]">{tr.fee}</span>
                  <span className="text-[var(--text-muted)]">{tr.reliability}% reliability</span>
                </div>
              </div>
            ))}
          </div>

          {/* Ledger Table */}
          <div className="overflow-x-auto rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
            <table className="w-full text-left text-xs min-w-[600px]">
              <thead className="border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)]/50 text-[10.5px] uppercase tracking-wider text-[var(--text-muted)]">
                <tr>
                  <th className="py-2.5 px-3">Athlete</th>
                  <th className="py-2.5 px-3">Move</th>
                  <th className="py-2.5 px-3">Fee</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-3 text-right">Reliability</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {filtered.map((tr) => (
                  <tr key={tr.id}>
                    <td className="py-2.5 px-3 font-semibold">{tr.playerName}</td>
                    <td className="py-2.5 px-3 text-[var(--text-muted)]">{tr.fromTeam} → {tr.toTeam}</td>
                    <td className="py-2.5 px-3 font-mono-num">{tr.fee}</td>
                    <td className="py-2.5 px-3 font-semibold">{tr.status}</td>
                    <td className="py-2.5 px-3 text-right font-mono-num">{tr.reliability}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <aside className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 h-fit">
          <h3 className="font-display text-xs font-bold uppercase tracking-wider mb-3">Latest Transfer News</h3>
          <div className="divide-y divide-[var(--border-subtle)]">
            {NEWS_ARTICLES.slice(0, 4).map((n) => (
              <button
                key={n.id}
                type="button"
                onClick={() => navigate(`/news/${n.id}`)}
                className="w-full py-3 first:pt-1 last:pb-1 text-left group"
              >
                <p className="text-xs font-semibold group-hover:text-[var(--accent)] leading-snug">{n.title}</p>
                <p className="mt-1 text-[10.5px] text-[var(--text-muted)]">{n.category} · {n.publishedAt}</p>
              </button>
            ))}
          </div>
        </aside>
      </div>
    </div>
  );
};
