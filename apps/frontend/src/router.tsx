import { QueryClient } from '@tanstack/react-query';
import { createRouter } from '@tanstack/react-router';
import { NotFound } from '@components/NotFound';
import type { RouterContext } from '@lib/routerContext';
import { routeTree } from './routeTree.gen';

export const getRouter = () => {
    const queryClient = new QueryClient({
        // Self-hosted, one user: nobody else changes the data, so a short freshness window is plenty. The server may
        // be on this machine, so being offline must not pause anything.
        defaultOptions: { queries: { staleTime: 10_000, networkMode: 'always' }, mutations: { networkMode: 'always' } },
    });
    return createRouter({
        routeTree,
        context: { queryClient } satisfies RouterContext,
        defaultNotFoundComponent: NotFound,
        defaultPreload: 'intent',
        // The query cache decides freshness; the router must not keep its own copy on top of it.
        defaultPreloadStaleTime: 0,
        scrollRestoration: true,
    });
};
