// ============================================
// AGIP Shared Constants
// ============================================

import type { EventCategory, MapLayer } from './types';

/** Category display configuration */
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

/** All event categories */
export const ALL_CATEGORIES: EventCategory[] = Object.keys(CATEGORY_CONFIG) as EventCategory[];

/** Severity labels */
export const SEVERITY_LABELS: Record<number, string> = {
    1: 'Low',
    2: 'Moderate',
    3: 'Elevated',
    4: 'High',
    5: 'Critical',
};

/** Severity colors */
export const SEVERITY_COLORS: Record<number, string> = {
    1: '#00ff88',
    2: '#88ff00',
    3: '#ffb800',
    4: '#ff6600',
    5: '#ff3344',
};

/** Default map layers */
export const DEFAULT_LAYERS: MapLayer[] = ALL_CATEGORIES.map((cat) => ({
    id: cat,
    name: CATEGORY_CONFIG[cat].label,
    category: cat,
    icon: CATEGORY_CONFIG[cat].icon,
    color: CATEGORY_CONFIG[cat].color,
    visible: true,
    opacity: 0.85,
}));

/** Map style constants */
export const MAP_STYLES = {
    DARK: 'mapbox://styles/mapbox/dark-v11',
    SATELLITE: 'mapbox://styles/mapbox/satellite-streets-v12',
    NAVIGATION_DARK: 'mapbox://styles/mapbox/navigation-night-v1',
};

/** API Constants */
export const API_DEFAULTS = {
    PAGE_SIZE: 50,
    MAX_PAGE_SIZE: 200,
    WS_HEARTBEAT_INTERVAL: 30000,
    EVENT_BROADCAST_INTERVAL: 5000,
};
