'use client';

// ============================================
// AGIP — News Intelligence Feed
// ============================================

import { useEffect, useState } from 'react';
import { CATEGORY_CONFIG, SEVERITY_COLORS } from '@/types';
import type { EventCategory } from '@/types';

interface NewsItem {
    id: string;
    title: string;
    summary: string;
    source: string;
    category: string;
    region: string;
    timestamp: string;
    severity: number;
    tags: string[];
}

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

function timeAgo(timestamp: string): string {
    const seconds = Math.floor((Date.now() - new Date(timestamp).getTime()) / 1000);
    if (seconds < 60) return `${seconds}s ago`;
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
    return `${Math.floor(seconds / 86400)}d ago`;
}

function NewsCard({ item }: { item: NewsItem }) {
    const config = CATEGORY_CONFIG[item.category as EventCategory];
    const sevColor = SEVERITY_COLORS[item.severity] || '#fff';

    return (
        <div className="px-4 py-3 border-b border-agip-border hover:bg-white/[0.02] transition-all group">
            {/* Category + Source header */}
            <div className="flex items-center gap-2 mb-1.5">
                <span className="text-xs">{config?.icon || '📰'}</span>
                <span
                    className="text-[10px] font-mono uppercase tracking-wide"
                    style={{ color: config?.color || '#94a3b8' }}
                >
                    {config?.label || item.category}
                </span>
                <span className="ml-auto text-[9px] font-mono text-slate-500">
                    {item.source}
                </span>
            </div>

            {/* Title */}
            <h4 className="text-xs font-semibold text-slate-200 group-hover:text-white leading-relaxed mb-1.5">
                {item.title}
            </h4>

            {/* Summary */}
            <p className="text-[11px] text-slate-400 leading-relaxed mb-2 line-clamp-2">
                {item.summary}
            </p>

            {/* Meta row */}
            <div className="flex items-center gap-3 text-[10px] text-slate-500">
                <span className="flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: sevColor }} />
                    Sev {item.severity}
                </span>
                <span>🌍 {item.region}</span>
                <span className="ml-auto">{timeAgo(item.timestamp)}</span>
            </div>

            {/* Tags */}
            {item.tags.length > 0 && (
                <div className="flex flex-wrap gap-1 mt-2">
                    {item.tags.slice(0, 4).map((tag) => (
                        <span
                            key={tag}
                            className="text-[9px] font-mono px-1.5 py-0.5 bg-white/5 text-slate-500 border border-white/[0.06] rounded"
                        >
                            #{tag}
                        </span>
                    ))}
                </div>
            )}
        </div>
    );
}

export default function NewsFeed() {
    const [newsItems, setNewsItems] = useState<NewsItem[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function fetchNews() {
            try {
                const res = await fetch(`${API_URL}/api/news/feed`);
                const json = await res.json();
                if (json.success) {
                    setNewsItems(json.data);
                }
            } catch (err) {
                console.error('Failed to fetch news feed:', err);
            } finally {
                setLoading(false);
            }
        }
        fetchNews();

        // Refresh every 60 seconds
        const interval = setInterval(fetchNews, 60000);
        return () => clearInterval(interval);
    }, []);

    return (
        <div className="flex flex-col h-full">
            {/* Header */}
            <div className="px-4 py-3 border-b border-agip-border flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <div className="status-indicator bg-agip-amber" />
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">
                        Intelligence News
                    </h3>
                </div>
                <span className="text-[10px] font-mono text-slate-500">
                    {newsItems.length} items
                </span>
            </div>

            {/* Breaking news banner */}
            {newsItems.length > 0 && newsItems[0].severity >= 5 && (
                <div className="px-4 py-2 bg-agip-red/[0.08] border-b border-agip-red/20">
                    <div className="flex items-center gap-2">
                        <span className="text-[9px] font-mono px-1.5 py-0.5 bg-agip-red/25 text-agip-red rounded animate-pulse-glow font-bold">
                            BREAKING
                        </span>
                        <span className="text-[11px] text-agip-red font-medium truncate">
                            {newsItems[0].title}
                        </span>
                    </div>
                </div>
            )}

            {/* News list */}
            <div className="flex-1 overflow-y-auto">
                {loading ? (
                    <div className="flex flex-col items-center justify-center h-40 text-slate-500">
                        <div className="w-8 h-8 border-2 border-agip-amber/30 border-t-agip-amber rounded-full animate-spin mb-3" />
                        <span className="text-[10px] font-mono">LOADING INTELLIGENCE FEED...</span>
                    </div>
                ) : (
                    newsItems.map((item) => (
                        <NewsCard key={item.id} item={item} />
                    ))
                )}

                {!loading && newsItems.length === 0 && (
                    <div className="flex flex-col items-center justify-center h-40 text-slate-500">
                        <span className="text-3xl mb-2">📰</span>
                        <span className="text-xs">No intelligence reports available</span>
                    </div>
                )}
            </div>
        </div>
    );
}
