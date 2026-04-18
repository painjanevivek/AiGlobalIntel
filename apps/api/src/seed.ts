// ============================================
// AGIP — Seed Data Generator
// 500+ realistic global intelligence events
// ============================================

import { v4 as uuidv4 } from 'uuid';

export interface IntelEvent {
    id: string;
    title: string;
    description: string;
    category: string;
    location: { type: 'Point'; coordinates: [number, number] };
    country: string;
    region: string;
    timestamp: string;
    severity: number;
    confidence: number;
    source: string;
    tags: string[];
}

function randomDate(daysBack: number): string {
    const now = Date.now();
    const past = now - daysBack * 24 * 60 * 60 * 1000;
    return new Date(past + Math.random() * (now - past)).toISOString();
}

function pick<T>(arr: T[]): T {
    return arr[Math.floor(Math.random() * arr.length)];
}

function randBetween(min: number, max: number): number {
    return +(min + Math.random() * (max - min)).toFixed(4);
}

// Real-world location database
const LOCATIONS = {
    conflict: [
        { title: 'Artillery exchanges reported in Donetsk frontline', coords: [37.8, 48.0], country: 'Ukraine', region: 'Eastern Europe' },
        { title: 'Clashes between armed groups in Kivu province', coords: [28.8, -1.7], country: 'DR Congo', region: 'Central Africa' },
        { title: 'Airstrikes reported near Idlib', coords: [36.6, 35.9], country: 'Syria', region: 'Middle East' },
        { title: 'Cross-border shelling along Line of Control', coords: [74.3, 34.1], country: 'India/Pakistan', region: 'South Asia' },
        { title: 'Naval confrontation in South China Sea', coords: [114.1, 14.5], country: 'Disputed', region: 'Southeast Asia' },
        { title: 'Militant attack on military outpost in Borno', coords: [13.1, 11.8], country: 'Nigeria', region: 'West Africa' },
        { title: 'Renewed fighting in Tigray region', coords: [39.5, 13.5], country: 'Ethiopia', region: 'East Africa' },
        { title: 'Drone strike on militia compound', coords: [45.0, 15.4], country: 'Yemen', region: 'Middle East' },
        { title: 'Armed clashes near disputed border', coords: [69.2, 39.7], country: 'Tajikistan/Kyrgyzstan', region: 'Central Asia' },
        { title: 'Insurgent ambush on convoy in Sahel', coords: [2.1, 14.0], country: 'Mali', region: 'West Africa' },
        { title: 'Military offensive in Karen State', coords: [97.7, 16.9], country: 'Myanmar', region: 'Southeast Asia' },
        { title: 'Rocket attacks targeting military base', coords: [44.4, 33.3], country: 'Iraq', region: 'Middle East' },
        { title: 'Border skirmish between Ethiopian and Eritrean forces', coords: [38.9, 15.3], country: 'Eritrea', region: 'East Africa' },
        { title: 'Guerrilla offensive in Cauca department', coords: [-76.6, 2.4], country: 'Colombia', region: 'South America' },
        { title: 'Armed confrontation in Mindanao', coords: [124.0, 7.1], country: 'Philippines', region: 'Southeast Asia' },
    ],
    military_base: [
        { title: 'Increased activity at Kaliningrad naval base', coords: [20.5, 54.7], country: 'Russia', region: 'Eastern Europe' },
        { title: 'Aircraft carrier deployment from Norfolk', coords: [-76.3, 36.9], country: 'USA', region: 'North America' },
        { title: 'Troop mobilization at Hainan military facility', coords: [109.5, 18.2], country: 'China', region: 'East Asia' },
        { title: 'Joint military exercises at Ramstein Air Base', coords: [7.6, 49.4], country: 'Germany', region: 'Western Europe' },
        { title: 'Submarine activity detected near Severodvinsk', coords: [39.9, 64.6], country: 'Russia', region: 'Northern Europe' },
        { title: 'New military construction at Djibouti base', coords: [43.1, 11.5], country: 'Djibouti', region: 'East Africa' },
        { title: 'Fighter jet deployments to Kadena Air Base', coords: [127.8, 26.4], country: 'Japan', region: 'East Asia' },
        { title: 'Military buildup near Suwalki Gap', coords: [23.1, 54.1], country: 'Poland', region: 'Eastern Europe' },
        { title: 'Naval expansion at Port Sudan facility', coords: [37.2, 19.6], country: 'Sudan', region: 'East Africa' },
        { title: 'Missile system deployment to Guam', coords: [144.8, 13.4], country: 'USA', region: 'Pacific' },
    ],
    nuclear_site: [
        { title: 'Increased centrifuge activity at Natanz facility', coords: [51.7, 33.5], country: 'Iran', region: 'Middle East' },
        { title: 'IAEA inspection at Zaporizhzhia nuclear plant', coords: [34.6, 47.5], country: 'Ukraine', region: 'Eastern Europe' },
        { title: 'North Korea plutonium reactor restart indicators', coords: [125.8, 40.1], country: 'North Korea', region: 'East Asia' },
        { title: 'Nuclear waste processing at Sellafield', coords: [-3.5, 54.4], country: 'UK', region: 'Western Europe' },
        { title: 'New reactor construction at Barakah', coords: [52.2, 23.9], country: 'UAE', region: 'Middle East' },
        { title: 'Underground test site monitoring at Punggye-ri', coords: [129.1, 41.3], country: 'North Korea', region: 'East Asia' },
        { title: 'Uranium enrichment levels detected above threshold', coords: [52.5, 32.6], country: 'Iran', region: 'Middle East' },
        { title: 'Nuclear fuel transport convoy detected', coords: [30.2, 50.4], country: 'Ukraine', region: 'Eastern Europe' },
    ],
    sanctions: [
        { title: 'New EU sanctions package targeting Russian energy', coords: [37.6, 55.8], country: 'Russia', region: 'Eastern Europe' },
        { title: 'US Treasury designates Iranian shipping network', coords: [51.4, 35.7], country: 'Iran', region: 'Middle East' },
        { title: 'Secondary sanctions on Chinese tech firms', coords: [116.4, 39.9], country: 'China', region: 'East Asia' },
        { title: 'Asset freeze on Venezuelan officials', coords: [-66.9, 10.5], country: 'Venezuela', region: 'South America' },
        { title: 'Trade restrictions on Myanmar military entities', coords: [96.2, 16.9], country: 'Myanmar', region: 'Southeast Asia' },
        { title: 'UN sanctions committee updates DPRK list', coords: [125.8, 39.0], country: 'North Korea', region: 'East Asia' },
        { title: 'Sanctions evasion network discovered in UAE', coords: [55.3, 25.3], country: 'UAE', region: 'Middle East' },
    ],
    weather: [
        { title: 'Category 4 hurricane approaching Gulf Coast', coords: [-90.1, 25.8], country: 'USA', region: 'North America' },
        { title: 'Typhoon warning issued for Taiwan Strait', coords: [120.5, 23.5], country: 'Taiwan', region: 'East Asia' },
        { title: 'Severe flooding in Bangladesh delta region', coords: [90.4, 23.7], country: 'Bangladesh', region: 'South Asia' },
        { title: 'Heat dome intensifying over Mediterranean', coords: [15.0, 38.0], country: 'Italy', region: 'Southern Europe' },
        { title: 'Arctic polar vortex disruption detected', coords: [0.0, 80.0], country: 'Arctic', region: 'Arctic' },
        { title: 'Drought emergency in Horn of Africa', coords: [42.0, 5.0], country: 'Somalia', region: 'East Africa' },
        { title: 'Monsoon flooding in Maharashtra', coords: [73.8, 19.1], country: 'India', region: 'South Asia' },
        { title: 'Blizzard warning for Northern Japan', coords: [140.7, 42.0], country: 'Japan', region: 'East Asia' },
        { title: 'Cyclone forming in Bay of Bengal', coords: [85.0, 15.0], country: 'India', region: 'South Asia' },
        { title: 'Wildfire conditions extreme in Australian outback', coords: [138.6, -34.9], country: 'Australia', region: 'Oceania' },
    ],
    economic: [
        { title: 'Central bank emergency rate hike — Turkey', coords: [28.9, 41.0], country: 'Turkey', region: 'Middle East' },
        { title: 'Sovereign debt crisis escalation in Argentina', coords: [-58.4, -34.6], country: 'Argentina', region: 'South America' },
        { title: 'Currency collapse — Lebanese pound hits new low', coords: [35.5, 33.9], country: 'Lebanon', region: 'Middle East' },
        { title: 'Oil price surge following OPEC production cut', coords: [46.7, 24.7], country: 'Saudi Arabia', region: 'Middle East' },
        { title: 'Stock market circuit breaker triggered in Shanghai', coords: [121.5, 31.2], country: 'China', region: 'East Asia' },
        { title: 'IMF bailout negotiations with Pakistan', coords: [73.0, 33.7], country: 'Pakistan', region: 'South Asia' },
        { title: 'European energy market volatility spike', coords: [8.7, 50.1], country: 'Germany', region: 'Western Europe' },
        { title: 'Bond yield inversion in US Treasury market', coords: [-77.0, 38.9], country: 'USA', region: 'North America' },
        { title: 'Hyperinflation crisis deepens in Zimbabwe', coords: [31.0, -17.8], country: 'Zimbabwe', region: 'Southern Africa' },
    ],
    cyber_incident: [
        { title: 'State-sponsored APT campaign targeting NATO networks', coords: [4.4, 50.8], country: 'Belgium', region: 'Western Europe' },
        { title: 'Ransomware attack on major hospital chain', coords: [-73.9, 40.7], country: 'USA', region: 'North America' },
        { title: 'Power grid SCADA systems compromised', coords: [30.5, 50.4], country: 'Ukraine', region: 'Eastern Europe' },
        { title: 'Banking sector DDoS attacks across Southeast Asia', coords: [103.8, 1.3], country: 'Singapore', region: 'Southeast Asia' },
        { title: 'Government email infrastructure breached', coords: [-3.7, 40.4], country: 'Spain', region: 'Western Europe' },
        { title: 'Critical zero-day exploit found in industrial controllers', coords: [139.7, 35.7], country: 'Japan', region: 'East Asia' },
        { title: 'Espionage malware discovered in defense contractor', coords: [-0.1, 51.5], country: 'UK', region: 'Western Europe' },
        { title: 'Telecom infrastructure targeted by wiper malware', coords: [32.3, 31.2], country: 'Egypt', region: 'North Africa' },
        { title: 'Cryptocurrency exchange hack — $200M stolen', coords: [100.5, 13.8], country: 'Thailand', region: 'Southeast Asia' },
        { title: 'Data exfiltration from government cloud services', coords: [149.1, -35.3], country: 'Australia', region: 'Oceania' },
    ],
    natural_disaster: [
        { title: '7.2 magnitude earthquake near Istanbul', coords: [28.9, 41.0], country: 'Turkey', region: 'Middle East' },
        { title: 'Volcanic eruption at Mount Merapi', coords: [110.4, -7.5], country: 'Indonesia', region: 'Southeast Asia' },
        { title: 'Tsunami warning issued for Chile coast', coords: [-71.6, -33.4], country: 'Chile', region: 'South America' },
        { title: 'Landslides block major highway in Nepal', coords: [85.3, 27.7], country: 'Nepal', region: 'South Asia' },
        { title: '6.8 earthquake strikes central Japan', coords: [137.0, 36.2], country: 'Japan', region: 'East Asia' },
        { title: 'Forest fires threatening communities in Portugal', coords: [-8.2, 39.4], country: 'Portugal', region: 'Western Europe' },
        { title: 'Glacial lake outburst flood in Pakistan', coords: [74.3, 35.9], country: 'Pakistan', region: 'South Asia' },
        { title: 'Severe flooding in southern Brazil', coords: [-51.2, -30.0], country: 'Brazil', region: 'South America' },
    ],
    infrastructure_outage: [
        { title: 'Undersea cable cut disrupts internet in West Africa', coords: [-17.4, 14.7], country: 'Senegal', region: 'West Africa' },
        { title: 'Major power grid failure across Pakistan', coords: [67.0, 24.9], country: 'Pakistan', region: 'South Asia' },
        { title: 'Port of Rotterdam partial shutdown', coords: [4.5, 51.9], country: 'Netherlands', region: 'Western Europe' },
        { title: 'Water treatment plant contamination in Ohio', coords: [-83.0, 39.9], country: 'USA', region: 'North America' },
        { title: 'Railway network disruption across northern India', coords: [77.2, 28.6], country: 'India', region: 'South Asia' },
        { title: 'Airport systems failure at Frankfurt', coords: [8.6, 50.0], country: 'Germany', region: 'Western Europe' },
        { title: 'Gas pipeline explosion in southern Turkey', coords: [35.3, 37.0], country: 'Turkey', region: 'Middle East' },
    ],
    maritime_chokepoint: [
        { title: 'Commercial shipping disrupted in Strait of Hormuz', coords: [56.3, 26.6], country: 'Iran/Oman', region: 'Middle East' },
        { title: 'Houthi drone attack on vessel in Bab el-Mandeb', coords: [43.3, 12.6], country: 'Yemen', region: 'Middle East' },
        { title: 'Suez Canal blockage — container ship grounding', coords: [32.3, 30.5], country: 'Egypt', region: 'North Africa' },
        { title: 'Piracy incident in Strait of Malacca', coords: [101.5, 2.5], country: 'Malaysia', region: 'Southeast Asia' },
        { title: 'Naval patrol increase in Taiwan Strait', coords: [119.5, 24.0], country: 'Taiwan', region: 'East Asia' },
        { title: 'Suspicious vessel activity near Panama Canal', coords: [-79.9, 9.1], country: 'Panama', region: 'Central America' },
        { title: 'Ice buildup threatening Northern Sea Route', coords: [90.0, 72.0], country: 'Russia', region: 'Arctic' },
        { title: 'Mine threat reported in Black Sea shipping lane', coords: [31.0, 44.0], country: 'Romania', region: 'Eastern Europe' },
    ],
    aviation_incident: [
        { title: 'Near-miss incident at London Heathrow', coords: [-0.5, 51.5], country: 'UK', region: 'Western Europe' },
        { title: 'Military aircraft intercept over Baltic Sea', coords: [20.0, 57.0], country: 'Baltic', region: 'Northern Europe' },
        { title: 'Unidentified drone swarm over French nuclear site', coords: [1.2, 47.4], country: 'France', region: 'Western Europe' },
        { title: 'NOTAM issued for large-scale military exercise', coords: [25.0, 65.0], country: 'Finland', region: 'Northern Europe' },
        { title: 'GPS jamming affecting civil aviation over Baltics', coords: [24.1, 56.9], country: 'Latvia', region: 'Northern Europe' },
        { title: 'Emergency landing after bird strike in Mumbai', coords: [72.9, 19.1], country: 'India', region: 'South Asia' },
    ],
    supply_chain: [
        { title: 'Semiconductor shortage escalation in TSMC supply chain', coords: [120.6, 24.2], country: 'Taiwan', region: 'East Asia' },
        { title: 'Grain export suspension from Black Sea ports', coords: [30.7, 46.5], country: 'Ukraine', region: 'Eastern Europe' },
        { title: 'Rare earth mineral export restrictions from China', coords: [109.3, 23.4], country: 'China', region: 'East Asia' },
        { title: 'Major shipping line suspends Red Sea transit', coords: [38.5, 14.5], country: 'Maritime', region: 'Middle East' },
        { title: 'Lithium mine collapse in Chile', coords: [-68.9, -23.6], country: 'Chile', region: 'South America' },
        { title: 'Container port congestion crisis at Long Beach', coords: [-118.2, 33.8], country: 'USA', region: 'North America' },
        { title: 'Fertilizer export ban from India', coords: [72.8, 19.0], country: 'India', region: 'South Asia' },
        { title: 'Automotive parts shortage in Bavaria', coords: [11.6, 48.1], country: 'Germany', region: 'Western Europe' },
    ],
    terror_alert: [
        { title: 'Elevated threat level declared across EU', coords: [2.3, 48.9], country: 'France', region: 'Western Europe' },
        { title: 'Bomb threat at major international airport', coords: [28.8, 41.3], country: 'Turkey', region: 'Middle East' },
        { title: 'Al-Shabaab attack on government building', coords: [45.3, 2.0], country: 'Somalia', region: 'East Africa' },
        { title: 'ISIL cell dismantled in European operation', coords: [12.5, 41.9], country: 'Italy', region: 'Southern Europe' },
        { title: 'Explosive device found at transit station', coords: [-3.7, 40.4], country: 'Spain', region: 'Western Europe' },
        { title: 'Boko Haram raid on village in northern Nigeria', coords: [13.2, 12.0], country: 'Nigeria', region: 'West Africa' },
        { title: 'Security forces thwart attack plot in Kabul', coords: [69.2, 34.5], country: 'Afghanistan', region: 'South Asia' },
    ],
    satellite_observation: [
        { title: 'New military runway construction detected via satellite', coords: [112.0, 16.8], country: 'China', region: 'East Asia' },
        { title: 'Unusual thermal signature near enrichment facility', coords: [52.0, 33.0], country: 'Iran', region: 'Middle East' },
        { title: 'Troop concentration spotted near border', coords: [30.0, 52.0], country: 'Belarus', region: 'Eastern Europe' },
        { title: 'Deforestation surge detected in Amazon', coords: [-55.0, -5.0], country: 'Brazil', region: 'South America' },
        { title: 'Naval vessel concentration at Tartus port', coords: [35.9, 34.9], country: 'Syria', region: 'Middle East' },
        { title: 'Land reclamation activity in Spratly Islands', coords: [114.0, 9.8], country: 'Disputed', region: 'Southeast Asia' },
    ],
};

const SOURCES = [
    'OSINT Aggregator', 'Reuters', 'AP News', 'GDELT', 'Janes Intelligence',
    'ACLED', 'USGS', 'NWS', 'IAEA', 'SIPRI', 'Maritime Intel',
    'Satellite Sentinel', 'Cyber Threat Intel', 'Bloomberg', 'WHO',
    'UN OCHA', 'FlightRadar24', 'AIS Tracking', 'Social Media OSINT',
];

export function generateSeedEvents(): IntelEvent[] {
    const events: IntelEvent[] = [];
    const categories = Object.keys(LOCATIONS) as (keyof typeof LOCATIONS)[];

    for (const category of categories) {
        const locs = LOCATIONS[category];
        for (const loc of locs) {
            // Create 2-5 events per location for variety
            const numEvents = 2 + Math.floor(Math.random() * 4);
            for (let i = 0; i < numEvents; i++) {
                const jitter = () => (Math.random() - 0.5) * 0.5;
                events.push({
                    id: uuidv4(),
                    title: i === 0 ? loc.title : `${loc.title} — Update ${i}`,
                    description: `Intelligence report: ${loc.title}. Confidence assessment based on multi-source correlation. Situation developing — monitoring ongoing.`,
                    category,
                    location: {
                        type: 'Point',
                        coordinates: [
                            +(loc.coords[0] + jitter()).toFixed(4),
                            +(loc.coords[1] + jitter()).toFixed(4),
                        ],
                    },
                    country: loc.country,
                    region: loc.region,
                    timestamp: randomDate(90),
                    severity: pick([1, 2, 3, 4, 5]),
                    confidence: randBetween(0.4, 1.0),
                    source: pick(SOURCES),
                    tags: [category, loc.region.toLowerCase().replace(/\s+/g, '-'), loc.country.toLowerCase()],
                });
            }
        }
    }

    // Sort by timestamp descending
    events.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
    return events;
}

// Pre-generate the seed events
export const SEED_EVENTS = generateSeedEvents();
