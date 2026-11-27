import { Link } from '@tanstack/react-router';
import { SearchX } from 'lucide-react';
import { EmptyState } from '@components/EmptyState';
import { buttonVariants } from '@components/ui/button';

/** Shown inside the shell for an address the app does not have. */
export const NotFound = () => (
    <EmptyState
        icon={SearchX}
        title={'Page not found'}
        description={'This address does not exist.'}
        action={
            <Link
                to={'/'}
                className={buttonVariants({ variant: 'outline', size: 'xs' })}
            >
                Go to overview
            </Link>
        }
    />
);
