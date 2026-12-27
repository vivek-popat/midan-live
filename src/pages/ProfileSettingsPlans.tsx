import React, { useState } from 'react';
import { Bell, Check, Heart, History, Settings, Sparkles, User } from 'lucide-react';
import { COMMENTARY_LANGUAGES, CURRENCY_RATES, UI_LANGUAGES } from '../data/countries';
import { getTeamById } from '../data/leaguesTeams';
import { useApp } from '../context/AppContext';
import type { CommentaryLanguage, CurrencyCode, TimeZoneId, UILanguage } from '../types';
import { navigate } from '../utils/router';
import { TIME_ZONES } from '../utils/time';
import { MatchCard, Modal, TeamCrest } from '../components/common/SharedUI';

export const ProfilePage: React.FC = () => {
  const {
    user,
    setAuthModalOpen,
    setOnboardingOpen,
    matches,
    favorites,
    watchHistory,
    followedTeams,
    reminders,
  } = useApp();

  const favMatches = matches.filter((m) => favorites.includes(m.id));
  const historyMatches = watchHistory.map((id) => matches.find((m) => m.id === id)).filter(Boolean) as typeof matches;
  const remMatches = matches.filter((m) => reminders.includes(m.id));
  const teams = followedTeams.map((id) => getTeamById(id)).filter(Boolean);

  return (
    <div className="space-y-7">
      <header className="rounded-3xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-6 sm:p-8 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[var(--accent-soft)] border border-[var(--accent)]/40 text-[var(--accent)] font-display text-xl font-extrabold">
            {user.signedIn ? user.name.slice(0, 2).toUpperCase() : <User className="h-7 w-7" />}
          </div>
          <div>
            <h1 className="font-display text-xl sm:text-2xl font-extrabold">{user.name}</h1>
            <p className="text-xs text-[var(--text-muted)]">
              {user.signedIn ? `${user.handle} · ${user.plan.toUpperCase()} PLAN` : 'Guest Viewer (saved locally in browser)'}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setOnboardingOpen(true)}
            className="rounded-full border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-4 py-2 text-xs font-semibold"
          >
            Personalize Feed
          </button>
          <button
            type="button"
            onClick={() => navigate('/settings')}
            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-4 py-2 text-xs font-semibold"
          >
            <Settings className="h-3.5 w-3.5" /> Settings
          </button>
          {!user.signedIn && (
            <button
              type="button"
              onClick={() => setAuthModalOpen(true)}
              className="rounded-full bg-[var(--accent)] px-4 py-2 text-xs font-bold text-[var(--accent-text)]"
            >
              Sign in (Demo)
            </button>
          )}
        </div>
      </header>

      {/* Followed Teams */}
      <section>
        <h2 className="font-display text-base font-bold mb-3">Followed Teams ({teams.length})</h2>
        {teams.length === 0 ? (
          <p className="text-xs text-[var(--text-muted)]">Follow teams on any match or team page to track them here.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {teams.map((tm) => tm && (
              <button
                key={tm.id}
                type="button"
                onClick={() => navigate(`/team/${tm.id}`)}
                className="flex items-center gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5 text-left hover:border-[var(--accent)]"
              >
                <TeamCrest crest={tm.crest} size={34} />
                <div className="min-w-0">
                  <p className="font-bold text-xs truncate">{tm.name}</p>
                  <p className="text-[10.5px] text-[var(--text-muted)] truncate">{tm.city}</p>
                </div>
              </button>
            ))}
          </div>
        )}
      </section>

      {/* Reminders */}
      <section>
        <h2 className="font-display text-base font-bold mb-3 flex items-center gap-2">
          <Bell className="h-4 w-4 text-[var(--accent)]" /> Reminders ({remMatches.length})
        </h2>
        {remMatches.length === 0 ? (
          <p className="text-xs text-[var(--text-muted)]">No upcoming reminders set yet.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {remMatches.map((m) => <MatchCard key={m.id} match={m} showTimeZones />)}
          </div>
        )}
      </section>

      {/* Favorites */}
      <section>
        <h2 className="font-display text-base font-bold mb-3 flex items-center gap-2">
          <Heart className="h-4 w-4 text-[var(--accent)]" /> Saved Favorites ({favMatches.length})
        </h2>
        {favMatches.length === 0 ? (
          <p className="text-xs text-[var(--text-muted)]">Tap the star icon on any match card to save it here.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {favMatches.map((m) => <MatchCard key={m.id} match={m} />)}
          </div>
        )}
      </section>

      {/* Watch History */}
      <section>
        <h2 className="font-display text-base font-bold mb-3 flex items-center gap-2">
          <History className="h-4 w-4 text-[var(--accent)]" /> Recently Watched ({historyMatches.length})
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {historyMatches.slice(0, 6).map((m) => <MatchCard key={m.id} match={m} />)}
        </div>
      </section>
    </div>
  );
};

export const SettingsPage: React.FC = () => {
  const { prefs, updatePrefs, showToast } = useApp();

  const ToggleRow: React.FC<{ label: string; desc: string; value: boolean; onChange: (v: boolean) => void }> = ({
    label,
    desc,
    value,
    onChange,
  }) => (
    <div className="flex items-center justify-between gap-4 py-3.5 border-b border-[var(--border-subtle)] last:border-0">
      <div>
        <p className="text-sm font-semibold">{label}</p>
        <p className="text-xs text-[var(--text-muted)]">{desc}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={value}
        onClick={() => {
          onChange(!value);
          showToast(`${label} ${!value ? 'enabled' : 'disabled'}`);
        }}
        className={`relative h-6 w-11 rounded-full transition-colors shrink-0 ${
          value ? 'bg-[var(--accent)]' : 'bg-[var(--bg-elevated)] border border-[var(--border-strong)]'
        }`}
      >
        <span
          className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${
            value ? 'left-5.5' : 'left-0.5'
          }`}
        />
      </button>
    </div>
  );

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight">Settings</h1>
        <p className="text-xs sm:text-sm text-[var(--text-muted)] mt-1">
          All preferences persist automatically in your browser.
        </p>
      </div>

      {/* Appearance & Diaspora Language/Time */}
      <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-4">
        <h2 className="font-display text-xs font-bold uppercase tracking-wider text-[var(--accent)]">
          Appearance, Language & Time Zone
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div>
            <label className="font-semibold block mb-1.5">Theme</label>
            <div className="flex gap-2">
              {(['dark', 'light'] as const).map((th) => (
                <button
                  key={th}
                  type="button"
                  onClick={() => updatePrefs({ theme: th })}
                  className={`flex-1 rounded-xl py-2 font-bold capitalize border ${
                    prefs.theme === th ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]' : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)]'
                  }`}
                >
                  {th}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="font-semibold block mb-1.5">My Time Zone</label>
            <select
              value={prefs.myTimeZone}
              onChange={(e) => updatePrefs({ myTimeZone: e.target.value as TimeZoneId })}
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2"
            >
              {TIME_ZONES.map((tz) => (
                <option key={tz.id} value={tz.id}>{tz.label}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="font-semibold block mb-1.5">UI Language</label>
            <select
              value={prefs.uiLanguage}
              onChange={(e) => updatePrefs({ uiLanguage: e.target.value as UILanguage })}
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2"
            >
              {UI_LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>{l.native} ({l.label})</option>
              ))}
            </select>
          </div>

          <div>
            <label className="font-semibold block mb-1.5">Default Commentary Language</label>
            <select
              value={prefs.commentaryLanguage}
              onChange={(e) => updatePrefs({ commentaryLanguage: e.target.value as CommentaryLanguage })}
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2"
            >
              {COMMENTARY_LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>{l.label}</option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {/* Playback */}
      <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
        <h2 className="font-display text-xs font-bold uppercase tracking-wider text-[var(--accent)] mb-2">
          Playback & Streaming
        </h2>
        <div className="py-3 border-b border-[var(--border-subtle)] flex items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold">Default Stream Quality</p>
            <p className="text-xs text-[var(--text-muted)]">Select preferred player resolution.</p>
          </div>
          <select
            value={prefs.quality}
            onChange={(e) => updatePrefs({ quality: e.target.value as typeof prefs.quality })}
            className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1.5 text-xs font-mono-num"
          >
            {['Auto', '1080p60', '720p', '480p'].map((q) => <option key={q} value={q}>{q}</option>)}
          </select>
        </div>
        <ToggleRow label="Live Captions (CC)" desc="Show simulated commentary subtitles over the player." value={prefs.captions} onChange={(v) => updatePrefs({ captions: v })} />
        <ToggleRow label="Autoplay Streams" desc="Begin visualizer playback immediately on match pages." value={prefs.autoplay} onChange={(v) => updatePrefs({ autoplay: v })} />
        <ToggleRow label="Low-Data Mode" desc="Optimize visual cadence for community or mobile connections." value={prefs.lowDataMode} onChange={(v) => updatePrefs({ lowDataMode: v })} />
      </section>

      {/* Notifications & Privacy */}
      <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
        <h2 className="font-display text-xs font-bold uppercase tracking-wider text-[var(--accent)] mb-2">
          Notifications & Privacy
        </h2>
        <ToggleRow label="Live Match Alerts" desc="Get notified when flagship and followed games go live." value={prefs.notificationsLive} onChange={(v) => updatePrefs({ notificationsLive: v })} />
        <ToggleRow label="Score Updates" desc="Surface score-change flash notifications while watching." value={prefs.notificationsScores} onChange={(v) => updatePrefs({ notificationsScores: v })} />
        <ToggleRow label="Transfer & Athlete Moves" desc="Receive alerts on confirmed signings." value={prefs.notificationsTransfers} onChange={(v) => updatePrefs({ notificationsTransfers: v })} />
        <ToggleRow label="Private Watch Profile" desc="Hide watch history from public watch-party rooms." value={prefs.privateProfile} onChange={(v) => updatePrefs({ privateProfile: v })} />
      </section>
    </div>
  );
};

export const PlansPage: React.FC = () => {
  const { prefs, updatePrefs, user, setUser, showToast } = useApp();
  const [billing, setBilling] = useState<'monthly' | 'yearly'>('monthly');
  const [checkoutOpen, setCheckoutOpen] = useState(false);

  const cur = CURRENCY_RATES[prefs.currency];
  const price = billing === 'monthly' ? cur.monthly : cur.yearly;

  return (
    <div className="max-w-4xl mx-auto space-y-7">
      <div className="text-center space-y-2">
        <p className="text-xs font-display font-bold uppercase tracking-wider text-[var(--accent)] flex items-center justify-center gap-1.5">
          <Sparkles className="h-3.5 w-3.5" /> Demo Subscription Comparison
        </p>
        <h1 className="font-display text-2xl sm:text-4xl font-extrabold tracking-tight">
          Watch every ground in four nations
        </h1>
        <p className="text-xs sm:text-sm text-[var(--text-muted)]">
          Prices shown in your selected currency. No real payment is processed in this demo.
        </p>
      </div>

      {/* Currency + Billing toggles */}
      <div className="flex flex-wrap items-center justify-center gap-3">
        <div className="flex items-center gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1">
          {(['CAD', 'USD', 'INR', 'NZD'] as CurrencyCode[]).map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => updatePrefs({ currency: c })}
              className={`rounded-lg px-3 py-1.5 text-xs font-mono-num font-bold ${
                prefs.currency === c ? 'bg-[var(--accent)] text-[var(--accent-text)]' : 'text-[var(--text-secondary)]'
              }`}
            >
              {c}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1">
          {(['monthly', 'yearly'] as const).map((b) => (
            <button
              key={b}
              type="button"
              onClick={() => setBilling(b)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold capitalize ${
                billing === b ? 'bg-[var(--accent-soft)] text-[var(--accent)]' : 'text-[var(--text-secondary)]'
              }`}
            >
              {b === 'yearly' ? 'Yearly (Save 25%)' : 'Monthly'}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Free */}
        <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 flex flex-col justify-between gap-6">
          <div>
            <h2 className="font-display text-lg font-bold">Midan Free</h2>
            <p className="text-xs text-[var(--text-muted)] mt-1">For casual fans and community matches</p>
            <p className="font-mono-num text-3xl font-extrabold mt-4">{cur.symbol}0 <span className="text-xs font-sans font-normal text-[var(--text-muted)]">/ forever</span></p>
            <ul className="mt-5 space-y-2.5 text-xs text-[var(--text-secondary)]">
              {['720p HD live visualizers & replays', 'All four-nation community & heritage streams', 'Four-time-zone schedule & .ics downloads', 'Live chat, polls, and reminders'].map((f) => (
                <li key={f} className="flex items-center gap-2"><Check className="h-4 w-4 text-emerald-400 shrink-0" />{f}</li>
              ))}
            </ul>
          </div>
          <button
            type="button"
            onClick={() => showToast('You are enjoying Midan Free demo access')}
            className="w-full rounded-full border border-[var(--border-strong)] bg-[var(--bg-elevated)] py-2.5 text-xs font-bold"
          >
            {user.plan === 'free' ? 'Current Plan' : 'Switch to Free'}
          </button>
        </div>

        {/* Premium */}
        <div className="rounded-3xl border-2 border-[var(--accent)] bg-[var(--bg-surface)] p-6 flex flex-col justify-between gap-6">
          <div>
            <p className="text-[10.5px] font-bold uppercase tracking-wider text-[var(--accent)]">Most Popular</p>
            <h2 className="font-display text-lg font-bold mt-0.5">Midan All-Grounds Premium</h2>
            <p className="text-xs text-[var(--text-muted)] mt-1">For diaspora families & multi-sport households</p>
            <p className="font-mono-num text-3xl font-extrabold mt-4">
              {cur.symbol}{price}{' '}
              <span className="text-xs font-sans font-normal text-[var(--text-muted)]">/ {billing === 'monthly' ? 'mo' : 'yr'}</span>
            </p>
            <ul className="mt-5 space-y-2.5 text-xs text-[var(--text-secondary)]">
              {[
                '1080p60 broadcast quality option',
                'Full 2×2 Multi-View with audio focus',
                '8-language commentary switcher',
                'Ad-free replays & offline download queue',
                'Family Watch Party rooms (up to 8 screens)',
              ].map((f) => (
                <li key={f} className="flex items-center gap-2"><Check className="h-4 w-4 text-[var(--accent)] shrink-0" />{f}</li>
              ))}
            </ul>
          </div>
          <button
            type="button"
            onClick={() => setCheckoutOpen(true)}
            className="w-full rounded-full bg-[var(--accent)] py-2.5 text-xs font-bold text-[var(--accent-text)] hover:opacity-90"
          >
            {user.plan === 'premium' ? 'Active Demo Plan' : 'Try Premium (Demo Checkout)'}
          </button>
        </div>
      </div>

      <Modal open={checkoutOpen} onClose={() => setCheckoutOpen(false)} title="Demo Checkout" maxWidth="max-w-md">
        <p className="text-xs text-[var(--text-secondary)] mb-4">
          This is a <strong>simulated demo checkout</strong>. No card details are collected and no charge will occur.
        </p>
        <div className="rounded-xl bg-[var(--bg-elevated)] p-4 text-xs space-y-1.5 mb-5">
          <div className="flex justify-between"><span>Plan</span><span className="font-bold">Midan Premium</span></div>
          <div className="flex justify-between"><span>Billing</span><span className="capitalize">{billing}</span></div>
          <div className="flex justify-between border-t border-[var(--border-subtle)] pt-1.5 font-mono-num font-bold text-[var(--accent)]">
            <span>Demo Total</span>
            <span>{cur.symbol}{price} {cur.label}</span>
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            setUser((u) => ({ ...u, plan: 'premium' }));
            setCheckoutOpen(false);
            showToast('Premium demo plan activated!', 'success');
          }}
          className="w-full rounded-full bg-[var(--accent)] py-2.5 text-sm font-bold text-[var(--accent-text)]"
        >
          Activate Demo Premium
        </button>
      </Modal>
    </div>
  );
};
