export type RouteName =
  | 'home'
  | 'live'
  | 'match'
  | 'schedule'
  | 'news'
  | 'article'
  | 'stats'
  | 'transfers'
  | 'competitions'
  | 'competition'
  | 'team'
  | 'player'
  | 'sport'
  | 'heritage'
  | 'community'
  | 'go-live'
  | 'channel'
  | 'search'
  | 'profile'
  | 'settings'
  | 'plans'
  | 'multiview';

export interface ParsedRoute {
  name: RouteName;
  id?: string;
  query: Record<string, string>;
}

export function parseHashRoute(rawHash: string): ParsedRoute {
  const cleaned = rawHash.replace(/^#\/?/, '').trim();
  const [pathPart, queryPart] = cleaned.split('?');
  const query: Record<string, string> = {};
  if (queryPart) {
    new URLSearchParams(queryPart).forEach((v, k) => {
      query[k] = v;
    });
  }

  const segments = (pathPart || '').split('/').filter(Boolean);
  const head = segments[0] || '';
  const id = segments[1] ? decodeURIComponent(segments[1]) : undefined;

  switch (head) {
    case '':
    case 'home':
      return { name: 'home', query };
    case 'live':
      return { name: 'live', query };
    case 'match':
      return { name: 'match', id, query };
    case 'schedule':
      return { name: 'schedule', query };
    case 'news':
      return id ? { name: 'article', id, query } : { name: 'news', query };
    case 'stats':
      return { name: 'stats', query };
    case 'transfers':
      return { name: 'transfers', query };
    case 'competitions':
      return id ? { name: 'competition', id, query } : { name: 'competitions', query };
    case 'competition':
      return { name: 'competition', id, query };
    case 'team':
      return { name: 'team', id, query };
    case 'player':
      return { name: 'player', id, query };
    case 'sport':
      return { name: 'sport', id, query };
    case 'heritage':
      return { name: 'heritage', query };
    case 'community':
      return { name: 'community', query };
    case 'go-live':
      return { name: 'go-live', query };
    case 'channel':
      return { name: 'channel', id, query };
    case 'search':
      return { name: 'search', query };
    case 'profile':
      return { name: 'profile', query };
    case 'settings':
      return { name: 'settings', query };
    case 'plans':
      return { name: 'plans', query };
    case 'multiview':
      return { name: 'multiview', query };
    default:
      return { name: 'home', query };
  }
}

export function navigate(path: string): void {
  const normalized = path.startsWith('#') ? path : `#${path.startsWith('/') ? path : '/' + path}`;
  if (window.location.hash !== normalized) {
    window.location.hash = normalized;
  } else {
    window.dispatchEvent(new HashChangeEvent('hashchange'));
  }
}
