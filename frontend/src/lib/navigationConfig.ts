export type NavGroupId = 'speaking' | 'writing';

export interface NavRouteItem {
  id: string;
  name: string;
  path: string;
  group: NavGroupId;
  matchPaths?: string[];
  hasReminderDot?: boolean;
}

export interface NavGroupSection {
  id: NavGroupId;
  label: string;
  items: NavRouteItem[];
}

export const MERGED_GROWTH_PATHS = ['/weekly-growth', '/achievements', '/growth'] as const;

export const NAV_GROUPS: NavGroupSection[] = [
  {
    id: 'speaking',
    label: 'Speaking',
    items: [
      {
        id: 'conversations',
        name: 'Conversations',
        path: '/conversations',
        group: 'speaking',
      },
    ],
  },
  {
    id: 'writing',
    label: 'Writing',
    items: [
      {
        id: 'stories',
        name: 'Stories',
        path: '/stories',
        group: 'writing',
      },
      {
        id: 'articles',
        name: 'Articles',
        path: '/articles',
        group: 'writing',
      },
      {
        id: 'letters',
        name: 'Letters',
        path: '/letters',
        group: 'writing',
      },
      {
        id: 'emails',
        name: 'Emails',
        path: '/emails',
        group: 'writing',
      },
      {
        id: 'growth-achievements',
        name: 'Growth & Achievements',
        path: '/weekly-growth',
        group: 'writing',
        matchPaths: [...MERGED_GROWTH_PATHS],
        hasReminderDot: true,
      },
      {
        id: 'write-ups',
        name: 'My Write-Ups',
        path: '/write-ups',
        group: 'writing',
      },
      {
        id: 'vocabulary',
        name: 'Word Bank',
        path: '/vocabulary',
        group: 'writing',
      },
    ],
  },
];

export function isNavItemActive(pathname: string, item: Pick<NavRouteItem, 'path' | 'matchPaths'>): boolean {
  const candidates = item.matchPaths && item.matchPaths.length > 0 ? item.matchPaths : [item.path];
  return candidates.some((candidate) => pathname === candidate || pathname.startsWith(`${candidate}/`));
}
