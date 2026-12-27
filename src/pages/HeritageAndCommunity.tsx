import React, { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, Eye, Sparkles, Users, Video } from 'lucide-react';
import { getCountryMeta } from '../data/countries';
import { HERITAGE_FEATURES } from '../data/editorial';
import { LEAGUES } from '../data/leaguesTeams';
import { getSportById, SPORTS } from '../data/sports';
import { useApp } from '../context/AppContext';
import { navigate } from '../utils/router';
import { formatInTimeZone, formatViewerCount } from '../utils/time';
import { EmptyState, LiveBadge, MatchCard } from '../components/common/SharedUI';

export const HeritagePage: React.FC = () => {
  const { prefs, matches } = useApp();
  const [selectedFeature, setSelectedFeature] = useState<string | null>(null);

  const features = useMemo(
    () =>
      prefs.country === 'ALL'
        ? HERITAGE_FEATURES
        : HERITAGE_FEATURES.filter((h) => h.country === prefs.country),
    [prefs.country]
  );

  const traditionalSports = useMemo(
    () =>
      SPORTS.filter(
        (s) => s.isTraditional && (prefs.country === 'ALL' || s.countries.includes(prefs.country))
      ),
    [prefs.country]
  );

  const activeDoc = features.find((f) => f.id === selectedFeature);

  return (
    <div className="space-y-7">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight flex items-center gap-2.5">
          <Sparkles className="h-6 w-6 text-[var(--accent)]" />
          Heritage & Traditional Grounds
        </h1>
        <p className="text-xs sm:text-sm text-[var(--text-muted)] mt-1 max-w-2xl">
          Respectful documentary coverage and accurate origin notes for traditional and Indigenous sports across India, Canada, USA, and New Zealand.
        </p>
      </div>

      {activeDoc && (
        <article className="rounded-3xl border border-[var(--accent)]/40 bg-[var(--bg-surface)] p-6 sm:p-8 space-y-4">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--accent)]">
                {getCountryMeta(activeDoc.country).flag} {activeDoc.region} · {activeDoc.originEra}
              </p>
              <h2 className="font-display text-xl sm:text-2xl font-extrabold mt-1">{activeDoc.title}</h2>
            </div>
            <button
              type="button"
              onClick={() => setSelectedFeature(null)}
              className="rounded-full bg-[var(--bg-elevated)] px-3 py-1 text-xs font-semibold shrink-0"
            >
              Close
            </button>
          </div>
          <p className="rounded-xl bg-[var(--accent-soft)]/50 border border-[var(--accent)]/25 p-3.5 text-xs text-[var(--text-secondary)]">
            <strong className="text-[var(--accent)] mr-1">Cultural context:</strong> {activeDoc.culturalNote}
          </p>
          <div className="space-y-3 text-sm text-[var(--text-secondary)] leading-relaxed max-w-3xl">
            {activeDoc.story.map((para, i) => <p key={i}>{para}</p>)}
          </div>
          <div className="flex flex-wrap gap-3 pt-2">
            {activeDoc.keyFacts.map((kf) => (
              <div key={kf.label} className="rounded-xl bg-[var(--bg-elevated)] px-3.5 py-2 text-xs">
                <span className="text-[var(--text-muted)]">{kf.label}: </span>
                <span className="font-bold text-[var(--text-primary)]">{kf.value}</span>
              </div>
            ))}
            <button
              type="button"
              onClick={() => navigate(`/sport/${activeDoc.sportId}`)}
              className="ml-auto inline-flex items-center gap-1.5 rounded-full bg-[var(--accent)] px-4 py-2 text-xs font-bold text-[var(--accent-text)]"
            >
              Watch {getSportById(activeDoc.sportId)?.shortName} <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </article>
      )}

      {/* Documentary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {features.map((hf) => {
          const match = matches.find((m) => m.sportId === hf.sportId);
          return (
            <div
              key={hf.id}
              className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 flex flex-col justify-between gap-4 hover:border-[var(--border-strong)] transition-colors"
              style={{ backgroundImage: `linear-gradient(135deg, ${hf.accentColor}16, transparent 58%)` }}
            >
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--accent)]">
                  {getCountryMeta(hf.country).flag} {hf.region}
                </p>
                <h2 className="mt-1.5 font-display text-lg font-bold leading-snug">{hf.title}</h2>
                <p className="mt-2 text-xs text-[var(--text-secondary)]">{hf.subtitle}</p>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[var(--border-subtle)]">
                <button
                  type="button"
                  onClick={() => setSelectedFeature(hf.id)}
                  className="text-xs font-bold text-[var(--accent)] hover:underline"
                >
                  Read feature story
                </button>
                <button
                  type="button"
                  onClick={() => navigate(match ? `/match/${match.id}` : `/sport/${hf.sportId}`)}
                  className="inline-flex items-center gap-1 rounded-full bg-[var(--bg-elevated)] px-3 py-1.5 text-[11px] font-semibold"
                >
                  {match?.status === 'live' ? 'Watch Live' : 'Explore Coverage'} <ArrowRight className="h-3 w-3" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Full Traditional Sports Index */}
      <section>
        <h2 className="font-display text-base font-bold mb-3">
          Traditional & Heritage Sports Directory ({traditionalSports.length})
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {traditionalSports.map((sp) => (
            <button
              key={sp.id}
              type="button"
              onClick={() => navigate(`/sport/${sp.id}`)}
              className="text-left rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 hover:border-[var(--accent)] transition-colors"
            >
              <div className="flex items-center justify-between gap-2">
                <p className="font-bold text-sm">{sp.name}</p>
                <span className="text-xs">{sp.countries.map((c) => getCountryMeta(c).flag).join('')}</span>
              </div>
              <p className="mt-1.5 text-[11.5px] text-[var(--text-muted)] line-clamp-2">{sp.originNote}</p>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
};

export const CommunityPage: React.FC = () => {
  const { communityChannels, matches } = useApp();
  const communityLeagues = LEAGUES.filter((l) => l.isCommunity);
  const communityMatches = matches.filter((m) => m.isCommunity);

  return (
    <div className="space-y-7">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight flex items-center gap-2.5">
            <Users className="h-6 w-6 text-[var(--accent)]" />
            Community Leagues & Grassroots Clubs
          </h1>
          <p className="text-xs sm:text-sm text-[var(--text-muted)] mt-1">
            Floodlit gully cricket, outdoor pond shinny, school netball, and village dangal circuits — streamed by the people who play.
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate('/go-live')}
          className="inline-flex items-center gap-2 rounded-full bg-[var(--accent)] px-4 py-2 text-xs font-bold text-[var(--accent-text)]"
        >
          <Video className="h-4 w-4" /> Start Broadcasting
        </button>
      </div>

      {/* Grassroots Leagues */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        {communityLeagues.map((lg) => (
          <button
            key={lg.id}
            type="button"
            onClick={() => navigate(`/competition/${lg.id}`)}
            className="text-left rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 hover:border-[var(--accent)]"
          >
            <p className="text-[11px] font-semibold text-[var(--accent)]">
              {getCountryMeta(lg.country).flag} {lg.shortName}
            </p>
            <p className="font-bold text-sm mt-1">{lg.name}</p>
            <p className="text-[11px] text-[var(--text-muted)] mt-1 line-clamp-2">{lg.description}</p>
          </button>
        ))}
      </section>

      {/* Community Channels */}
      <section>
        <h2 className="font-display text-base font-bold mb-3">Broadcaster Channels</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {communityChannels.map((ch) => (
            <button
              key={ch.id}
              type="button"
              onClick={() => navigate(`/channel/${ch.id}`)}
              className="text-left rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 hover:border-[var(--accent)] transition-colors space-y-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-display text-base font-bold flex items-center gap-1.5">
                    {ch.name}
                    {ch.verified && <CheckCircle2 className="h-4 w-4 text-[var(--accent)]" />}
                  </p>
                  <p className="text-xs text-[var(--text-muted)]">{getCountryMeta(ch.country).flag} {ch.city} · {ch.handle}</p>
                </div>
                {ch.isLive && <LiveBadge compact />}
              </div>
              <p className="text-xs text-[var(--text-secondary)]">{ch.description}</p>
              <div className="flex items-center gap-4 text-[11px] font-mono-num text-[var(--text-muted)]">
                <span>{formatViewerCount(ch.followers)} followers</span>
                <span>Peak {formatViewerCount(ch.peakViewers)}</span>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Community Fixtures */}
      <section>
        <h2 className="font-display text-base font-bold mb-3">Community Fixtures & Live Cards</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {communityMatches.map((m) => <MatchCard key={m.id} match={m} showTimeZones />)}
        </div>
      </section>
    </div>
  );
};

export const ChannelPage: React.FC<{ channelId?: string }> = ({ channelId }) => {
  const { communityChannels, prefs, showToast } = useApp();
  const channel = communityChannels.find((c) => c.id === channelId);
  const [following, setFollowing] = useState(false);

  if (!channel) {
    return (
      <EmptyState
        title="Channel not found"
        description="Explore all verified community clubs and akhada channels."
        actionLabel="Community Hub"
        onAction={() => navigate('/community')}
      />
    );
  }

  return (
    <div className="space-y-6">
      <button type="button" onClick={() => navigate('/community')} className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-muted)] hover:text-[var(--accent)]">
        <ArrowLeft className="h-3.5 w-3.5" /> Community Hub
      </button>

      <header className="rounded-3xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-6 sm:p-8 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold">{channel.name}</h1>
            {channel.isLive && <LiveBadge compact />}
          </div>
          <p className="text-xs text-[var(--text-muted)]">
            {getCountryMeta(channel.country).flag} {channel.city} · {channel.handle} · {getSportById(channel.sportId)?.name}
          </p>
          <p className="text-sm text-[var(--text-secondary)] max-w-2xl pt-1">{channel.description}</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setFollowing((v) => !v);
              showToast(following ? 'Unfollowed channel' : `Following ${channel.name}`, 'success');
            }}
            className={`rounded-full px-4 py-2 text-xs font-bold ${following ? 'bg-[var(--accent-soft)] text-[var(--accent)]' : 'bg-[var(--accent)] text-[var(--accent-text)]'}`}
          >
            {following ? 'Following' : 'Follow Channel'}
          </button>
          {channel.liveMatchId && (
            <button
              type="button"
              onClick={() => navigate(`/match/${channel.liveMatchId}`)}
              className="rounded-full border border-[var(--accent)]/40 bg-[var(--bg-elevated)] px-4 py-2 text-xs font-bold text-[var(--accent)]"
            >
              Watch Live
            </button>
          )}
        </div>
      </header>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { label: 'Followers', value: formatViewerCount(channel.followers) },
          { label: 'Peak Viewers', value: formatViewerCount(channel.peakViewers) },
          { label: 'Watch Time', value: `${channel.watchTimeHours.toLocaleString()} hrs` },
          { label: 'New (30d)', value: `+${channel.newFollowers30d}` },
        ].map((s) => (
          <div key={s.label} className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
            <p className="text-[10.5px] uppercase text-[var(--text-muted)]">{s.label}</p>
            <p className="font-mono-num text-xl font-extrabold mt-0.5 flex items-center gap-1.5">
              <Eye className="h-3.5 w-3.5 text-[var(--accent)]" /> {s.value}
            </p>
          </div>
        ))}
      </div>

      <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
        <h2 className="font-display text-sm font-bold uppercase tracking-wider mb-3">Upcoming Scheduled Streams</h2>
        <div className="divide-y divide-[var(--border-subtle)] text-xs">
          {channel.scheduledStreams.map((sc) => (
            <div key={sc.id} className="py-3 flex items-center justify-between gap-3">
              <div>
                <p className="font-semibold">{sc.title}</p>
                <p className="text-[11px] text-[var(--text-muted)]">{getSportById(sc.sportId)?.name}</p>
              </div>
              <span className="font-mono-num text-[var(--accent)]">
                {formatInTimeZone(sc.dateISO, prefs.myTimeZone, true)}
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
