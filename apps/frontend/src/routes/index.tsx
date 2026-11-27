import { createFileRoute } from '@tanstack/react-router';
import { Wallet } from 'lucide-react';
import { EmptyState } from '@components/EmptyState';
import { Page } from '@components/Page';

const Overview = () => (
    <Page title={'Overview'}>
        <EmptyState
            icon={Wallet}
            title={'No accounts yet'}
            description={'Accounts, transactions and reports arrive with the ledger (M4).'}
        />
    </Page>
);

export const Route = createFileRoute('/')({
    component: Overview,
});
