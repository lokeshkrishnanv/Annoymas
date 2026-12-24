import { lazy, type ComponentType, type LazyExoticComponent } from 'react';
import type { PageId } from './data/chapters';

/* PageId to lazily loaded route component (each room is a default export). */
export const ROUTES: Record<PageId, LazyExoticComponent<ComponentType>> = {
  home: lazy(() => import('./rooms/home/Route')),
  wishes: lazy(() => import('./rooms/wishes/Route')),
  games: lazy(() => import('./rooms/arcade/Route')),
  shop: lazy(() => import('./rooms/shop/Route')),
  office: lazy(() => import('./rooms/office/Route')),
  advent: lazy(() => import('./rooms/advent/Route')),
  leaderboard: lazy(() => import('./rooms/records/Route')),
  about: lazy(() => import('./rooms/colophon/Route')),
  finale: lazy(() => import('./rooms/finale/Route')),
};
