// ============================================
// AGIP — Frontend Types
// ============================================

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

export type SeverityLevel = 1 | 2 | 3 | 4 | 5;

export interface GeoPoint {
    type: 'Point';
    coordinates: [number, number];
}

export interface IntelEvent {
    id: string;
    title: string;
    description: string;
    category: EventCategory;
    location: GeoPoint;
    country: string;
    region: string;
    timestamp: string;
    severity: SeverityLevel;
    confidence: number;
    source: string;
    tags: string[];
    metadata?: Record<string, unknown>;
}

export interface MapLayer {
    id: string;
    name: string;
    category: EventCategory;
    icon: string;
    color: string;
    visible: boolean;
    opacity: number;
}

export interface AnalyticsSummary {
    totalEvents: number;
    activeConflicts: number;
    criticalAlerts: number;
    globalStabilityScore: number;
    categoryCounts: Record<string, number>;
    severityDistribution: Record<string, number>;
    topCountries: { country: string; count: number }[];
}

export interface TrendDataPoint {
    date: string;
    count: number;
    critical: number;
}

export const CATEGORY_CONFIG: Record<EventCategory, { label: string; icon: string; color: string }> = {
    conflict: { label: 'Conflicts', icon: '⚔️', color: '#ff3344' },
    military_base: { label: 'Military Bases', icon: '🏛️', color: '#ff6b35' },
    nuclear_site: { label: 'Nuclear Facilities', icon: '☢️', color: '#ff00ff' },
    sanctions: { label: 'Sanctions', icon: '🚫', color: '#ff8800' },
    weather: { label: 'Weather Systems', icon: '🌀', color: '#4488ff' },
    economic: { label: 'Economic Indicators', icon: '📊', color: '#ffb800' },
    cyber_incident: { label: 'Cyber Incidents', icon: '🔒', color: '#00ff88' },
    natural_disaster: { label: 'Natural Disasters', icon: '🌋', color: '#ff4444' },
    infrastructure_outage: { label: 'Infrastructure Outages', icon: '⚡', color: '#ff6600' },
    maritime_chokepoint: { label: 'Maritime Chokepoints', icon: '🚢', color: '#0088ff' },
    aviation_incident: { label: 'Aviation Incidents', icon: '✈️', color: '#8844ff' },
    supply_chain: { label: 'Supply Chain', icon: '📦', color: '#ff9900' },
    terror_alert: { label: 'Terror Alerts', icon: '⚠️', color: '#ff0044' },
    satellite_observation: { label: 'Satellite Observations', icon: '🛰️', color: '#00ccff' },
};

export const SEVERITY_LABELS: Record<number, string> = {
    1: 'Low',
    2: 'Moderate',
    3: 'Elevated',
    4: 'High',
    5: 'Critical',
};

export const SEVERITY_COLORS: Record<number, string> = {
    1: '#00ff88',
    2: '#88ff00',
    3: '#ffb800',
    4: '#ff6600',
    5: '#ff3344',
};

export const ALL_CATEGORIES: EventCategory[] = Object.keys(CATEGORY_CONFIG) as EventCategory[];
