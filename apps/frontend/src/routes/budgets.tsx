import { createFileRoute } from '@tanstack/react-router';
import { PiggyBank } from 'lucide-react';
import { EmptyState } from '@components/EmptyState';
import { Page } from '@components/Page';

const BudgetsPage = () => (
    <Page title={'Budgets'}>
        <EmptyState
            icon={PiggyBank}
            title={'No budgets yet'}
            description={'Monthly limits per category arrive with the rules and reports (M6).'}
        />
    </Page>
);

export const Route = createFileRoute('/budgets')({
    component: BudgetsPage,
});
