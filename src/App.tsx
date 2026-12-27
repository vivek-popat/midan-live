import { useEffect, useState } from 'react';
import { AppProvider } from './context/AppContext';
import { parseHashRoute, type ParsedRoute } from './utils/router';
import { AppShell } from './components/layout/AppShell';
import { ToastStack } from './components/common/SharedUI';
import { AuthModal, OnboardingModal, SearchPaletteModal } from './components/overlays/Overlays';
import { HomePage } from './pages/HomePage';
import { LivePage } from './pages/LivePage';
import { MultiViewPage } from './pages/MultiViewPage';
import { MatchPage } from './pages/MatchPage';
import { SchedulePage } from './pages/SchedulePage';
import { NewsArticlePage, NewsPage } from './pages/NewsPage';
import { StatsPage } from './pages/StatsPage';
import { TransfersPage } from './pages/TransfersPage';
import {
  CompetitionDetailPage,
  CompetitionsPage,
  PlayerPage,
  SportCatalogPage,
  TeamPage,
} from './pages/CompetitionsAndEntities';
import { ChannelPage, CommunityPage, HeritagePage } from './pages/HeritageAndCommunity';
import { GoLivePage } from './pages/GoLivePage';
import { SearchPage } from './pages/SearchPage';
import { PlansPage, ProfilePage, SettingsPage } from './pages/ProfileSettingsPlans';

function AppRouter() {
  const [route, setRoute] = useState<ParsedRoute>(() => parseHashRoute(window.location.hash));

  useEffect(() => {
    const onHashChange = () => {
      setRoute(parseHashRoute(window.location.hash));
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const renderPage = () => {
    switch (route.name) {
      case 'home':
        return <HomePage queryLeague={route.query.league} />;
      case 'live':
        return <LivePage querySport={route.query.sport} queryLeague={route.query.league} />;
      case 'multiview':
        return <MultiViewPage />;
      case 'match':
        return <MatchPage matchId={route.id} />;
      case 'schedule':
        return <SchedulePage />;
      case 'news':
        return <NewsPage />;
      case 'article':
        return <NewsArticlePage articleId={route.id} />;
      case 'stats':
        return <StatsPage />;
      case 'transfers':
        return <TransfersPage />;
      case 'competitions':
        return <CompetitionsPage />;
      case 'competition':
        return <CompetitionDetailPage leagueId={route.id} />;
      case 'team':
        return <TeamPage teamId={route.id} />;
      case 'player':
        return <PlayerPage playerId={route.id} />;
      case 'sport':
        return <SportCatalogPage sportId={route.id} />;
      case 'heritage':
        return <HeritagePage />;
      case 'community':
        return <CommunityPage />;
      case 'channel':
        return <ChannelPage channelId={route.id} />;
      case 'go-live':
        return <GoLivePage />;
      case 'search':
        return <SearchPage />;
      case 'profile':
        return <ProfilePage />;
      case 'settings':
        return <SettingsPage />;
      case 'plans':
        return <PlansPage />;
      default:
        return <HomePage />;
    }
  };

  return (
    <AppShell route={route}>
      {renderPage()}
      <SearchPaletteModal />
      <AuthModal />
      <OnboardingModal />
      <ToastStack />
    </AppShell>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppRouter />
    </AppProvider>
  );
}
