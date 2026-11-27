import { QueryClientProvider } from '@tanstack/react-query';
import { HeadContent, Outlet, Scripts, createRootRouteWithContext } from '@tanstack/react-router';
import { Toaster } from '@yusufceng1z/ding-react';
import { MotionConfig } from 'motion/react';
import { useEffect, type ReactNode } from 'react';
import { AppShell } from '@components/AppShell';
import { configureToastSprings } from '@config/motion';
import type { RouterContext } from '@lib/routerContext';
import { THEME_BOOT_SCRIPT, useThemePreference } from '@lib/theme';
import appCss from '@styles/app.css?url';

type RootDocumentProps = { children: ReactNode };

const RootDocument = (props: RootDocumentProps) => (
    // `data-theme` is set by the boot script before React hydrates, so React must not complain that it differs.
    <html
        lang={'en'}
        suppressHydrationWarning
    >
        <head>
            {/* Runs before the first paint: a stored dark theme must not flash light. */}
            <script dangerouslySetInnerHTML={{ __html: THEME_BOOT_SCRIPT }} />
            <HeadContent />
        </head>
        <body>
            {props.children}
            <Scripts />
        </body>
    </html>
);

const RootComponent = () => {
    const context = Route.useRouteContext();
    const theme = useThemePreference();
    useEffect(configureToastSprings, []);
    return (
        <QueryClientProvider client={context.queryClient}>
            {/* Under prefers-reduced-motion, motion drops transform and layout animations and keeps the fades. */}
            <MotionConfig reducedMotion={'user'}>
                <AppShell>
                    <Outlet />
                </AppShell>
            </MotionConfig>
            <Toaster
                position={'top-center'}
                theme={theme}
            />
        </QueryClientProvider>
    );
};

export const Route = createRootRouteWithContext<RouterContext>()({
    head: () => ({
        meta: [
            { charSet: 'utf-8' },
            { name: 'viewport', content: 'width=device-width, initial-scale=1, viewport-fit=cover' },
            { name: 'theme-color', content: '#f2f1ef', media: '(prefers-color-scheme: light)' },
            { name: 'theme-color', content: '#0a0a0b', media: '(prefers-color-scheme: dark)' },
            { title: 'halir' },
        ],
        links: [
            { rel: 'stylesheet', href: appCss },
            { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' },
        ],
    }),
    shellComponent: RootDocument,
    component: RootComponent,
});
