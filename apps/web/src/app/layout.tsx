import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
    title: 'AGIP — AI Global Intelligence Platform',
    description: 'Real-time global intelligence monitoring, geospatial analysis, and threat assessment platform',
    keywords: ['intelligence', 'monitoring', 'geospatial', 'OSINT', 'threat assessment'],
};

export default function RootLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <html lang="en" className="dark">
            <head>
                <link rel="preconnect" href="https://fonts.googleapis.com" />
                <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
                <link
                    href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=JetBrains+Mono:wght@300;400;500;600;700&display=swap"
                    rel="stylesheet"
                />
                <link
                    href="https://unpkg.com/maplibre-gl@4.7.1/dist/maplibre-gl.css"
                    rel="stylesheet"
                />
            </head>
            <body className="bg-agip-bg text-slate-200 font-sans antialiased">
                {children}
            </body>
        </html>
    );
}
