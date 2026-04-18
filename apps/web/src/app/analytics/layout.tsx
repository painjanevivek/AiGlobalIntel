import type { Metadata } from 'next';

export const metadata: Metadata = {
    title: 'Analytics — AGIP Intelligence Platform',
    description: 'Global intelligence analytics dashboard with risk trends, country indexes, and threat matrices.',
};

export default function AnalyticsLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return <>{children}</>;
}
