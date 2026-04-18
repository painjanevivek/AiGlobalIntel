# AGIP API Reference

## Base URL
```
http://localhost:4000
```

## Authentication
When `API_KEY` is set in environment variables, include `x-api-key` header:
```
x-api-key: your_api_key_here
```

---

## Events

### GET /api/events
List events with filtering and pagination.

**Query Parameters:**
| Param | Type | Description |
|-------|------|-------------|
| `category` | string | Comma-separated categories |
| `severityMin` | number | Minimum severity (1-5) |
| `severityMax` | number | Maximum severity (1-5) |
| `dateFrom` | string | ISO date start |
| `dateTo` | string | ISO date end |
| `search` | string | Text search |
| `country` | string | Country filter |
| `bbox` | string | Bounding box: `west,south,east,north` |
| `page` | number | Page number (default: 1) |
| `pageSize` | number | Items per page (default: 50, max: 200) |

### GET /api/events/:id
Get single event by ID.

### POST /api/events
Create new intelligence event. Broadcasts via WebSocket.

---

## Layers

### GET /api/layers
Get all available intelligence layer configurations.

---

## Analytics

### GET /api/analytics/summary
Global summary statistics: event counts, severity distribution, top countries, stability score.

### GET /api/analytics/trends
Time-series trend data.

| Param | Type | Description |
|-------|------|-------------|
| `days` | number | Number of days (default: 30) |

### GET /api/analytics/predictions
Predictive risk scores by region. Returns conflict, economic, and cyber risk scores with trend forecasts.

---

## AI Intelligence

### POST /api/ai/classify
Classify event text using Gemini AI (falls back to keyword matching if no API key).

**Body:** `{ "text": "Artillery exchanges reported near border" }`

**Response:**
```json
{
  "category": "conflict",
  "severity": 4,
  "confidence": 0.85,
  "tags": ["conflict", "artillery", "border"],
  "summary": "Active artillery exchange near contested border region",
  "geopoliticalSignificance": "high"
}
```

### POST /api/ai/query
Parse natural language query into structured filters.

**Body:** `{ "query": "Show naval activity in South China Sea last 7 days" }`

**Response:**
```json
{
  "filters": {
    "categories": ["maritime_chokepoint"],
    "dateFrom": "2026-04-08T00:00:00.000Z",
    "search": "south china sea"
  },
  "interpretation": "Maritime events in South China Sea from last 7 days",
  "confidence": 0.82
}
```

---

## News

### GET /api/news/feed
Get intelligence news feed items.

---

## WebSocket

### ws://localhost:4000/ws/events

**Message Types:**
- `event_new` — New event broadcast
- `heartbeat` — Keep-alive ping (every 30s)

**Message Format:**
```json
{
  "type": "event_new",
  "payload": { /* IntelEvent object */ },
  "timestamp": "2026-04-15T07:50:57.000Z"
}
```

---

## Rate Limiting
- 200 requests per minute per IP
- Returns `429 Too Many Requests` when exceeded

## Event Categories
`conflict` · `military_base` · `nuclear_site` · `sanctions` · `weather` · `economic` · `cyber_incident` · `natural_disaster` · `infrastructure_outage` · `maritime_chokepoint` · `aviation_incident` · `supply_chain` · `terror_alert` · `satellite_observation`
