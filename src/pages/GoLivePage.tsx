import React, { useState } from 'react';
import { Check, Copy, Eye, EyeOff, Plus, Radio, ShieldCheck, Trash2, Video } from 'lucide-react';
import { LEAGUES } from '../data/leaguesTeams';
import { SPORTS } from '../data/sports';
import { useApp } from '../context/AppContext';
import type { NationCode } from '../types';
import { navigate } from '../utils/router';

export const GoLivePage: React.FC = () => {
  const {
    communityChannels,
    addCommunityChannel,
    startTestStream,
    modQueue,
    handleModAction,
    slowMode,
    setSlowMode,
    bannedWords,
    setBannedWords,
    showToast,
  } = useApp();

  const [streamTitle, setStreamTitle] = useState('Friday Night Akhada Showcase');
  const [sportId, setSportId] = useState('kushti');
  const [country, setCountry] = useState<NationCode>('IN');
  const [leagueId, setLeagueId] = useState('lg-malwa-dangal');
  const [revealKey, setRevealKey] = useState(false);
  const [newWord, setNewWord] = useState('');
  const [newChanName, setNewChanName] = useState('');
  const [newChanCity, setNewChanCity] = useState('');

  const demoStreamKey = 'rtmp://live.midan.example/in/mdn_live_48k9x2p1_demo';
  const maskedKey = 'rtmp://live.midan.example/in/••••••••••••••••demo';
  const myChannel = communityChannels[0];

  const handleCopyKey = () => {
    navigator.clipboard?.writeText(demoStreamKey).catch(() => {});
    showToast('Simulated RTMP key copied (demo only)', 'success');
  };

  const handleStartTest = () => {
    const id = startTestStream(streamTitle, sportId, country, leagueId);
    navigate(`/match/${id}`);
  };

  const handleCreateChannel = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newChanName.trim()) return;
    addCommunityChannel({
      id: `ch-${Date.now()}`,
      name: newChanName.trim(),
      handle: `@${newChanName.trim().toLowerCase().replace(/[^a-z0-9]/g, '_')}`,
      country,
      sportId,
      city: newChanCity.trim() || 'Community Ground',
      description: 'Independent grassroots club channel created via Midan Go Live studio.',
      followers: 1,
      peakViewers: 0,
      watchTimeHours: 0,
      newFollowers30d: 1,
      verified: false,
      rtmpKeyMasked: maskedKey,
      scheduledStreams: [
        { id: `sc-${Date.now()}`, title: streamTitle, dateISO: new Date(Date.now() + 86400000).toISOString(), sportId },
      ],
    });
    setNewChanName('');
    setNewChanCity('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight flex items-center gap-2.5">
            <Video className="h-6 w-6 text-[var(--accent)]" />
            Go Live Creator Studio
          </h1>
          <p className="text-xs sm:text-sm text-[var(--text-muted)] mt-1">
            Built for local clubs, village akhadas, school courts, and pond hockey crews.
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate(`/channel/${myChannel.id}`)}
          className="rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 py-2 text-xs font-semibold hover:border-[var(--accent)]"
        >
          View Public Channel
        </button>
      </div>

      {/* Analytics Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        {[
          { label: 'Peak Viewers', value: myChannel.peakViewers.toLocaleString() },
          { label: 'Watch Time', value: `${myChannel.watchTimeHours.toLocaleString()} hrs` },
          { label: 'New Followers (30d)', value: `+${myChannel.newFollowers30d}` },
          { label: 'Pending Mod Items', value: String(modQueue.filter((m) => m.status === 'pending').length) },
        ].map((card) => (
          <div key={card.label} className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
            <p className="text-[10.5px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">{card.label}</p>
            <p className="font-mono-num text-2xl font-extrabold mt-1 text-[var(--accent)]">{card.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-[1fr_380px] gap-6">
        {/* Stream Configuration */}
        <div className="space-y-5">
          <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-4">
            <h2 className="font-display text-base font-bold">Broadcast Setup & Test Stream</h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div className="sm:col-span-2">
                <label className="text-xs font-semibold block mb-1">Stream Title</label>
                <input
                  value={streamTitle}
                  onChange={(e) => setStreamTitle(e.target.value)}
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-semibold block mb-1">Country</label>
                <select value={country} onChange={(e) => setCountry(e.target.value as NationCode)} className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs">
                  <option value="IN">🇮🇳 India</option>
                  <option value="CA">🇨🇦 Canada</option>
                  <option value="US">🇺🇸 USA</option>
                  <option value="NZ">🇳🇿 New Zealand</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold block mb-1">Sport</label>
                <select value={sportId} onChange={(e) => setSportId(e.target.value)} className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs">
                  {SPORTS.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="text-xs font-semibold block mb-1">League / Circuit</label>
                <select value={leagueId} onChange={(e) => setLeagueId(e.target.value)} className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs">
                  {LEAGUES.map((l) => <option key={l.id} value={l.id}>{l.name} ({l.country})</option>)}
                </select>
              </div>
            </div>

            {/* Simulated RTMP Key */}
            <div className="rounded-xl border border-[var(--border-strong)] bg-[var(--bg-canvas)] p-3.5 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                  Simulated RTMP Ingest Key (Demo Only)
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setRevealKey((v) => !v)}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--text-secondary)] hover:text-[var(--accent)]"
                  >
                    {revealKey ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                    {revealKey ? 'Hide' : 'Reveal'}
                  </button>
                  <button
                    type="button"
                    onClick={handleCopyKey}
                    className="inline-flex items-center gap-1 rounded-lg bg-[var(--bg-elevated)] px-2.5 py-1 text-[11px] font-semibold"
                  >
                    <Copy className="h-3 w-3" /> Copy
                  </button>
                </div>
              </div>
              <p className="font-mono-num text-xs text-[var(--accent)] truncate">
                {revealKey ? demoStreamKey : maskedKey}
              </p>
            </div>

            <button
              type="button"
              onClick={handleStartTest}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full bg-[var(--accent)] px-6 py-2.5 text-sm font-bold text-[var(--accent-text)] hover:opacity-90"
            >
              <Radio className="h-4 w-4" /> Start Test Stream (Open Player)
            </button>
          </section>

          {/* Create Channel */}
          <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-3">
            <h2 className="font-display text-base font-bold">Register New Club / Akhada Channel</h2>
            <form onSubmit={handleCreateChannel} className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <input
                value={newChanName}
                onChange={(e) => setNewChanName(e.target.value)}
                placeholder="Channel name (e.g. Surrey Kabaddi)"
                className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs"
              />
              <input
                value={newChanCity}
                onChange={(e) => setNewChanCity(e.target.value)}
                placeholder="City / Ground"
                className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs"
              />
              <button type="submit" className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-strong)] px-3 py-2 text-xs font-bold hover:border-[var(--accent)]">
                <Plus className="h-3.5 w-3.5" /> Create Channel
              </button>
            </form>
          </section>
        </div>

        {/* Moderation Queue & Rules */}
        <aside className="space-y-5">
          <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-xs font-bold uppercase tracking-wider flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-[var(--accent)]" /> Chat Moderation Queue
              </h3>
              <button
                type="button"
                onClick={() => setSlowMode(!slowMode)}
                className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                  slowMode ? 'bg-[var(--accent-soft)] text-[var(--accent)]' : 'bg-[var(--bg-elevated)] text-[var(--text-muted)]'
                }`}
              >
                Slow Mode: {slowMode ? 'ON' : 'OFF'}
              </button>
            </div>

            <div className="space-y-2.5 max-h-64 overflow-y-auto scrollbar-thin">
              {modQueue.map((item) => (
                <div key={item.id} className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 text-xs">
                  <div className="flex justify-between gap-2">
                    <span className="font-bold">{item.author}</span>
                    <span className="text-[10px] text-[var(--text-muted)]">{item.timestamp}</span>
                  </div>
                  <p className="mt-1 text-[var(--text-secondary)]">{item.message}</p>
                  <p className="mt-1 text-[10px] text-amber-400">{item.reason}</p>
                  {item.status === 'pending' ? (
                    <div className="mt-2 flex gap-2">
                      <button
                        type="button"
                        onClick={() => handleModAction(item.id, 'approved')}
                        className="inline-flex items-center gap-1 rounded-lg bg-emerald-500/15 text-emerald-400 px-2.5 py-1 text-[10.5px] font-bold"
                      >
                        <Check className="h-3 w-3" /> Approve
                      </button>
                      <button
                        type="button"
                        onClick={() => handleModAction(item.id, 'removed')}
                        className="inline-flex items-center gap-1 rounded-lg bg-red-500/15 text-red-400 px-2.5 py-1 text-[10.5px] font-bold"
                      >
                        <Trash2 className="h-3 w-3" /> Remove
                      </button>
                    </div>
                  ) : (
                    <p className="mt-2 text-[10.5px] font-semibold uppercase text-[var(--text-muted)]">
                      Status: {item.status}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 space-y-3">
            <h3 className="font-display text-xs font-bold uppercase tracking-wider">Banned Words Filter</h3>
            <div className="flex flex-wrap gap-1.5">
              {bannedWords.map((w) => (
                <button
                  key={w}
                  type="button"
                  onClick={() => setBannedWords((prev) => prev.filter((x) => x !== w))}
                  className="rounded-full bg-[var(--bg-elevated)] px-2.5 py-1 text-[11px] hover:bg-red-500/20 hover:text-red-400"
                >
                  {w} ×
                </button>
              ))}
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!newWord.trim()) return;
                setBannedWords((prev) => Array.from(new Set([...prev, newWord.trim().toLowerCase()])));
                setNewWord('');
              }}
              className="flex gap-2"
            >
              <input
                value={newWord}
                onChange={(e) => setNewWord(e.target.value)}
                placeholder="Add blocked word..."
                className="flex-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1.5 text-xs"
              />
              <button type="submit" className="rounded-xl bg-[var(--accent)] px-3 py-1.5 text-xs font-bold text-[var(--accent-text)]">
                Add
              </button>
            </form>
          </section>
        </aside>
      </div>
    </div>
  );
};
