// ============================================
// AGIP Shared Types
// ============================================

/** All intelligence event categories */
export type EventCategory =
    | 'conflict'
    | 'military_base'
    | 'nuclear_site'
    | 'sanctions'
    | 'weather'
    | 'economic'
    | 'cyber_incident'
    | 'natural_disaster'
    | 'infrastructure_outage'
    | 'maritime_chokepoint'
    | 'aviation_incident'
    | 'supply_chain'
    | 'terror_alert'
    | 'satellite_observation';

/** Severity levels 1-5 */
export type SeverityLevel = 1 | 2 | 3 | 4 | 5;

/** GeoJSON Point */
export interface GeoPoint {
    type: 'Point';
    coordinates: [number, number]; // [lng, lat]
}

/** Core intelligence event */
export interface IntelEvent {
    id: string;
    title: string;
    description: string;
    category: EventCategory;
    location: GeoPoint;
    country: string;
    region: string;
    timestamp: string; // ISO 8601
    severity: SeverityLevel;
    confidence: number; // 0.0 - 1.0
    source: string;
    tags: string[];
    metadata?: Record<string, unknown>;
}

/** Map layer configuration */
export interface MapLayer {
    id: string;
    name: string;
    category: EventCategory;
    icon: string;
    color: string;
    visible: boolean;
    opacity: number;
}

/** Risk score for a region/country */
export interface RiskScore {
    country: string;
    region: string;
    overallRisk: number; // 0-100
    conflictRisk: number;
    economicRisk: number;
    cyberRisk: number;
    naturalDisasterRisk: number;
    trend: 'increasing' | 'stable' | 'decreasing';
    lastUpdated: string;
}

/** Analytics summary */
export interface AnalyticsSummary {
    totalEvents: number;
    activeConflicts: number;
    criticalAlerts: number;
    globalStabilityScore: number; // 0-100
    categoryCounts: Record<EventCategory, number>;
    severityDistribution: Record<string, number>;
    topCountries: { country: string; count: number }[];
    recentTrends: TrendDataPoint[];
}

/** Trend data point for charts */
export interface TrendDataPoint {
    date: string;
    count: number;
    category?: EventCategory;
    severity?: number;
}

/** Filter state for querying events */
export interface EventFilter {
    categories?: EventCategory[];
    severityMin?: SeverityLevel;
    severityMax?: SeverityLevel;
    dateFrom?: string;
    dateTo?: string;
    search?: string;
    bbox?: [number, number, number, number]; // [west, south, east, north]
    country?: string;
}

/** WebSocket message types */
export type WSMessageType = 'event_new' | 'event_update' | 'alert' | 'heartbeat';

export interface WSMessage {
    type: WSMessageType;
    payload: IntelEvent | { message: string };
    timestamp: string;
}

/** User roles */
export type UserRole = 'admin' | 'analyst' | 'viewer';

/** API response wrapper */
export interface ApiResponse<T> {
    success: boolean;
    data: T;
    meta?: {
        total: number;
        page: number;
        pageSize: number;
    };
}
