// ============================================
// AGIP — Express API Server
// ============================================

import express from 'express';
import cors from 'cors';
import http from 'http';
import { WebSocketServer, WebSocket } from 'ws';
import rateLimit from 'express-rate-limit';
import { SEED_EVENTS, type IntelEvent } from './seed';
import { classifyEvent, parseNLQuery, generateNewsFeed } from './ai';

const app = express();
const PORT = process.env.API_PORT || 4000;
const API_KEY = process.env.API_KEY || '';

// ============================================
// Security Middleware
// ============================================

// Rate limiting — 100 requests per minute per IP
const limiter = rateLimit({
    windowMs: 60 * 1000,
    max: 200,
    standardHeaders: true,
    legacyHeaders: false,
    message: { success: false, error: 'Rate limit exceeded. Try again in 1 minute.' },
});

// API key authentication (optional — disabled if no key set)
function apiKeyAuth(req: express.Request, res: express.Response, next: express.NextFunction) {
    if (!API_KEY) return next(); // Skip auth if no key configured
    const provided = req.headers['x-api-key'] || req.query.apiKey;
    if (provided === API_KEY) return next();
    return res.status(401).json({ success: false, error: 'Invalid or missing API key' });
}

// Audit logger
function auditLog(req: express.Request, _res: express.Response, next: express.NextFunction) {
    const method = req.method;
    if (method !== 'GET') {
        console.log(`[AUDIT] ${new Date().toISOString()} | ${method} ${req.path} | IP: ${req.ip}`);
    }
    next();
}

// Middleware stack
app.use(cors());
app.use(express.json());
app.use(limiter);
app.use(apiKeyAuth);
app.use(auditLog);

// In-memory data store (Phase 1 — will migrate to PostgreSQL)
let events: IntelEvent[] = [...SEED_EVENTS];

// ============================================
// REST Routes
// ============================================

// GET /api/events — List events with filtering
app.get('/api/events', (req, res) => {
    let filtered = [...events];
    const {
        category, severityMin, severityMax,
        dateFrom, dateTo, search, country,
        page = '1', pageSize = '50',
        bbox, // west,south,east,north
    } = req.query;

    if (category) {
        const cats = (category as string).split(',');
        filtered = filtered.filter(e => cats.includes(e.category));
    }

    if (severityMin) {
        filtered = filtered.filter(e => e.severity >= Number(severityMin));
    }

    if (severityMax) {
        filtered = filtered.filter(e => e.severity <= Number(severityMax));
    }

    if (dateFrom) {
        filtered = filtered.filter(e => new Date(e.timestamp) >= new Date(dateFrom as string));
    }

    if (dateTo) {
        filtered = filtered.filter(e => new Date(e.timestamp) <= new Date(dateTo as string));
    }

    if (search) {
        const s = (search as string).toLowerCase();
        filtered = filtered.filter(e =>
            e.title.toLowerCase().includes(s) ||
            e.description.toLowerCase().includes(s) ||
            e.country.toLowerCase().includes(s)
        );
    }

    if (country) {
        filtered = filtered.filter(e =>
            e.country.toLowerCase() === (country as string).toLowerCase()
        );
    }

    if (bbox) {
        const [west, south, east, north] = (bbox as string).split(',').map(Number);
        filtered = filtered.filter(e => {
            const [lng, lat] = e.location.coordinates;
            return lng >= west && lng <= east && lat >= south && lat <= north;
        });
    }

    const total = filtered.length;
    const p = Math.max(1, Number(page));
    const ps = Math.min(200, Math.max(1, Number(pageSize)));
    const start = (p - 1) * ps;
    const paginated = filtered.slice(start, start + ps);

    res.json({
        success: true,
        data: paginated,
        meta: { total, page: p, pageSize: ps },
    });
});

// GET /api/events/:id — Get single event
app.get('/api/events/:id', (req, res) => {
    const event = events.find(e => e.id === req.params.id);
    if (!event) {
        return res.status(404).json({ success: false, error: 'Event not found' });
    }
    res.json({ success: true, data: event });
});

// POST /api/events — Create new event
app.post('/api/events', (req, res) => {
    const newEvent: IntelEvent = {
        ...req.body,
        id: req.body.id || crypto.randomUUID(),
        timestamp: req.body.timestamp || new Date().toISOString(),
    };
    events.unshift(newEvent);
    broadcastEvent(newEvent);
    res.status(201).json({ success: true, data: newEvent });
});

// GET /api/layers — Layer metadata
app.get('/api/layers', (_req, res) => {
    const categoryConfig: Record<string, { label: string; icon: string; color: string }> = {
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

    const layers = Object.entries(categoryConfig).map(([id, cfg]) => ({
        id, ...cfg, visible: true, opacity: 0.85,
    }));

    res.json({ success: true, data: layers });
});

// GET /api/analytics/summary — Global summary stats
app.get('/api/analytics/summary', (_req, res) => {
    const categoryCounts: Record<string, number> = {};
    const severityDist: Record<string, number> = { '1': 0, '2': 0, '3': 0, '4': 0, '5': 0 };
    const countryCounts: Record<string, number> = {};

    for (const e of events) {
        categoryCounts[e.category] = (categoryCounts[e.category] || 0) + 1;
        severityDist[String(e.severity)] = (severityDist[String(e.severity)] || 0) + 1;
        countryCounts[e.country] = (countryCounts[e.country] || 0) + 1;
    }

    const topCountries = Object.entries(countryCounts)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 10)
        .map(([country, count]) => ({ country, count }));

    const criticalAlerts = events.filter(e => e.severity >= 4).length;
    const activeConflicts = events.filter(e => e.category === 'conflict').length;
    const totalAvgSeverity = events.reduce((s, e) => s + e.severity, 0) / events.length;
    const globalStabilityScore = Math.round(100 - (totalAvgSeverity / 5) * 100);

    res.json({
        success: true,
        data: {
            totalEvents: events.length,
            activeConflicts,
            criticalAlerts,
            globalStabilityScore,
            categoryCounts,
            severityDistribution: severityDist,
            topCountries,
        },
    });
});

// GET /api/analytics/trends — Time-series trend data
app.get('/api/analytics/trends', (req, res) => {
    const days = Number(req.query.days) || 30;
    const now = Date.now();
    const trendData: { date: string; count: number; critical: number }[] = [];

    for (let d = days; d >= 0; d--) {
        const dayStart = new Date(now - d * 86400000);
        const dayEnd = new Date(now - (d - 1) * 86400000);
        const dateStr = dayStart.toISOString().slice(0, 10);
        const dayEvents = events.filter(e => {
            const t = new Date(e.timestamp).getTime();
            return t >= dayStart.getTime() && t < dayEnd.getTime();
        });

        trendData.push({
            date: dateStr,
            count: dayEvents.length,
            critical: dayEvents.filter(e => e.severity >= 4).length,
        });
    }

    res.json({ success: true, data: trendData });
});

// ============================================
// AI Intelligence Routes
// ============================================

// POST /api/ai/classify — Classify event text using AI
app.post('/api/ai/classify', async (req, res) => {
    const { text } = req.body;
    if (!text || typeof text !== 'string') {
        return res.status(400).json({ success: false, error: 'text field is required' });
    }
    try {
        const result = await classifyEvent(text);
        res.json({ success: true, data: result });
    } catch (err) {
        res.status(500).json({ success: false, error: 'Classification failed' });
    }
});

// POST /api/ai/query — Parse natural language query into filters
app.post('/api/ai/query', async (req, res) => {
    const { query } = req.body;
    if (!query || typeof query !== 'string') {
        return res.status(400).json({ success: false, error: 'query field is required' });
    }
    try {
        const result = await parseNLQuery(query);
        res.json({ success: true, data: result });
    } catch (err) {
        res.status(500).json({ success: false, error: 'Query parsing failed' });
    }
});

// GET /api/news/feed — Intelligence news feed
app.get('/api/news/feed', (_req, res) => {
    const feed = generateNewsFeed();
    res.json({ success: true, data: feed });
});

// GET /api/analytics/predictions — Predictive risk scores
app.get('/api/analytics/predictions', (_req, res) => {
    const predictions = [
        { region: 'Eastern Europe', conflictRisk: 82, economicRisk: 68, cyberRisk: 91, overallRisk: 85, trend: 'increasing', forecast: 'Escalation likely within 30 days' },
        { region: 'Middle East', conflictRisk: 76, economicRisk: 72, cyberRisk: 55, overallRisk: 74, trend: 'stable', forecast: 'Continued instability expected' },
        { region: 'East Asia', conflictRisk: 61, economicRisk: 58, cyberRisk: 78, overallRisk: 66, trend: 'increasing', forecast: 'Maritime tensions rising' },
        { region: 'Central Africa', conflictRisk: 88, economicRisk: 82, cyberRisk: 32, overallRisk: 79, trend: 'increasing', forecast: 'Armed group expansion continuing' },
        { region: 'South Asia', conflictRisk: 54, economicRisk: 67, cyberRisk: 48, overallRisk: 56, trend: 'stable', forecast: 'Economic pressures mounting' },
        { region: 'Western Europe', conflictRisk: 15, economicRisk: 42, cyberRisk: 72, overallRisk: 38, trend: 'stable', forecast: 'Cyber threats elevated' },
        { region: 'Southeast Asia', conflictRisk: 45, economicRisk: 51, cyberRisk: 62, overallRisk: 52, trend: 'decreasing', forecast: 'Gradual stabilization trend' },
        { region: 'North America', conflictRisk: 8, economicRisk: 38, cyberRisk: 65, overallRisk: 32, trend: 'stable', forecast: 'Domestic stability maintained' },
        { region: 'South America', conflictRisk: 35, economicRisk: 74, cyberRisk: 41, overallRisk: 51, trend: 'increasing', forecast: 'Currency instability spreading' },
        { region: 'Arctic', conflictRisk: 28, economicRisk: 22, cyberRisk: 18, overallRisk: 24, trend: 'increasing', forecast: 'Resource competition intensifying' },
    ];

    res.json({ success: true, data: predictions });
});

// ============================================
// Financial Intelligence Routes
// ============================================
import { COUNTRY_FINANCE, TRADE_FLOWS, MARKET_NODES, COMMODITIES, getFinanceSummary, getFinanceForCountry } from './finance';

// GET /api/finance/summary — Global finance overview
app.get('/api/finance/summary', (_req, res) => {
    res.json({ success: true, data: getFinanceSummary() });
});

// GET /api/finance/countries — All country financial profiles
app.get('/api/finance/countries', (_req, res) => {
    res.json({ success: true, data: COUNTRY_FINANCE });
});

// GET /api/finance/country/:name — Single country finance data
app.get('/api/finance/country/:name', (req, res) => {
    const data = getFinanceForCountry(decodeURIComponent(req.params.name));
    if (!data) return res.status(404).json({ success: false, error: 'Country not found' });
    res.json({ success: true, data });
});

// GET /api/finance/trade-flows — Global trade flow routes
app.get('/api/finance/trade-flows', (_req, res) => {
    res.json({ success: true, data: TRADE_FLOWS });
});

// GET /api/finance/market-nodes — Financial hub cities
app.get('/api/finance/market-nodes', (_req, res) => {
    res.json({ success: true, data: MARKET_NODES });
});

// GET /api/finance/commodities — Commodity prices
app.get('/api/finance/commodities', (_req, res) => {
    res.json({ success: true, data: COMMODITIES });
});

const server = http.createServer(app);
const wss = new WebSocketServer({ server, path: '/ws/events' });

const wsClients = new Set<WebSocket>();

wss.on('connection', (ws) => {
    wsClients.add(ws);
    console.log(`[WS] Client connected. Total: ${wsClients.size}`);

    ws.send(JSON.stringify({
        type: 'heartbeat',
        payload: { message: 'Connected to AGIP Intelligence Stream' },
        timestamp: new Date().toISOString(),
    }));

    ws.on('close', () => {
        wsClients.delete(ws);
        console.log(`[WS] Client disconnected. Total: ${wsClients.size}`);
    });
});

function broadcastEvent(event: IntelEvent) {
    const msg = JSON.stringify({
        type: 'event_new',
        payload: event,
        timestamp: new Date().toISOString(),
    });

    for (const client of wsClients) {
        if (client.readyState === WebSocket.OPEN) {
            client.send(msg);
        }
    }
}

// Simulate live events every 8 seconds
setInterval(() => {
    if (wsClients.size === 0) return;

    const randomEvent = events[Math.floor(Math.random() * events.length)];
    const simulatedEvent: IntelEvent = {
        ...randomEvent,
        id: crypto.randomUUID(),
        title: `[LIVE] ${randomEvent.title}`,
        timestamp: new Date().toISOString(),
        severity: (Math.floor(Math.random() * 5) + 1) as any,
        confidence: +(0.5 + Math.random() * 0.5).toFixed(2),
    };

    broadcastEvent(simulatedEvent);
}, 8000);

// Heartbeat every 30 seconds
setInterval(() => {
    for (const client of wsClients) {
        if (client.readyState === WebSocket.OPEN) {
            client.send(JSON.stringify({
                type: 'heartbeat',
                payload: { message: 'ping' },
                timestamp: new Date().toISOString(),
            }));
        }
    }
}, 30000);

// ============================================
// Start Server
// ============================================

server.listen(PORT, () => {
    console.log(`
  ╔══════════════════════════════════════════════╗
  ║   AGIP Intelligence API Server               ║
  ║   Port: ${PORT}                                ║
  ║   Events loaded: ${events.length}                        ║
  ║   WebSocket: ws://localhost:${PORT}/ws/events   ║
  ╚══════════════════════════════════════════════╝
  `);
});
