import { createFileRoute } from '@tanstack/react-router';
import { ArrowLeftRight } from 'lucide-react';
import { EmptyState } from '@components/EmptyState';
import { Page } from '@components/Page';

const TransactionsPage = () => (
    <Page title={'Transactions'}>
        <EmptyState
            icon={ArrowLeftRight}
            title={'No transactions yet'}
            description={'Manual entry arrives with the ledger (M4), bank statement import with M5.'}
        />
    </Page>
);

export const Route = createFileRoute('/transactions')({
    component: TransactionsPage,
});
