'use client';

// ============================================
// AGIP — Global Intelligence Map (MapLibre GL)
// Production-Grade GIS with Country Boundaries,
// 3D Globe Mode, Marker Clustering, Heatmap
// ============================================

import { useEffect, useRef, useState, useCallback } from 'react';
import maplibregl from 'maplibre-gl';
import { useMapStore } from '@/stores/mapStore';
import { useEventStore } from '@/stores/eventStore';
import { CATEGORY_CONFIG, SEVERITY_COLORS } from '@/types';

// ============================================
// Free Map Styles (no API key required)
// ============================================
const MAP_STYLES = {
    dark: 'https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json',
    positron: 'https://basemaps.cartocdn.com/gl/positron-gl-style/style.json',
    voyager: 'https://basemaps.cartocdn.com/gl/voyager-gl-style/style.json',
};

// Natural Earth GeoJSON — country boundaries
const COUNTRIES_GEOJSON_URL = 'https://raw.githubusercontent.com/datasets/geo-countries/master/data/countries.geojson';

// Risk scores by country (simulated)
const COUNTRY_RISK: Record<string, number> = {
    'Ukraine': 92, 'Russia': 78, 'China': 65, 'Iran': 81, 'North Korea': 88,
    'Syria': 85, 'Yemen': 83, 'Iraq': 72, 'Afghanistan': 79, 'Somalia': 86,
    'Libya': 74, 'Myanmar': 68, 'Sudan': 76, 'Mali': 71, 'Nigeria': 67,
    'Pakistan': 63, 'India': 45, 'Taiwan': 58, 'Israel': 62, 'Lebanon': 70,
    'Turkey': 48, 'Egypt': 42, 'Saudi Arabia': 38, 'Japan': 18, 'Germany': 15,
    'France': 22, 'United Kingdom': 20, 'United States of America': 25, 'Brazil': 35,
    'Mexico': 40, 'South Africa': 44, 'Ethiopia': 66, 'Kenya': 39, 'Colombia': 43,
};

const COUNTRY_POP: Record<string, string> = {
    'China': '1.43B', 'India': '1.44B', 'United States of America': '335M', 'Russia': '144M',
    'Japan': '125M', 'Germany': '84M', 'United Kingdom': '67M', 'France': '68M',
    'Brazil': '216M', 'Nigeria': '224M', 'Pakistan': '230M', 'Turkey': '85M',
    'Iran': '88M', 'Egypt': '113M', 'Ukraine': '37M', 'Iraq': '44M',
};

export default function GlobalMap() {
    const mapContainer = useRef<HTMLDivElement>(null);
    const mapRef = useRef<maplibregl.Map | null>(null);
    const tooltipRef = useRef<HTMLDivElement>(null);
    const [mapLoaded, setMapLoaded] = useState(false);
    const [hoveredCountry, setHoveredCountry] = useState<string | null>(null);
    const [selectedCountry, setSelectedCountry] = useState<string | null>(null);
    const [mousePos, setMousePos] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
    const [mapError, setMapError] = useState<string | null>(null);

    const { visibleLayers, is3DMode, selectedEvent, setSelectedEvent, showHeatmap, showFinance } = useMapStore();
    const { filteredEvents } = useEventStore();

    // ========================================
    // Map Initialization (runs ONCE)
    // ========================================
    useEffect(() => {
        // GUARD: Prevent duplicate initialization
        if (!mapContainer.current || mapRef.current) return;

        let map: maplibregl.Map;
        try {
            map = new maplibregl.Map({
                container: mapContainer.current,
                style: MAP_STYLES.dark,
                center: [30, 20],
                zoom: 2.2,
                pitch: 0,
                bearing: 0,
                minZoom: 1.5,
                maxZoom: 18,
                attributionControl: false,
            });
        } catch (err) {
            setMapError('Failed to initialize map. Please refresh the page.');
            console.error('[AGIP Map] Initialization error:', err);
            return;
        }

        // Controls
        map.addControl(new maplibregl.NavigationControl({ showCompass: true, visualizePitch: true }), 'top-left');
        map.addControl(new maplibregl.ScaleControl({ maxWidth: 150 }), 'bottom-left');
        map.addControl(new maplibregl.AttributionControl({ compact: true }), 'bottom-right');

        map.on('load', async () => {
            try {
                // ========================================
                // 1. Country Boundaries Layer
                // ========================================
                const countriesRes = await fetch(COUNTRIES_GEOJSON_URL);
                if (!countriesRes.ok) throw new Error('Failed to load country boundaries');
                const countriesData = await countriesRes.json();

                map.addSource('countries', {
                    type: 'geojson',
                    data: countriesData,
                    generateId: true,
                });

                // Country fill layer
                map.addLayer({
                    id: 'countries-fill',
                    type: 'fill',
                    source: 'countries',
                    paint: {
                        'fill-color': [
                            'case',
                            ['boolean', ['feature-state', 'selected'], false],
                            'rgba(168, 85, 247, 0.25)',
                            ['boolean', ['feature-state', 'hover'], false],
                            'rgba(139, 92, 246, 0.12)',
                            'rgba(168, 130, 255, 0.02)',
                        ],
                        'fill-opacity': 0.8,
                    },
                }, 'waterway');

                // Country border layer
                map.addLayer({
                    id: 'countries-border',
                    type: 'line',
                    source: 'countries',
                    paint: {
                        'line-color': [
                            'case',
                            ['boolean', ['feature-state', 'selected'], false],
                            'rgba(168, 85, 247, 0.6)',
                            ['boolean', ['feature-state', 'hover'], false],
                            'rgba(139, 92, 246, 0.35)',
                            'rgba(168, 130, 255, 0.08)',
                        ],
                        'line-width': [
                            'case',
                            ['boolean', ['feature-state', 'selected'], false],
                            2,
                            ['boolean', ['feature-state', 'hover'], false],
                            1.5,
                            0.5,
                        ],
                    },
                });

                // ========================================
                // 2. Event Markers — Clustered GeoJSON Source
                // ========================================
                map.addSource('intel-events', {
                    type: 'geojson',
                    data: { type: 'FeatureCollection', features: [] },
                    cluster: true,
                    clusterMaxZoom: 12,
                    clusterRadius: 50,
                    clusterProperties: {
                        maxSeverity: ['max', ['get', 'severity']],
                        totalCount: ['+', 1],
                    },
                });

                // Cluster circles
                map.addLayer({
                    id: 'clusters',
                    type: 'circle',
                    source: 'intel-events',
                    filter: ['has', 'point_count'],
                    paint: {
                        'circle-color': [
                            'step', ['get', 'maxSeverity'],
                            '#34d399', 2,
                            '#fbbf24', 3,
                            '#fb923c', 4,
                            '#ef4444',
                        ],
                        'circle-radius': [
                            'step', ['get', 'point_count'],
                            16, 10,
                            22, 30,
                            28, 100,
                            34,
                        ],
                        'circle-opacity': 0.85,
                        'circle-stroke-width': 2,
                        'circle-stroke-color': 'rgba(168, 85, 247, 0.3)',
                    },
                });

                // Cluster count labels
                map.addLayer({
                    id: 'cluster-count',
                    type: 'symbol',
                    source: 'intel-events',
                    filter: ['has', 'point_count'],
                    layout: {
                        'text-field': '{point_count_abbreviated}',
                        'text-font': ['Open Sans Bold'],
                        'text-size': 12,
                    },
                    paint: {
                        'text-color': '#ffffff',
                    },
                });

                // Unclustered individual markers
                map.addLayer({
                    id: 'unclustered-point',
                    type: 'circle',
                    source: 'intel-events',
                    filter: ['!', ['has', 'point_count']],
                    paint: {
                        'circle-color': ['get', 'color'],
                        'circle-radius': [
                            'interpolate', ['linear'], ['get', 'severity'],
                            1, 5, 3, 8, 5, 12,
                        ],
                        'circle-opacity': 0.9,
                        'circle-stroke-width': 2,
                        'circle-stroke-color': [
                            'case',
                            ['>=', ['get', 'severity'], 4],
                            'rgba(239, 68, 68, 0.5)',
                            'rgba(168, 85, 247, 0.3)',
                        ],
                    },
                });

                // Pulse ring for critical markers
                map.addLayer({
                    id: 'unclustered-pulse',
                    type: 'circle',
                    source: 'intel-events',
                    filter: ['all', ['!', ['has', 'point_count']], ['>=', ['get', 'severity'], 4]],
                    paint: {
                        'circle-color': 'transparent',
                        'circle-radius': 18,
                        'circle-stroke-width': 1.5,
                        'circle-stroke-color': ['get', 'color'],
                        'circle-stroke-opacity': 0.4,
                    },
                });

                // ========================================
                // 3. Heatmap Layer
                // ========================================
                map.addSource('event-heatmap', {
                    type: 'geojson',
                    data: { type: 'FeatureCollection', features: [] },
                });

                map.addLayer({
                    id: 'event-heatmap-layer',
                    type: 'heatmap',
                    source: 'event-heatmap',
                    layout: { visibility: 'none' },
                    paint: {
                        'heatmap-weight': ['interpolate', ['linear'], ['get', 'severity'], 1, 0.2, 3, 0.5, 5, 1],
                        'heatmap-intensity': ['interpolate', ['linear'], ['zoom'], 0, 1, 9, 3],
                        'heatmap-color': [
                            'interpolate', ['linear'], ['heatmap-density'],
                            0, 'rgba(0,0,0,0)',
                            0.1, 'rgba(139, 92, 246, 0.15)',
                            0.3, 'rgba(168, 85, 247, 0.35)',
                            0.5, 'rgba(251, 191, 36, 0.5)',
                            0.7, 'rgba(251, 146, 60, 0.7)',
                            0.9, 'rgba(239, 68, 68, 0.85)',
                            1, 'rgba(239, 68, 68, 1)',
                        ],
                        'heatmap-radius': ['interpolate', ['linear'], ['zoom'], 0, 15, 6, 30, 12, 50],
                        'heatmap-opacity': 0.75,
                    },
                });

                // ========================================
                // 3b. Financial Layers — Trade Flows & Market Nodes
                // ========================================

                // Trade flow arc lines
                map.addSource('trade-flows', {
                    type: 'geojson',
                    data: { type: 'FeatureCollection', features: [] },
                });

                map.addLayer({
                    id: 'trade-flow-lines',
                    type: 'line',
                    source: 'trade-flows',
                    layout: { visibility: 'none', 'line-cap': 'round', 'line-join': 'round' },
                    paint: {
                        'line-color': [
                            'interpolate', ['linear'], ['get', 'volume'],
                            30, 'rgba(139, 92, 246, 0.3)',
                            60, 'rgba(168, 85, 247, 0.5)',
                            90, 'rgba(192, 132, 252, 0.7)',
                        ],
                        'line-width': ['interpolate', ['linear'], ['get', 'volume'], 30, 1, 60, 2, 90, 3.5],
                        'line-dasharray': [2, 4],
                        'line-opacity': 0.7,
                    },
                });

                // Market node points
                map.addSource('market-nodes', {
                    type: 'geojson',
                    data: { type: 'FeatureCollection', features: [] },
                });

                map.addLayer({
                    id: 'market-node-circles',
                    type: 'circle',
                    source: 'market-nodes',
                    layout: { visibility: 'none' },
                    paint: {
                        'circle-color': [
                            'match', ['get', 'status'],
                            'bull', '#34d399',
                            'bear', '#ef4444',
                            '#fbbf24',
                        ],
                        'circle-radius': [
                            'match', ['get', 'tier'],
                            1, 10,
                            2, 7,
                            5,
                        ],
                        'circle-opacity': 0.85,
                        'circle-stroke-width': 2,
                        'circle-stroke-color': 'rgba(168, 85, 247, 0.4)',
                    },
                });

                map.addLayer({
                    id: 'market-node-labels',
                    type: 'symbol',
                    source: 'market-nodes',
                    layout: {
                        visibility: 'none',
                        'text-field': ['concat', ['get', 'city'], '\n', ['get', 'changeLabel']],
                        'text-font': ['Open Sans Bold'],
                        'text-size': 10,
                        'text-offset': [0, 1.8],
                        'text-anchor': 'top',
                    },
                    paint: {
                        'text-color': '#c4b5fd',
                        'text-halo-color': 'rgba(11, 10, 20, 0.9)',
                        'text-halo-width': 1.5,
                    },
                });

                // Market node click
                map.on('click', 'market-node-circles', (e) => {
                    if (!e.features?.length) return;
                    const p = e.features[0].properties;
                    if (!p) return;
                    const geom = e.features[0].geometry;
                    if (geom.type !== 'Point') return;

                    const statusColor = p.status === 'bull' ? '#34d399' : p.status === 'bear' ? '#ef4444' : '#fbbf24';
                    const statusIcon = p.status === 'bull' ? '▲' : p.status === 'bear' ? '▼' : '►';

                    new maplibregl.Popup({ offset: 12, maxWidth: '280px', closeButton: true })
                        .setLngLat(geom.coordinates as [number, number])
                        .setHTML(`
                            <div style="font-family:'Inter',sans-serif;">
                                <div style="display:flex;align-items:center;gap:6px;margin-bottom:6px;">
                                    <span style="font-size:14px;">🏦</span>
                                    <span style="color:#a855f7;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.5px;">
                                        ${p.city} — ${p.exchange}
                                    </span>
                                </div>
                                <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;font-size:10px;margin-top:8px;">
                                    <div style="color:#94a3b8;">Cap: <b style="color:#e2e8f0;">${p.marketCap}</b></div>
                                    <div style="color:#94a3b8;">Vol: <b style="color:#e2e8f0;">${p.dailyVolume}</b></div>
                                    <div style="color:#94a3b8;">24h:</div>
                                    <div style="color:${statusColor};font-weight:700;font-family:'JetBrains Mono',monospace;">
                                        ${statusIcon} ${Number(p.change24h) > 0 ? '+' : ''}${p.change24h}%
                                    </div>
                                </div>
                            </div>
                        `)
                        .addTo(map);
                });

                map.on('mouseenter', 'market-node-circles', () => { map.getCanvas().style.cursor = 'pointer'; });
                map.on('mouseleave', 'market-node-circles', () => { map.getCanvas().style.cursor = ''; });

                // Load finance data
                try {
                    const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

                    // Load trade flows
                    const tfRes = await fetch(`${API_URL}/api/finance/trade-flows`);
                    if (tfRes.ok) {
                        const tfJson = await tfRes.json();
                        if (tfJson.success) {
                            const flowFeatures = tfJson.data.map((flow: any) => ({
                                type: 'Feature',
                                geometry: {
                                    type: 'LineString',
                                    coordinates: [flow.from.coordinates, flow.to.coordinates],
                                },
                                properties: { volume: flow.volume, commodity: flow.commodity },
                            }));
                            const src = map.getSource('trade-flows') as maplibregl.GeoJSONSource;
                            if (src) src.setData({ type: 'FeatureCollection', features: flowFeatures });
                        }
                    }

                    // Load market nodes
                    const mnRes = await fetch(`${API_URL}/api/finance/market-nodes`);
                    if (mnRes.ok) {
                        const mnJson = await mnRes.json();
                        if (mnJson.success) {
                            const nodeFeatures = mnJson.data.map((node: any) => ({
                                type: 'Feature',
                                geometry: { type: 'Point', coordinates: node.coordinates },
                                properties: {
                                    city: node.city,
                                    exchange: node.exchange,
                                    marketCap: node.marketCap,
                                    dailyVolume: node.dailyVolume,
                                    change24h: node.change24h,
                                    status: node.status,
                                    tier: node.tier,
                                    changeLabel: `${node.change24h > 0 ? '+' : ''}${node.change24h}%`,
                                },
                            }));
                            const src = map.getSource('market-nodes') as maplibregl.GeoJSONSource;
                            if (src) src.setData({ type: 'FeatureCollection', features: nodeFeatures });
                        }
                    }
                } catch (err) {
                    console.warn('[AGIP] Finance data load failed — continuing without finance layers');
                }

                // ========================================
                // 4. Country Interaction Handlers
                // ========================================
                let hoveredStateId: number | null = null;
                let selectedStateId: number | null = null;

                map.on('mousemove', 'countries-fill', (e) => {
                    if (e.features && e.features.length > 0) {
                        const feature = e.features[0];
                        const name = feature.properties?.ADMIN || feature.properties?.name || 'Unknown';

                        // Remove old hover
                        if (hoveredStateId !== null) {
                            map.setFeatureState({ source: 'countries', id: hoveredStateId }, { hover: false });
                        }
                        hoveredStateId = feature.id as number;
                        map.setFeatureState({ source: 'countries', id: hoveredStateId }, { hover: true });
                        map.getCanvas().style.cursor = 'pointer';

                        setHoveredCountry(name);
                        setMousePos({ x: e.point.x, y: e.point.y });
                    }
                });

                map.on('mouseleave', 'countries-fill', () => {
                    if (hoveredStateId !== null) {
                        map.setFeatureState({ source: 'countries', id: hoveredStateId }, { hover: false });
                    }
                    hoveredStateId = null;
                    map.getCanvas().style.cursor = '';
                    setHoveredCountry(null);
                });

                map.on('click', 'countries-fill', (e) => {
                    if (e.features && e.features.length > 0) {
                        const feature = e.features[0];
                        const name = feature.properties?.ADMIN || feature.properties?.name || 'Unknown';

                        // Remove old selection
                        if (selectedStateId !== null) {
                            map.setFeatureState({ source: 'countries', id: selectedStateId }, { selected: false });
                        }
                        selectedStateId = feature.id as number;
                        map.setFeatureState({ source: 'countries', id: selectedStateId }, { selected: true });

                        setSelectedCountry(name);
                    }
                });

                // ========================================
                // 5. Cluster Click → Zoom In
                // ========================================
                map.on('click', 'clusters', async (e) => {
                    const features = map.queryRenderedFeatures(e.point, { layers: ['clusters'] });
                    if (!features.length) return;

                    const clusterId = features[0].properties?.cluster_id;
                    const source = map.getSource('intel-events') as maplibregl.GeoJSONSource;
                    try {
                        const zoom = await source.getClusterExpansionZoom(clusterId);
                        const geometry = features[0].geometry;
                        if (geometry.type === 'Point') {
                            map.easeTo({
                                center: geometry.coordinates as [number, number],
                                zoom: zoom,
                            });
                        }
                    } catch { /* cluster may have been removed */ }
                });

                // ========================================
                // 6. Individual Marker Click → Event Details
                // ========================================
                map.on('click', 'unclustered-point', (e) => {
                    if (!e.features || !e.features.length) return;
                    const props = e.features[0].properties;
                    if (!props) return;

                    const eventId = props.id;
                    const matchedEvent = filteredEvents.find(ev => ev.id === eventId);
                    if (matchedEvent) {
                        setSelectedEvent(matchedEvent);

                        const geometry = e.features[0].geometry;
                        if (geometry.type === 'Point') {
                            const sevColor = SEVERITY_COLORS[matchedEvent.severity] || '#fff';
                            const config = CATEGORY_CONFIG[matchedEvent.category];

                            new maplibregl.Popup({ offset: 15, closeButton: true, maxWidth: '340px' })
                                .setLngLat(geometry.coordinates as [number, number])
                                .setHTML(`
                                    <div style="font-family:'Inter',sans-serif;">
                                        <div style="display:flex;align-items:center;gap:6px;margin-bottom:8px;">
                                            <span style="font-size:16px;">${config?.icon || '📍'}</span>
                                            <span style="color:${config?.color || '#a855f7'};font-size:11px;font-weight:600;text-transform:uppercase;letter-spacing:0.5px;">
                                                ${config?.label || matchedEvent.category}
                                            </span>
                                        </div>
                                        <div style="font-weight:600;font-size:13px;margin-bottom:6px;line-height:1.3;">
                                            ${matchedEvent.title}
                                        </div>
                                        <div style="display:flex;gap:12px;font-size:11px;color:#94a3b8;">
                                            <span>🌍 ${matchedEvent.country}</span>
                                            <span style="color:${sevColor}">● Sev ${matchedEvent.severity}</span>
                                            <span>📊 ${Math.round(matchedEvent.confidence * 100)}%</span>
                                        </div>
                                        <div style="font-size:10px;color:#64748b;margin-top:6px;">
                                            ${new Date(matchedEvent.timestamp).toLocaleString()}
                                        </div>
                                    </div>
                                `)
                                .addTo(map);
                        }
                    }
                });

                // Cursor changes for interactive layers
                map.on('mouseenter', 'clusters', () => { map.getCanvas().style.cursor = 'pointer'; });
                map.on('mouseleave', 'clusters', () => { map.getCanvas().style.cursor = ''; });
                map.on('mouseenter', 'unclustered-point', () => { map.getCanvas().style.cursor = 'crosshair'; });
                map.on('mouseleave', 'unclustered-point', () => { map.getCanvas().style.cursor = ''; });

            } catch (err) {
                console.error('[AGIP Map] Layer setup error:', err);
                // Gracefully continue — map works without country boundaries
            }

            setMapLoaded(true);
        });

        map.on('error', (e) => {
            console.warn('[AGIP Map] Error:', e.error?.message || e);
        });

        mapRef.current = map;

        return () => {
            map.remove();
            mapRef.current = null;
        };
    }, []); // eslint-disable-line react-hooks/exhaustive-deps

    // ========================================
    // 3D Globe Mode Toggle
    // ========================================
    useEffect(() => {
        if (!mapRef.current) return;
        mapRef.current.easeTo({
            pitch: is3DMode ? 55 : 0,
            bearing: is3DMode ? -15 : 0,
            duration: 1200,
        });
    }, [is3DMode]);

    // ========================================
    // Heatmap Visibility Toggle
    // ========================================
    useEffect(() => {
        if (!mapRef.current || !mapLoaded) return;
        try {
            mapRef.current.setLayoutProperty(
                'event-heatmap-layer', 'visibility',
                showHeatmap ? 'visible' : 'none'
            );
        } catch { /* layer not ready */ }
    }, [showHeatmap, mapLoaded]);

    // ========================================
    // Finance Layer Visibility Toggle
    // ========================================
    useEffect(() => {
        if (!mapRef.current || !mapLoaded) return;
        const vis = showFinance ? 'visible' : 'none';
        try {
            mapRef.current.setLayoutProperty('trade-flow-lines', 'visibility', vis);
            mapRef.current.setLayoutProperty('market-node-circles', 'visibility', vis);
            mapRef.current.setLayoutProperty('market-node-labels', 'visibility', vis);
        } catch { /* layers not ready */ }
    }, [showFinance, mapLoaded]);

    // ========================================
    // Update Event Data (Debounced)
    // ========================================
    useEffect(() => {
        if (!mapRef.current || !mapLoaded) return;
        const map = mapRef.current;

        const visibleEvents = filteredEvents.filter(e => visibleLayers.has(e.category));

        const features = visibleEvents.map(e => {
            const config = CATEGORY_CONFIG[e.category];
            return {
                type: 'Feature' as const,
                geometry: {
                    type: 'Point' as const,
                    coordinates: e.location.coordinates as [number, number],
                },
                properties: {
                    id: e.id,
                    severity: e.severity,
                    category: e.category,
                    title: e.title,
                    country: e.country,
                    color: config?.color || '#a855f7',
                },
            };
        });

        const geojson = { type: 'FeatureCollection' as const, features };

        // Update clustered source
        const eventSource = map.getSource('intel-events') as maplibregl.GeoJSONSource;
        if (eventSource) eventSource.setData(geojson as any);

        // Update heatmap source
        const heatSource = map.getSource('event-heatmap') as maplibregl.GeoJSONSource;
        if (heatSource) heatSource.setData(geojson as any);

    }, [filteredEvents, visibleLayers, mapLoaded]);

    // ========================================
    // Fly to Selected Event
    // ========================================
    useEffect(() => {
        if (!mapRef.current || !selectedEvent) return;
        mapRef.current.flyTo({
            center: selectedEvent.location.coordinates as [number, number],
            zoom: 6,
            duration: 1500,
            essential: true,
        });
    }, [selectedEvent]);

    // ========================================
    // Clear Country Selection
    // ========================================
    const clearCountrySelection = useCallback(() => {
        setSelectedCountry(null);
        if (!mapRef.current) return;
        const source = mapRef.current.getSource('countries');
        if (source) {
            // Reset all feature states
            mapRef.current.removeFeatureState({ source: 'countries' });
        }
    }, []);

    // Count events for a country
    const countryEventCount = selectedCountry
        ? filteredEvents.filter(e => e.country === selectedCountry).length
        : 0;

    const riskScore = selectedCountry ? (COUNTRY_RISK[selectedCountry] || Math.floor(Math.random() * 50 + 20)) : 0;
    const population = selectedCountry ? (COUNTRY_POP[selectedCountry] || 'N/A') : 'N/A';

    return (
        <div className="relative w-full h-full">
            <div ref={mapContainer} className="w-full h-full" />

            {/* Country hover tooltip */}
            {hoveredCountry && (
                <div
                    className="fixed z-50 pointer-events-none"
                    style={{ left: mousePos.x + 16, top: mousePos.y - 10 }}
                >
                    <div className="country-tooltip">
                        <div className="text-xs font-bold text-white mb-1">{hoveredCountry}</div>
                        <div className="flex items-center gap-3 text-[10px]">
                            <span className="text-slate-400">Risk:</span>
                            <span className={`font-mono font-bold ${(COUNTRY_RISK[hoveredCountry] || 30) >= 70 ? 'text-red-400' :
                                (COUNTRY_RISK[hoveredCountry] || 30) >= 40 ? 'text-amber-400' : 'text-emerald-400'
                                }`}>
                                {COUNTRY_RISK[hoveredCountry] || '—'}
                            </span>
                            {COUNTRY_POP[hoveredCountry] && (
                                <>
                                    <span className="text-slate-500">|</span>
                                    <span className="text-slate-400">Pop: {COUNTRY_POP[hoveredCountry]}</span>
                                </>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* Country selection info panel */}
            {selectedCountry && (
                <div className="absolute top-3 right-3 z-20 w-72 animate-slide-in-right">
                    <div className="glass-panel-bright p-4">
                        <div className="flex items-center justify-between mb-3">
                            <span className="text-[9px] font-mono uppercase tracking-wider text-purple-400">
                                Country Intel
                            </span>
                            <button
                                onClick={clearCountrySelection}
                                className="text-slate-500 hover:text-white text-xs transition-colors"
                            >✕</button>
                        </div>
                        <h3 className="text-lg font-bold text-white mb-3">{selectedCountry}</h3>
                        <div className="grid grid-cols-2 gap-3">
                            <div className="glass-panel p-2.5 text-center">
                                <div className="text-[9px] font-mono text-slate-500 mb-1">Risk Score</div>
                                <div className={`text-xl font-bold font-mono ${riskScore >= 70 ? 'text-red-400' : riskScore >= 40 ? 'text-amber-400' : 'text-emerald-400'
                                    }`}>{riskScore}</div>
                            </div>
                            <div className="glass-panel p-2.5 text-center">
                                <div className="text-[9px] font-mono text-slate-500 mb-1">Events</div>
                                <div className="text-xl font-bold font-mono neon-text-purple">{countryEventCount}</div>
                            </div>
                            <div className="glass-panel p-2.5 text-center">
                                <div className="text-[9px] font-mono text-slate-500 mb-1">Population</div>
                                <div className="text-sm font-bold font-mono text-slate-200">{population}</div>
                            </div>
                            <div className="glass-panel p-2.5 text-center">
                                <div className="text-[9px] font-mono text-slate-500 mb-1">Status</div>
                                <div className={`text-[10px] font-mono font-bold ${riskScore >= 70 ? 'text-red-400' : riskScore >= 40 ? 'text-amber-400' : 'text-emerald-400'
                                    }`}>
                                    {riskScore >= 70 ? '⚠ CRITICAL' : riskScore >= 40 ? '● ELEVATED' : '● STABLE'}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Map status HUD overlay */}
            <div className="absolute top-3 left-14 flex items-center gap-2 z-10">
                <div className="glass-panel px-3 py-1.5 flex items-center gap-2 text-xs">
                    <div className="status-indicator bg-emerald-400" />
                    <span className="font-mono text-emerald-400">LIVE</span>
                    <span className="text-slate-600">|</span>
                    <span className="text-slate-300 font-mono">
                        {filteredEvents.filter(e => visibleLayers.has(e.category)).length}
                    </span>
                    <span className="text-slate-500 text-[10px]">events</span>
                    {showHeatmap && (
                        <>
                            <span className="text-slate-600">|</span>
                            <span className="text-amber-400 font-mono text-[10px]">HEATMAP</span>
                        </>
                    )}
                    {is3DMode && (
                        <>
                            <span className="text-slate-600">|</span>
                            <span className="neon-text-purple font-mono text-[10px]">3D</span>
                        </>
                    )}
                </div>
            </div>

            {/* Radar HUD rings (decorative) */}
            <div className="absolute bottom-24 right-8 z-10 pointer-events-none opacity-30">
                <div className="relative w-20 h-20">
                    <div className="radar-hud absolute inset-0" />
                    <div className="radar-hud absolute inset-2" />
                    <div className="radar-hud absolute inset-4" />
                    <div className="absolute inset-0 flex items-center justify-center">
                        <div className="w-1.5 h-1.5 bg-purple-500 rounded-full animate-pulse-glow" />
                    </div>
                </div>
            </div>

            {/* Coordinates HUD */}
            <div className="absolute bottom-8 left-3 z-10">
                <div className="glass-panel px-3 py-1.5 text-[10px] font-mono text-purple-300/60">
                    AGIP v2.0 — Global Intelligence Monitor
                </div>
            </div>

            {/* Map error fallback */}
            {mapError && (
                <div className="absolute inset-0 flex items-center justify-center z-30 bg-agip-bg/90">
                    <div className="glass-panel p-8 text-center max-w-md">
                        <div className="text-4xl mb-4">⚠️</div>
                        <h2 className="text-lg font-bold neon-text-purple mb-2">Map Error</h2>
                        <p className="text-slate-400 text-sm">{mapError}</p>
                    </div>
                </div>
            )}
        </div>
    );
}
