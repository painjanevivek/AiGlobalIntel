# ARCHITECTURE — AI GLOBAL INTELLIGENCE PLATFORM

## 🧠 Overview
A full-stack AI-powered global intelligence system with:
- Interactive 3D globe
- Real-time news aggregation
- AI-generated summaries & insights
- Live video news panel

---

## 🖥️ Frontend (React + Vite)

### Core Pages
1. ForYouPage.jsx
2. GlobePage.jsx (MAIN)
3. CountryPage.jsx
4. ProfilePage.jsx

---

### Core Components

#### 🌍 Globe System
- Globe3D.jsx (react-globe.gl)
- Handles:
  - Rotation
  - Country selection
  - Zoom animation

#### 📰 News System
- NewsFeed.jsx
- NewsCard.jsx
- CategoryFilter.jsx

#### 📺 Live System
- LiveChannels.jsx
- Embedded YouTube streams

#### 🤖 AI System
- AISummary.jsx
- AIInsights.jsx

#### 📊 Country Data
- CountryInsights.jsx

---

### State Flow
User Action:
Click country →  
→ Update state →  
→ Fetch backend data →  
→ Update UI (news + AI + stats)

---

## ⚙️ Backend (FastAPI)

### API Endpoints

#### GET /news/{country}
Returns:
- Articles
- AI summary
- AI insights
- Country stats

#### GET /trending
- Global trending news

#### GET /personalized
- Personalized news (future)

---

### Services

#### news_service.py
- Fetch from GNews API

#### summary_service.py
- Generate summaries (Sumy / AI)

#### insight_service.py (NEW)
- Generate:
  - Sentiment
  - Importance
  - Explanation

---

## 🌍 Data Flow

Frontend:
User → Globe click → API call  

Backend:
API → Fetch news → Process → Return  

Frontend:
Render:
- News
- AI summary
- Live panel

---

## 🗄️ Database (Optional - Later)
- Supabase / Firebase

Stores:
- User preferences
- Saved articles

---

## 📺 Live Video System
- YouTube embed (iframe)
- No backend needed

---

## 🚀 Key Technologies
- React + Tailwind
- FastAPI
- react-globe.gl
- GNews API
- Sumy / Gemini (AI)