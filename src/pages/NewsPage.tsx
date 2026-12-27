import React, { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Eye, Newspaper } from 'lucide-react';
import { getCountryMeta } from '../data/countries';
import { NEWS_ARTICLES } from '../data/editorial';
import { getSportById } from '../data/sports';
import { useApp } from '../context/AppContext';
import type { NewsArticle } from '../types';
import { navigate } from '../utils/router';
import { formatViewerCount } from '../utils/time';
import { EmptyState } from '../components/common/SharedUI';

const CATEGORIES: ('All' | NewsArticle['category'])[] = [
  'All',
  'Match Reports',
  'Transfers',
  'Injuries',
  'Analysis',
  'Heritage',
  'Community',
];

export const NewsPage: React.FC = () => {
  const { prefs, t } = useApp();
  const [cat, setCat] = useState<'All' | NewsArticle['category']>('All');

  const filtered = useMemo(() => {
    return NEWS_ARTICLES.filter((n) => {
      if (prefs.country !== 'ALL' && n.country !== prefs.country) return false;
      if (cat !== 'All' && n.category !== cat) return false;
      return true;
    });
  }, [prefs.country, cat]);

  const hero = filtered.find((n) => n.featured) || filtered[0];
  const rest = filtered.filter((n) => n.id !== hero?.id);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight flex items-center gap-2.5">
            <Newspaper className="h-6 w-6 text-[var(--accent)]" />
            Midan {t.news}room
          </h1>
          <p className="text-xs sm:text-sm text-[var(--text-muted)] mt-1">
            Original match reports, heritage features, transfers, and tactical analysis across four nations.
          </p>
        </div>
      </div>

      {/* Category Chips */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
        {CATEGORIES.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setCat(c)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
              cat === c
                ? 'bg-[var(--accent)] text-[var(--accent-text)]'
                : 'border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="No stories in this category"
          description="Switch to All categories or change the country edition in the top bar."
          actionLabel="Show all stories"
          onAction={() => setCat('All')}
        />
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-[1fr_320px] gap-6">
          <div className="space-y-6">
            {/* Hero article */}
            {hero && (
              <button
                type="button"
                onClick={() => navigate(`/news/${hero.id}`)}
                className="group w-full text-left overflow-hidden rounded-3xl border border-[var(--border-strong)] bg-[var(--bg-surface)] transition-colors hover:border-[var(--accent)]"
              >
                <div
                  className="p-6 sm:p-8"
                  style={{ background: `linear-gradient(135deg, ${hero.accentColor}22, transparent 60%)` }}
                >
                  <p className="text-[11px] font-display font-bold uppercase tracking-wider text-[var(--accent)]">
                    {getCountryMeta(hero.country).flag} {hero.category} · {hero.publishedAt} · {hero.readTime}
                  </p>
                  <h2 className="mt-2 font-display text-2xl sm:text-3xl font-extrabold leading-tight group-hover:text-[var(--accent)] transition-colors">
                    {hero.title}
                  </h2>
                  <p className="mt-3 text-sm text-[var(--text-secondary)] max-w-2xl leading-relaxed">
                    {hero.standfirst}
                  </p>
                  <div className="mt-5 flex flex-wrap items-center gap-4 text-xs">
                    <span className="font-semibold text-[var(--text-primary)]">{hero.author}</span>
                    <span className="text-[var(--text-muted)]">{hero.authorRole}</span>
                    <span className="ml-auto inline-flex items-center gap-1 font-semibold text-[var(--accent)]">
                      Read story <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </div>
              </button>
            )}

            {/* Trending Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {rest.map((n) => (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => navigate(`/news/${n.id}`)}
                  className="group flex flex-col justify-between text-left rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 hover:border-[var(--border-strong)] transition-colors"
                >
                  <div>
                    <div className="h-1.5 w-12 rounded-full mb-3" style={{ backgroundColor: n.accentColor }} />
                    <p className="text-[10.5px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                      {getCountryMeta(n.country).flag} {n.category} · {n.readTime}
                    </p>
                    <h3 className="mt-1.5 font-display text-base font-bold leading-snug group-hover:text-[var(--accent)] transition-colors">
                      {n.title}
                    </h3>
                    <p className="mt-2 text-xs text-[var(--text-secondary)] line-clamp-3">{n.standfirst}</p>
                  </div>
                  <div className="mt-4 pt-3 border-t border-[var(--border-subtle)] flex items-center justify-between text-[11px] text-[var(--text-muted)]">
                    <span>{n.author}</span>
                    <span className="font-mono-num inline-flex items-center gap-1">
                      <Eye className="h-3 w-3" /> {formatViewerCount(n.views)}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Top Headlines Numbered Rail */}
          <aside className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 h-fit">
            <h3 className="font-display text-xs font-bold uppercase tracking-wider mb-3">Top Headlines</h3>
            <div className="divide-y divide-[var(--border-subtle)]">
              {[...NEWS_ARTICLES].sort((a, b) => b.views - a.views).slice(0, 6).map((n, i) => (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => navigate(`/news/${n.id}`)}
                  className="w-full py-3 first:pt-1 last:pb-1 text-left flex items-start gap-3 group"
                >
                  <span className="font-mono-num text-sm font-extrabold text-[var(--accent)]">0{i + 1}</span>
                  <div>
                    <p className="text-xs font-semibold group-hover:text-[var(--accent)] leading-snug">{n.title}</p>
                    <p className="mt-1 text-[10.5px] text-[var(--text-muted)]">{n.publishedAt} · {formatViewerCount(n.views)} reads</p>
                  </div>
                </button>
              ))}
            </div>
          </aside>
        </div>
      )}
    </div>
  );
};

export const NewsArticlePage: React.FC<{ articleId?: string }> = ({ articleId }) => {
  const article = NEWS_ARTICLES.find((n) => n.id === articleId);
  if (!article) {
    return (
      <EmptyState
        title="Article not found"
        description="Return to the Midan Newsroom to browse the latest reports and heritage stories."
        actionLabel="Back to News"
        onAction={() => navigate('/news')}
      />
    );
  }

  const related = NEWS_ARTICLES.filter((n) => n.id !== article.id).slice(0, 3);
  const sport = getSportById(article.sportId);

  return (
    <div className="grid grid-cols-1 xl:grid-cols-[1fr_320px] gap-8">
      <article className="space-y-6">
        <button
          type="button"
          onClick={() => navigate('/news')}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-muted)] hover:text-[var(--accent)]"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Newsroom
        </button>

        <header className="space-y-3">
          <p className="text-xs font-bold uppercase tracking-wider text-[var(--accent)]">
            {getCountryMeta(article.country).flag} {article.category} · {sport?.name} · {article.readTime}
          </p>
          <h1 className="font-display text-2xl sm:text-4xl font-extrabold leading-tight tracking-tight">
            {article.title}
          </h1>
          <p className="text-base text-[var(--text-secondary)] leading-relaxed max-w-3xl">
            {article.standfirst}
          </p>
          <div className="flex flex-wrap items-center gap-3 text-xs text-[var(--text-muted)] pt-2 border-t border-[var(--border-subtle)]">
            <span className="font-semibold text-[var(--text-primary)]">{article.author}</span>
            <span>·</span>
            <span>{article.authorRole}</span>
            <span>·</span>
            <span>{article.publishedAt}</span>
            <span>·</span>
            <span className="font-mono-num">{formatViewerCount(article.views)} reads</span>
          </div>
        </header>

        {/* Stat Callouts */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {article.statCallouts.map((sc) => (
            <div key={sc.label} className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
              <p className="text-[11px] uppercase tracking-wider text-[var(--text-muted)] font-semibold">{sc.label}</p>
              <p className="mt-1 font-mono-num text-2xl font-extrabold text-[var(--accent)]">{sc.value}</p>
            </div>
          ))}
        </div>

        <blockquote className="rounded-2xl border border-[var(--accent)]/30 bg-[var(--accent-soft)]/35 p-5 sm:p-6 font-display text-lg font-bold italic text-[var(--text-primary)] leading-snug">
          “{article.pullQuote}”
        </blockquote>

        <div className="space-y-4 text-[15px] leading-relaxed text-[var(--text-secondary)] max-w-3xl">
          {article.paragraphs.map((p, idx) => (
            <p key={idx}>{p}</p>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-4 border-t border-[var(--border-subtle)]">
          {article.tags.map((tg) => (
            <span key={tg} className="rounded-full bg-[var(--bg-elevated)] px-3 py-1 text-xs font-medium text-[var(--text-muted)]">
              {tg}
            </span>
          ))}
          <button
            type="button"
            onClick={() => navigate(`/sport/${article.sportId}`)}
            className="ml-auto text-xs font-bold text-[var(--accent)] hover:underline"
          >
            Explore {sport?.name} →
          </button>
        </div>
      </article>

      <aside className="space-y-5">
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
          <h3 className="font-display text-xs font-bold uppercase tracking-wider mb-3">Related Stories</h3>
          <div className="divide-y divide-[var(--border-subtle)]">
            {related.map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => navigate(`/news/${r.id}`)}
                className="w-full py-3 first:pt-1 last:pb-1 text-left group"
              >
                <p className="text-xs font-semibold group-hover:text-[var(--accent)] leading-snug">{r.title}</p>
                <p className="mt-1 text-[10.5px] text-[var(--text-muted)]">{r.category} · {r.readTime}</p>
              </button>
            ))}
          </div>
        </div>
      </aside>
    </div>
  );
};
