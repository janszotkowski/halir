import { createFileRoute } from '@tanstack/react-router';
import { ChartPie } from 'lucide-react';
import { EmptyState } from '@components/EmptyState';
import { Page } from '@components/Page';

const ReportsPage = () => (
    <Page title={'Reports'}>
        <EmptyState
            icon={ChartPie}
            title={'No reports yet'}
            description={'Cash flow and the expense breakdown arrive with M6.'}
        />
    </Page>
);

export const Route = createFileRoute('/reports')({
    component: ReportsPage,
});
