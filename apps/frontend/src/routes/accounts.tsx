import { createFileRoute } from '@tanstack/react-router';
import { WalletCards } from 'lucide-react';
import { EmptyState } from '@components/EmptyState';
import { Page } from '@components/Page';

const AccountsPage = () => (
    <Page title={'Accounts'}>
        <EmptyState
            icon={WalletCards}
            title={'No accounts yet'}
            description={'Checking, savings and credit accounts arrive with the ledger (M4).'}
        />
    </Page>
);

export const Route = createFileRoute('/accounts')({
    component: AccountsPage,
});
