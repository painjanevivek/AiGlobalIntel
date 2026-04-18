// ============================================
// AGIP — Financial Intelligence Data Module
// GDP, Volatility, Trade Flows, Market Hubs
// ============================================

// ============================================
// Country Financial Profiles
// ============================================
export interface CountryFinance {
    iso: string;
    name: string;
    region: string;
    population: string;
    gdp: number;             // billion USD
    gdpImpact: number;       // -100 to +100 (negative = decline)
    marketVolatility: number; // 0–100
    tradeActivity: number;   // 0–100 index
    currencyChange: number;  // % change
    stockIndex: string;
    stockChange: number;     // % change
    riskScore: number;       // 0–100
    financeImpact: number;   // 0–1 composite
    status: 'crisis' | 'volatile' | 'stable' | 'growth';
}

export const COUNTRY_FINANCE: CountryFinance[] = [
    { iso: 'US', name: 'United States of America', region: 'North America', population: '335M', gdp: 25460, gdpImpact: 2.1, marketVolatility: 35, tradeActivity: 88, currencyChange: 0.3, stockIndex: 'S&P 500', stockChange: 1.2, riskScore: 25, financeImpact: 0.3, status: 'stable' },
    { iso: 'CN', name: 'China', region: 'East Asia', population: '1.43B', gdp: 17960, gdpImpact: -3.2, marketVolatility: 52, tradeActivity: 92, currencyChange: -1.8, stockIndex: 'SSE', stockChange: -2.4, riskScore: 65, financeImpact: 0.7, status: 'volatile' },
    { iso: 'JP', name: 'Japan', region: 'East Asia', population: '125M', gdp: 4230, gdpImpact: 0.8, marketVolatility: 28, tradeActivity: 76, currencyChange: -4.2, stockIndex: 'Nikkei', stockChange: 3.1, riskScore: 18, financeImpact: 0.25, status: 'stable' },
    { iso: 'DE', name: 'Germany', region: 'Europe', population: '84M', gdp: 4070, gdpImpact: -1.5, marketVolatility: 38, tradeActivity: 82, currencyChange: 0.1, stockIndex: 'DAX', stockChange: -0.8, riskScore: 15, financeImpact: 0.35, status: 'stable' },
    { iso: 'GB', name: 'United Kingdom', region: 'Europe', population: '67M', gdp: 3070, gdpImpact: 0.4, marketVolatility: 41, tradeActivity: 74, currencyChange: -0.6, stockIndex: 'FTSE', stockChange: 0.5, riskScore: 20, financeImpact: 0.3, status: 'stable' },
    { iso: 'IN', name: 'India', region: 'South Asia', population: '1.44B', gdp: 3730, gdpImpact: 6.8, marketVolatility: 45, tradeActivity: 68, currencyChange: -2.1, stockIndex: 'SENSEX', stockChange: 4.2, riskScore: 45, financeImpact: 0.5, status: 'growth' },
    { iso: 'FR', name: 'France', region: 'Europe', population: '68M', gdp: 2780, gdpImpact: 0.9, marketVolatility: 32, tradeActivity: 71, currencyChange: 0.1, stockIndex: 'CAC 40', stockChange: 0.3, riskScore: 22, financeImpact: 0.28, status: 'stable' },
    { iso: 'RU', name: 'Russia', region: 'Eurasia', population: '144M', gdp: 1780, gdpImpact: -8.5, marketVolatility: 78, tradeActivity: 42, currencyChange: -12.3, stockIndex: 'MOEX', stockChange: -15.2, riskScore: 78, financeImpact: 0.9, status: 'crisis' },
    { iso: 'BR', name: 'Brazil', region: 'South America', population: '216M', gdp: 1920, gdpImpact: 2.9, marketVolatility: 48, tradeActivity: 64, currencyChange: -3.4, stockIndex: 'BOVESPA', stockChange: 1.8, riskScore: 35, financeImpact: 0.45, status: 'stable' },
    { iso: 'KR', name: 'South Korea', region: 'East Asia', population: '52M', gdp: 1670, gdpImpact: 1.4, marketVolatility: 38, tradeActivity: 85, currencyChange: -1.2, stockIndex: 'KOSPI', stockChange: 0.7, riskScore: 22, financeImpact: 0.3, status: 'stable' },
    { iso: 'AU', name: 'Australia', region: 'Oceania', population: '26M', gdp: 1680, gdpImpact: 2.3, marketVolatility: 25, tradeActivity: 72, currencyChange: -0.8, stockIndex: 'ASX 200', stockChange: 1.1, riskScore: 12, financeImpact: 0.2, status: 'stable' },
    { iso: 'SA', name: 'Saudi Arabia', region: 'Middle East', population: '36M', gdp: 1060, gdpImpact: 3.2, marketVolatility: 32, tradeActivity: 78, currencyChange: 0.0, stockIndex: 'TASI', stockChange: 2.1, riskScore: 38, financeImpact: 0.42, status: 'stable' },
    { iso: 'TR', name: 'Turkey', region: 'Middle East', population: '85M', gdp: 900, gdpImpact: -4.1, marketVolatility: 72, tradeActivity: 58, currencyChange: -18.5, stockIndex: 'BIST', stockChange: -8.3, riskScore: 48, financeImpact: 0.72, status: 'volatile' },
    { iso: 'UA', name: 'Ukraine', region: 'Europe', population: '37M', gdp: 160, gdpImpact: -29.1, marketVolatility: 95, tradeActivity: 18, currencyChange: -22.0, stockIndex: 'PFTS', stockChange: -45.0, riskScore: 92, financeImpact: 0.98, status: 'crisis' },
    { iso: 'IR', name: 'Iran', region: 'Middle East', population: '88M', gdp: 380, gdpImpact: -6.2, marketVolatility: 82, tradeActivity: 22, currencyChange: -35.0, stockIndex: 'TSE', stockChange: -12.0, riskScore: 81, financeImpact: 0.88, status: 'crisis' },
    { iso: 'NG', name: 'Nigeria', region: 'West Africa', population: '224M', gdp: 440, gdpImpact: 3.0, marketVolatility: 58, tradeActivity: 45, currencyChange: -8.5, stockIndex: 'NGX', stockChange: 2.5, riskScore: 67, financeImpact: 0.6, status: 'volatile' },
    { iso: 'ZA', name: 'South Africa', region: 'Southern Africa', population: '60M', gdp: 400, gdpImpact: 0.6, marketVolatility: 48, tradeActivity: 55, currencyChange: -5.2, stockIndex: 'JSE', stockChange: -1.2, riskScore: 44, financeImpact: 0.48, status: 'volatile' },
    { iso: 'MX', name: 'Mexico', region: 'North America', population: '131M', gdp: 1320, gdpImpact: 2.1, marketVolatility: 42, tradeActivity: 78, currencyChange: -2.8, stockIndex: 'BMV', stockChange: 1.5, riskScore: 40, financeImpact: 0.42, status: 'stable' },
    { iso: 'EG', name: 'Egypt', region: 'North Africa', population: '113M', gdp: 470, gdpImpact: -2.3, marketVolatility: 65, tradeActivity: 38, currencyChange: -15.2, stockIndex: 'EGX', stockChange: -5.8, riskScore: 42, financeImpact: 0.55, status: 'volatile' },
    { iso: 'PK', name: 'Pakistan', region: 'South Asia', population: '230M', gdp: 350, gdpImpact: -1.8, marketVolatility: 68, tradeActivity: 32, currencyChange: -12.0, stockIndex: 'PSX', stockChange: -3.2, riskScore: 63, financeImpact: 0.65, status: 'volatile' },
    { iso: 'TW', name: 'Taiwan', region: 'East Asia', population: '24M', gdp: 790, gdpImpact: 2.6, marketVolatility: 55, tradeActivity: 88, currencyChange: -0.5, stockIndex: 'TAIEX', stockChange: 2.8, riskScore: 58, financeImpact: 0.52, status: 'volatile' },
    { iso: 'IL', name: 'Israel', region: 'Middle East', population: '9.5M', gdp: 520, gdpImpact: -3.4, marketVolatility: 62, tradeActivity: 65, currencyChange: -4.8, stockIndex: 'TA-35', stockChange: -4.2, riskScore: 62, financeImpact: 0.62, status: 'volatile' },
    { iso: 'KP', name: 'North Korea', region: 'East Asia', population: '26M', gdp: 18, gdpImpact: -5.0, marketVolatility: 90, tradeActivity: 5, currencyChange: -40.0, stockIndex: 'N/A', stockChange: 0, riskScore: 88, financeImpact: 0.92, status: 'crisis' },
    { iso: 'SG', name: 'Singapore', region: 'Southeast Asia', population: '5.9M', gdp: 397, gdpImpact: 3.5, marketVolatility: 22, tradeActivity: 95, currencyChange: 0.2, stockIndex: 'STI', stockChange: 1.8, riskScore: 8, financeImpact: 0.15, status: 'growth' },
    { iso: 'CH', name: 'Switzerland', region: 'Europe', population: '8.8M', gdp: 806, gdpImpact: 1.8, marketVolatility: 18, tradeActivity: 82, currencyChange: 1.2, stockIndex: 'SMI', stockChange: 2.1, riskScore: 6, financeImpact: 0.1, status: 'growth' },
];

// Quick lookup by country name
export const FINANCE_BY_NAME = new Map(COUNTRY_FINANCE.map(c => [c.name, c]));
export const FINANCE_BY_ISO = new Map(COUNTRY_FINANCE.map(c => [c.iso, c]));

// ============================================
// Global Trade Flow Routes (Animated Arcs)
// ============================================
export interface TradeFlow {
    id: string;
    from: { name: string; coordinates: [number, number] };
    to: { name: string; coordinates: [number, number] };
    volume: number;   // 0-100 index
    commodity: string;
    direction: 'export' | 'import' | 'bilateral';
}

export const TRADE_FLOWS: TradeFlow[] = [
    { id: 'tf_01', from: { name: 'China', coordinates: [116.4, 39.9] }, to: { name: 'USA', coordinates: [-77.0, 38.9] }, volume: 95, commodity: 'Electronics & Machinery', direction: 'bilateral' },
    { id: 'tf_02', from: { name: 'Saudi Arabia', coordinates: [46.7, 24.7] }, to: { name: 'China', coordinates: [116.4, 39.9] }, volume: 88, commodity: 'Crude Oil', direction: 'export' },
    { id: 'tf_03', from: { name: 'Germany', coordinates: [13.4, 52.5] }, to: { name: 'USA', coordinates: [-77.0, 38.9] }, volume: 72, commodity: 'Automotive', direction: 'export' },
    { id: 'tf_04', from: { name: 'Australia', coordinates: [151.2, -33.9] }, to: { name: 'China', coordinates: [116.4, 39.9] }, volume: 82, commodity: 'Iron Ore & LNG', direction: 'export' },
    { id: 'tf_05', from: { name: 'Russia', coordinates: [37.6, 55.8] }, to: { name: 'India', coordinates: [77.2, 28.6] }, volume: 65, commodity: 'Crude Oil & Defense', direction: 'export' },
    { id: 'tf_06', from: { name: 'Japan', coordinates: [139.7, 35.7] }, to: { name: 'USA', coordinates: [-118.2, 34.1] }, volume: 68, commodity: 'Vehicles & Semiconductors', direction: 'export' },
    { id: 'tf_07', from: { name: 'Brazil', coordinates: [-43.2, -22.9] }, to: { name: 'China', coordinates: [116.4, 39.9] }, volume: 75, commodity: 'Soybeans & Iron Ore', direction: 'export' },
    { id: 'tf_08', from: { name: 'USA', coordinates: [-95.7, 29.8] }, to: { name: 'EU', coordinates: [4.3, 50.8] }, volume: 80, commodity: 'LNG & Tech', direction: 'export' },
    { id: 'tf_09', from: { name: 'India', coordinates: [72.9, 19.1] }, to: { name: 'UAE', coordinates: [55.3, 25.3] }, volume: 58, commodity: 'Refined Petroleum', direction: 'bilateral' },
    { id: 'tf_10', from: { name: 'Singapore', coordinates: [103.8, 1.4] }, to: { name: 'Indonesia', coordinates: [106.8, -6.2] }, volume: 55, commodity: 'Electronics & Finance', direction: 'bilateral' },
    { id: 'tf_11', from: { name: 'UK', coordinates: [-0.1, 51.5] }, to: { name: 'USA', coordinates: [-74.0, 40.7] }, volume: 70, commodity: 'Financial Services', direction: 'bilateral' },
    { id: 'tf_12', from: { name: 'Taiwan', coordinates: [121.5, 25.0] }, to: { name: 'USA', coordinates: [-122.4, 37.8] }, volume: 85, commodity: 'Semiconductors', direction: 'export' },
    { id: 'tf_13', from: { name: 'Nigeria', coordinates: [3.4, 6.5] }, to: { name: 'EU', coordinates: [2.3, 48.9] }, volume: 52, commodity: 'Crude Oil', direction: 'export' },
    { id: 'tf_14', from: { name: 'South Korea', coordinates: [127.0, 37.6] }, to: { name: 'Vietnam', coordinates: [106.7, 10.8] }, volume: 62, commodity: 'Electronics Manufacturing', direction: 'export' },
];

// ============================================
// Financial Market Hub Cities (Market Nodes)
// ============================================
export interface MarketNode {
    id: string;
    city: string;
    country: string;
    coordinates: [number, number];
    exchange: string;
    marketCap: string;
    dailyVolume: string;
    change24h: number;
    status: 'bull' | 'bear' | 'neutral';
    tier: 1 | 2 | 3;
}

export const MARKET_NODES: MarketNode[] = [
    { id: 'mn_01', city: 'New York', country: 'USA', coordinates: [-74.0, 40.7], exchange: 'NYSE / NASDAQ', marketCap: '$48.2T', dailyVolume: '$420B', change24h: 1.2, status: 'bull', tier: 1 },
    { id: 'mn_02', city: 'London', country: 'UK', coordinates: [-0.1, 51.5], exchange: 'LSE', marketCap: '$3.8T', dailyVolume: '$42B', change24h: 0.5, status: 'neutral', tier: 1 },
    { id: 'mn_03', city: 'Tokyo', country: 'Japan', coordinates: [139.7, 35.7], exchange: 'TSE', marketCap: '$5.8T', dailyVolume: '$28B', change24h: 3.1, status: 'bull', tier: 1 },
    { id: 'mn_04', city: 'Shanghai', country: 'China', coordinates: [121.5, 31.2], exchange: 'SSE', marketCap: '$6.9T', dailyVolume: '$85B', change24h: -2.4, status: 'bear', tier: 1 },
    { id: 'mn_05', city: 'Hong Kong', country: 'China', coordinates: [114.2, 22.3], exchange: 'HKEX', marketCap: '$4.2T', dailyVolume: '$18B', change24h: -1.8, status: 'bear', tier: 1 },
    { id: 'mn_06', city: 'Frankfurt', country: 'Germany', coordinates: [8.7, 50.1], exchange: 'XETRA', marketCap: '$2.1T', dailyVolume: '$12B', change24h: -0.8, status: 'neutral', tier: 2 },
    { id: 'mn_07', city: 'Mumbai', country: 'India', coordinates: [72.9, 19.1], exchange: 'BSE / NSE', marketCap: '$4.5T', dailyVolume: '$35B', change24h: 4.2, status: 'bull', tier: 1 },
    { id: 'mn_08', city: 'Singapore', country: 'Singapore', coordinates: [103.8, 1.4], exchange: 'SGX', marketCap: '$620B', dailyVolume: '$1.8B', change24h: 1.8, status: 'bull', tier: 2 },
    { id: 'mn_09', city: 'São Paulo', country: 'Brazil', coordinates: [-46.6, -23.5], exchange: 'B3', marketCap: '$780B', dailyVolume: '$5.2B', change24h: 1.5, status: 'bull', tier: 2 },
    { id: 'mn_10', city: 'Toronto', country: 'Canada', coordinates: [-79.4, 43.7], exchange: 'TSX', marketCap: '$2.8T', dailyVolume: '$8.5B', change24h: 0.9, status: 'neutral', tier: 2 },
    { id: 'mn_11', city: 'Sydney', country: 'Australia', coordinates: [151.2, -33.9], exchange: 'ASX', marketCap: '$1.6T', dailyVolume: '$4.2B', change24h: 1.1, status: 'bull', tier: 2 },
    { id: 'mn_12', city: 'Zurich', country: 'Switzerland', coordinates: [8.5, 47.4], exchange: 'SIX', marketCap: '$1.8T', dailyVolume: '$3.8B', change24h: 2.1, status: 'bull', tier: 2 },
    { id: 'mn_13', city: 'Dubai', country: 'UAE', coordinates: [55.3, 25.3], exchange: 'DFM', marketCap: '$135B', dailyVolume: '$320M', change24h: 0.8, status: 'neutral', tier: 3 },
    { id: 'mn_14', city: 'Seoul', country: 'South Korea', coordinates: [127.0, 37.6], exchange: 'KRX', marketCap: '$1.7T', dailyVolume: '$15B', change24h: 0.7, status: 'neutral', tier: 2 },
    { id: 'mn_15', city: 'Taipei', country: 'Taiwan', coordinates: [121.5, 25.0], exchange: 'TWSE', marketCap: '$2.0T', dailyVolume: '$12B', change24h: 2.8, status: 'bull', tier: 2 },
    { id: 'mn_16', city: 'Moscow', country: 'Russia', coordinates: [37.6, 55.8], exchange: 'MOEX', marketCap: '$580B', dailyVolume: '$2.1B', change24h: -15.2, status: 'bear', tier: 3 },
    { id: 'mn_17', city: 'Riyadh', country: 'Saudi Arabia', coordinates: [46.7, 24.7], exchange: 'Tadawul', marketCap: '$2.9T', dailyVolume: '$2.8B', change24h: 2.1, status: 'bull', tier: 2 },
    { id: 'mn_18', city: 'Johannesburg', country: 'South Africa', coordinates: [28.0, -26.2], exchange: 'JSE', marketCap: '$850B', dailyVolume: '$2.5B', change24h: -1.2, status: 'bear', tier: 3 },
];

// ============================================
// Global Commodity Prices
// ============================================
export interface CommodityPrice {
    name: string;
    symbol: string;
    price: number;
    unit: string;
    change24h: number;
    trend: 'up' | 'down' | 'flat';
}

export const COMMODITIES: CommodityPrice[] = [
    { name: 'Crude Oil (Brent)', symbol: 'BRT', price: 82.45, unit: '$/bbl', change24h: 2.3, trend: 'up' },
    { name: 'Natural Gas', symbol: 'NG', price: 3.85, unit: '$/MMBtu', change24h: -1.2, trend: 'down' },
    { name: 'Gold', symbol: 'XAU', price: 2385.20, unit: '$/oz', change24h: 0.8, trend: 'up' },
    { name: 'Silver', symbol: 'XAG', price: 28.15, unit: '$/oz', change24h: 1.5, trend: 'up' },
    { name: 'Copper', symbol: 'HG', price: 4.52, unit: '$/lb', change24h: -0.4, trend: 'down' },
    { name: 'Wheat', symbol: 'ZW', price: 685.50, unit: '¢/bu', change24h: 3.2, trend: 'up' },
    { name: 'Iron Ore', symbol: 'FE', price: 118.80, unit: '$/t', change24h: -2.1, trend: 'down' },
    { name: 'Lithium', symbol: 'LI', price: 24500, unit: '$/t', change24h: 4.5, trend: 'up' },
];

// ============================================
// API Response Helpers
// ============================================
export function getFinanceForCountry(countryName: string): CountryFinance | undefined {
    return FINANCE_BY_NAME.get(countryName);
}

export function getFinanceSummary() {
    const crisisCount = COUNTRY_FINANCE.filter(c => c.status === 'crisis').length;
    const volatileCount = COUNTRY_FINANCE.filter(c => c.status === 'volatile').length;
    const avgVolatility = Math.round(COUNTRY_FINANCE.reduce((s, c) => s + c.marketVolatility, 0) / COUNTRY_FINANCE.length);
    const totalGDP = COUNTRY_FINANCE.reduce((s, c) => s + c.gdp, 0);

    return {
        crisisCount,
        volatileCount,
        stableCount: COUNTRY_FINANCE.length - crisisCount - volatileCount,
        avgVolatility,
        totalGDP,
        topRisk: [...COUNTRY_FINANCE].sort((a, b) => b.financeImpact - a.financeImpact).slice(0, 5),
    };
}
