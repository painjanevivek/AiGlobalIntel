// ============================================
// AGIP — AI Intelligence Module (Gemini)
// Multi-model routing with Gemini as primary
// ============================================

import { GoogleGenerativeAI, type GenerativeModel } from '@google/generative-ai';

// ============================================
// Model Initialization
// ============================================

let geminiModel: GenerativeModel | null = null;

const GEMINI_KEY = process.env.GEMINI_API_KEY || '';

if (GEMINI_KEY) {
    const genAI = new GoogleGenerativeAI(GEMINI_KEY);
    geminiModel = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });
    console.log('[AI] Gemini model initialized');
} else {
    console.log('[AI] No GEMINI_API_KEY — AI features will use fallback logic');
}

// ============================================
// Types
// ============================================

export interface ClassificationResult {
    category: string;
    severity: number;
    confidence: number;
    tags: string[];
    summary: string;
    geopoliticalSignificance: 'low' | 'medium' | 'high' | 'critical';
}

export interface NLQueryResult {
    filters: {
        categories?: string[];
        severityMin?: number;
        severityMax?: number;
        dateFrom?: string;
        dateTo?: string;
        search?: string;
        country?: string;
        bbox?: [number, number, number, number];
    };
    interpretation: string;
    confidence: number;
}

export interface NewsItem {
    id: string;
    title: string;
    summary: string;
    source: string;
    category: string;
    region: string;
    timestamp: string;
    severity: number;
    url: string;
    tags: string[];
}

// ============================================
// AI Event Classification
// ============================================

const CLASSIFICATION_PROMPT = `You are an intelligence analyst. Classify the following event text into a structured intelligence report.

Return a JSON object with these exact fields:
- category: one of [conflict, military_base, nuclear_site, sanctions, weather, economic, cyber_incident, natural_disaster, infrastructure_outage, maritime_chokepoint, aviation_incident, supply_chain, terror_alert, satellite_observation]
- severity: integer 1-5 (1=low, 5=critical)
- confidence: float 0.0-1.0
- tags: array of relevant tag strings (max 5)
- summary: a 1-2 sentence intelligence brief
- geopoliticalSignificance: one of [low, medium, high, critical]

Respond with ONLY the JSON object, no markdown formatting.

Event text: `;

export async function classifyEvent(text: string): Promise<ClassificationResult> {
    if (geminiModel) {
        try {
            const result = await geminiModel.generateContent(CLASSIFICATION_PROMPT + text);
            const response = result.response.text().trim();
            const cleaned = response.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
            return JSON.parse(cleaned);
        } catch (err) {
            console.error('[AI] Classification error:', err);
        }
    }

    // Fallback classification
    return fallbackClassify(text);
}

function fallbackClassify(text: string): ClassificationResult {
    const lower = text.toLowerCase();
    const categoryMap: Record<string, string> = {
        'attack': 'conflict', 'war': 'conflict', 'strike': 'conflict', 'combat': 'conflict', 'shelling': 'conflict',
        'military': 'military_base', 'troops': 'military_base', 'base': 'military_base', 'deploy': 'military_base',
        'nuclear': 'nuclear_site', 'uranium': 'nuclear_site', 'reactor': 'nuclear_site', 'centrifuge': 'nuclear_site',
        'sanction': 'sanctions', 'embargo': 'sanctions', 'freeze': 'sanctions',
        'hurricane': 'weather', 'typhoon': 'weather', 'flood': 'weather', 'storm': 'weather', 'drought': 'weather',
        'economy': 'economic', 'inflation': 'economic', 'currency': 'economic', 'market': 'economic', 'gdp': 'economic',
        'cyber': 'cyber_incident', 'hack': 'cyber_incident', 'ransomware': 'cyber_incident', 'malware': 'cyber_incident',
        'earthquake': 'natural_disaster', 'volcano': 'natural_disaster', 'tsunami': 'natural_disaster', 'landslide': 'natural_disaster',
        'outage': 'infrastructure_outage', 'blackout': 'infrastructure_outage', 'cable': 'infrastructure_outage',
        'shipping': 'maritime_chokepoint', 'naval': 'maritime_chokepoint', 'strait': 'maritime_chokepoint', 'piracy': 'maritime_chokepoint',
        'aircraft': 'aviation_incident', 'flight': 'aviation_incident', 'drone': 'aviation_incident', 'aviation': 'aviation_incident',
        'supply': 'supply_chain', 'shortage': 'supply_chain', 'semiconductor': 'supply_chain', 'export': 'supply_chain',
        'terror': 'terror_alert', 'bomb': 'terror_alert', 'militant': 'terror_alert', 'extremist': 'terror_alert',
        'satellite': 'satellite_observation', 'imagery': 'satellite_observation', 'orbit': 'satellite_observation',
    };

    let category = 'conflict';
    for (const [keyword, cat] of Object.entries(categoryMap)) {
        if (lower.includes(keyword)) {
            category = cat;
            break;
        }
    }

    const criticalWords = ['critical', 'emergency', 'severe', 'catastrophic', 'devastating', 'massive'];
    const severity = criticalWords.some(w => lower.includes(w)) ? 4 : 3;

    return {
        category,
        severity,
        confidence: 0.65,
        tags: [category, 'auto-classified'],
        summary: `Auto-classified intelligence event: ${text.slice(0, 120)}...`,
        geopoliticalSignificance: severity >= 4 ? 'high' : 'medium',
    };
}

// ============================================
// Natural Language Query Parser
// ============================================

const NL_QUERY_PROMPT = `You are an intelligence query parser. Convert the user's natural language query into structured filters for querying a global intelligence database.

The database has these event categories: conflict, military_base, nuclear_site, sanctions, weather, economic, cyber_incident, natural_disaster, infrastructure_outage, maritime_chokepoint, aviation_incident, supply_chain, terror_alert, satellite_observation.

Return a JSON object with these fields:
- filters: object with optional keys:
  - categories: array of category strings to filter by
  - severityMin: minimum severity (1-5)
  - severityMax: maximum severity (1-5)
  - dateFrom: ISO date string (calculate relative to current date)
  - dateTo: ISO date string
  - search: text search term
  - country: country name
- interpretation: human-readable description of what the query means
- confidence: float 0.0-1.0 how confident you are in the interpretation

Current date: ${new Date().toISOString().slice(0, 10)}

Respond with ONLY the JSON object, no markdown.

User query: `;

export async function parseNLQuery(query: string): Promise<NLQueryResult> {
    if (geminiModel) {
        try {
            const result = await geminiModel.generateContent(NL_QUERY_PROMPT + query);
            const response = result.response.text().trim();
            const cleaned = response.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
            return JSON.parse(cleaned);
        } catch (err) {
            console.error('[AI] NL Query parse error:', err);
        }
    }

    return fallbackNLParse(query);
}

function fallbackNLParse(query: string): NLQueryResult {
    const lower = query.toLowerCase();
    const filters: NLQueryResult['filters'] = {};

    // Category detection
    const categoryKeywords: Record<string, string[]> = {
        conflict: ['conflict', 'war', 'fighting', 'combat', 'battle', 'clashes'],
        military_base: ['military', 'base', 'troops', 'deployment', 'army', 'navy'],
        nuclear_site: ['nuclear', 'uranium', 'reactor', 'atomic'],
        cyber_incident: ['cyber', 'hack', 'ransomware', 'breach', 'malware'],
        maritime_chokepoint: ['maritime', 'naval', 'shipping', 'sea', 'strait', 'port'],
        weather: ['weather', 'hurricane', 'typhoon', 'storm', 'flood'],
        economic: ['economic', 'economy', 'market', 'inflation', 'currency'],
        natural_disaster: ['earthquake', 'volcano', 'tsunami', 'disaster'],
        terror_alert: ['terror', 'terrorist', 'attack'],
        aviation_incident: ['aviation', 'aircraft', 'flight', 'drone', 'airspace'],
        supply_chain: ['supply', 'shortage', 'trade', 'export'],
        sanctions: ['sanction', 'embargo', 'restriction'],
        satellite_observation: ['satellite', 'imagery', 'observation'],
        infrastructure_outage: ['infrastructure', 'outage', 'power', 'grid'],
    };

    const detectedCats: string[] = [];
    for (const [cat, keywords] of Object.entries(categoryKeywords)) {
        if (keywords.some(k => lower.includes(k))) detectedCats.push(cat);
    }
    if (detectedCats.length > 0) filters.categories = detectedCats;

    // Time range detection
    const daysMatch = lower.match(/last\s+(\d+)\s+days?/);
    const weeksMatch = lower.match(/last\s+(\d+)\s+weeks?/);
    const monthsMatch = lower.match(/last\s+(\d+)\s+months?/);
    if (daysMatch) {
        const d = parseInt(daysMatch[1]);
        filters.dateFrom = new Date(Date.now() - d * 86400000).toISOString();
        filters.dateTo = new Date().toISOString();
    } else if (weeksMatch) {
        const w = parseInt(weeksMatch[1]);
        filters.dateFrom = new Date(Date.now() - w * 7 * 86400000).toISOString();
        filters.dateTo = new Date().toISOString();
    } else if (monthsMatch) {
        const m = parseInt(monthsMatch[1]);
        filters.dateFrom = new Date(Date.now() - m * 30 * 86400000).toISOString();
        filters.dateTo = new Date().toISOString();
    }

    // Severity detection
    if (lower.includes('critical') || lower.includes('severe')) {
        filters.severityMin = 4;
    } else if (lower.includes('high')) {
        filters.severityMin = 3;
    }

    // Country/region detection
    const countries = [
        'ukraine', 'russia', 'china', 'taiwan', 'iran', 'north korea', 'syria',
        'yemen', 'iraq', 'afghanistan', 'india', 'pakistan', 'turkey', 'brazil',
        'nigeria', 'somalia', 'ethiopia', 'myanmar', 'japan', 'germany', 'france',
        'uk', 'usa', 'israel', 'lebanon', 'egypt', 'saudi arabia',
    ];
    for (const c of countries) {
        if (lower.includes(c)) {
            filters.country = c.charAt(0).toUpperCase() + c.slice(1);
            break;
        }
    }

    // Region-based search
    const regions = ['south china sea', 'middle east', 'europe', 'africa', 'asia', 'arctic', 'pacific', 'mediterranean', 'baltic'];
    for (const r of regions) {
        if (lower.includes(r)) {
            filters.search = r;
            break;
        }
    }

    return {
        filters,
        interpretation: `Searching for ${detectedCats.length > 0 ? detectedCats.join(', ') : 'all'} events${filters.country ? ` in ${filters.country}` : ''}${filters.search ? ` related to "${filters.search}"` : ''}${daysMatch ? ` from last ${daysMatch[1]} days` : ''}`,
        confidence: detectedCats.length > 0 || filters.country ? 0.75 : 0.5,
    };
}

// ============================================
// Simulated News Intelligence Feed
// ============================================

const NEWS_TEMPLATES: Omit<NewsItem, 'id' | 'timestamp'>[] = [
    { title: 'NATO Increases Eastern Flank Readiness Following Border Tensions', summary: 'Alliance members deploy additional rapid reaction forces to Baltic states amid increased Russian military activity near borders.', source: 'Reuters Intelligence', category: 'military_base', region: 'Eastern Europe', severity: 4, url: '#', tags: ['nato', 'military', 'russia', 'baltics'] },
    { title: 'Critical Zero-Day Vulnerability Exploited in Financial Sector', summary: 'Multiple central banks report coordinated intrusion attempts leveraging previously unknown vulnerability in SWIFT messaging infrastructure.', source: 'CyberThreat Intel', category: 'cyber_incident', region: 'Global', severity: 5, url: '#', tags: ['cyber', 'banking', 'zero-day', 'swift'] },
    { title: 'IAEA Reports Enrichment Levels Exceed Agreed Thresholds', summary: 'International Atomic Energy Agency inspectors confirm uranium enrichment levels at 83.7%, approaching weapons-grade concentration at monitored facility.', source: 'IAEA Bulletin', category: 'nuclear_site', region: 'Middle East', severity: 5, url: '#', tags: ['nuclear', 'iaea', 'enrichment', 'proliferation'] },
    { title: 'Major Container Port Strike Disrupts Global Trade Routes', summary: 'Dockworkers at three of Europe\'s largest ports begin indefinite strike action, threatening an estimated $2.1B in daily trade volume.', source: 'Maritime Monitor', category: 'supply_chain', region: 'Western Europe', severity: 4, url: '#', tags: ['ports', 'trade', 'logistics', 'strike'] },
    { title: 'Satellite Imagery Reveals New Underground Construction at Military Complex', summary: 'Commercial satellite analysis identifies significant excavation and tunnel infrastructure at previously unmarked military facility.', source: 'Sentinel Analytics', category: 'satellite_observation', region: 'East Asia', severity: 4, url: '#', tags: ['satellite', 'construction', 'military', 'intelligence'] },
    { title: 'Central Bank Emergency Session Signals Currency Intervention', summary: 'Finance ministry convenes emergency meeting as national currency drops 12% against USD in single trading session, prompting capital control speculation.', source: 'Bloomberg Intel', category: 'economic', region: 'South America', severity: 4, url: '#', tags: ['currency', 'crisis', 'central-bank', 'capital-controls'] },
    { title: 'Category 5 Cyclone Threatens Major Population Center', summary: 'Meteorological agencies issue maximum alert as tropical cyclone intensifies to Category 5 with sustained winds exceeding 260 km/h, tracking toward coastal megacity.', source: 'WMO Alert', category: 'weather', region: 'South Asia', severity: 5, url: '#', tags: ['cyclone', 'weather', 'evacuation', 'category-5'] },
    { title: 'EU Announces Comprehensive Sanctions Package Targeting Defense Sector', summary: 'European Council adopts 15th sanctions package including export controls on dual-use technologies and asset freezes on 47 entities linked to defense industry.', source: 'EU Council', category: 'sanctions', region: 'Eastern Europe', severity: 3, url: '#', tags: ['sanctions', 'eu', 'defense', 'export-controls'] },
    { title: 'Armed Group Seizes Strategic Mining Region', summary: 'Rebel forces capture territory containing critical mineral deposits, threatening 15% of global cobalt supply chain and sending commodity prices surging.', source: 'ACLED', category: 'conflict', region: 'Central Africa', severity: 5, url: '#', tags: ['conflict', 'mining', 'cobalt', 'resources'] },
    { title: 'Undersea Cable Damage Causes Regional Internet Disruption', summary: 'At least two submarine fiber-optic cables severed in suspicious circumstances, reducing internet capacity by 40% across affected region.', source: 'TeleGeography', category: 'infrastructure_outage', region: 'Southeast Asia', severity: 4, url: '#', tags: ['cable', 'internet', 'infrastructure', 'outage'] },
    { title: 'Houthi Forces Launch Anti-Ship Missile Barrage at Commercial Traffic', summary: 'Multiple merchant vessels report missile engagements near Bab el-Mandeb strait prompting major shipping lines to extend Red Sea transit diversions.', source: 'Maritime Intel', category: 'maritime_chokepoint', region: 'Middle East', severity: 5, url: '#', tags: ['houthi', 'missile', 'shipping', 'red-sea'] },
    { title: 'Intelligence Agencies Raise Threat Level to Severe', summary: 'National security council elevates domestic threat assessment following interception of communications indicating imminent attack planning by foreign-linked cell.', source: 'Gov Security Brief', category: 'terror_alert', region: 'Western Europe', severity: 5, url: '#', tags: ['terror', 'threat-level', 'security', 'intelligence'] },
    { title: 'GPS Spoofing Attacks Affect Civil Aviation Over Conflict Zone', summary: 'Aviation authorities report widespread GPS interference affecting commercial flights, with multiple aircraft receiving false position data during approach.', source: 'FlightRadar Intel', category: 'aviation_incident', region: 'Eastern Europe', severity: 4, url: '#', tags: ['gps', 'spoofing', 'aviation', 'safety'] },
    { title: '7.4 Magnitude Earthquake Strikes Densely Populated Region', summary: 'USGS reports major seismic event at shallow depth of 12km. Initial reports indicate significant structural damage. Tsunami advisory issued for coastal areas within 300km.', source: 'USGS', category: 'natural_disaster', region: 'Southeast Asia', severity: 5, url: '#', tags: ['earthquake', 'tsunami', 'seismic', 'emergency'] },
    { title: 'Rare Earth Export Controls Expand to Additional Elements', summary: 'Government broadens export restriction regime to cover gallium, germanium, and antimony, impacting global semiconductor and defense supply chains.', source: 'Trade Monitor', category: 'supply_chain', region: 'East Asia', severity: 4, url: '#', tags: ['rare-earth', 'export', 'semiconductor', 'supply-chain'] },
    { title: 'Mass Surveillance Malware Campaign Targets Government Officials', summary: 'Threat intelligence firms identify coordinated spyware deployment targeting diplomatic personnel across 14 nations using zero-click exploit chain.', source: 'Citizen Lab', category: 'cyber_incident', region: 'Global', severity: 5, url: '#', tags: ['spyware', 'surveillance', 'diplomats', 'espionage'] },
    { title: 'Record Drought Devastates Agricultural Output', summary: 'Agricultural ministry declares national emergency as prolonged drought reduces grain harvest projections by 45%, threatening food security for 80 million people.', source: 'FAO', category: 'weather', region: 'East Africa', severity: 4, url: '#', tags: ['drought', 'agriculture', 'food-security', 'famine'] },
    { title: 'Naval Buildup Detected Near Contested Strait', summary: 'Satellite and AIS data indicate deployment of carrier battle group and amphibious assault ships to waters near contested maritime boundary.', source: 'Janes Defence', category: 'military_base', region: 'East Asia', severity: 5, url: '#', tags: ['naval', 'carrier', 'deployment', 'strait'] },
];

export function generateNewsFeed(): NewsItem[] {
    return NEWS_TEMPLATES.map((template, i) => ({
        ...template,
        id: `news-${i}-${Date.now()}`,
        timestamp: new Date(Date.now() - Math.random() * 12 * 3600000).toISOString(),
    })).sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
}
