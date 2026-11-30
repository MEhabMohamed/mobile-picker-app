# 📱 Mobile Picker App (`mobile-picker-app`)

A bilingual (English & Arabic) smartphone recommendation web application tailored for the Egyptian market, featuring live Gemini AI smartphone & store discovery, optional price scraping, geo-location store matching, and installment calculators.

---

## 📋 Prerequisites

- **Node.js** `v18+` (recommended `v20+`) and **npm**
- **Google Gemini API Key** (required for live smartphone recommendations and store discovery)
- **Redis** `v7+` *(optional — used for response caching and rate limiting)*

---

## 🔐 Needed Credentials & Environment Variables

Copy `.env.example` to `.env` in the project root:

```env
# Server
PORT=8080
NODE_ENV=development
CORS_ORIGINS=http://localhost:8080,http://localhost:3000

# Google Gemini API (live smartphone & store fetching)
GEMINI_API_KEY=your_gemini_api_key_here
GEMINI_MODEL=gemini-3.5-flash-lite
GEMINI_USE_SEARCH_GROUNDING=false
GEMINI_CACHE_TTL_SECONDS=1800
ENABLE_PRICE_SCRAPER=false

# Redis (Optional)
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=
```

| Variable | Required | Default | Description |
|---|---|---|---|
| `GEMINI_API_KEY` | **Yes** | — | Google Gemini API key for fetching live smartphone specs, recommendations, and Egyptian store availability. |
| `GEMINI_MODEL` | No | `gemini-3.5-flash-lite` | Gemini model used for queries. |
| `GEMINI_USE_SEARCH_GROUNDING` | No | `false` | Set to `true` to enable Google Search grounding in Gemini calls (requires grounding-enabled quota). |
| `GEMINI_CACHE_TTL_SECONDS` | No | `1800` | Cache TTL (in seconds) for Gemini responses. |
| `ENABLE_PRICE_SCRAPER` | No | `false` | Enables live HTML price scraping via `axios` + `cheerio`. |
| `PORT` | No | `8080` | HTTP server port. |
| `NODE_ENV` | No | `development` | Runtime environment (`development` or `production`). |
| `CORS_ORIGINS` | No | `http://localhost:8080,http://localhost:3000` | Comma-separated allowed CORS origins. |
| `REDIS_HOST` | No | `localhost` | Redis server hostname. |
| `REDIS_PORT` | No | `6379` | Redis server port. |
| `REDIS_PASSWORD` | No | *(empty)* | Redis password, if authentication is enabled. |

---

## 🔑 How to Get Each Credential

### 1. `GEMINI_API_KEY` (Google AI Studio)
1. Visit [Google AI Studio](https://aistudio.google.com/apikey) and sign in with your Google account.
2. Click **Create API Key** and select (or create) a Google Cloud project.
3. Copy the key into `.env` as `GEMINI_API_KEY=...`.

### 2. Redis Credentials *(Optional)*
- **Local via Docker**:
  ```bash
  docker run -d --name mobile-picker-redis -p 6379:6379 redis:7-alpine
  ```
  Set `REDIS_HOST=localhost`, `REDIS_PORT=6379`, and leave `REDIS_PASSWORD=` blank.
- **Managed Redis (Redis Cloud / Upstash)**: Create an instance and copy the host, port, and password into `REDIS_HOST`, `REDIS_PORT`, and `REDIS_PASSWORD`.

---

## 📦 Dependencies

Declared in [`package.json`](./package.json):

| Package | Version | Purpose |
|---|---|---|
| `@google/genai` | `^3.6.1` | Google GenAI SDK for live phone & store intelligence |
| `express` | `^4.19.2` | HTTP web server and REST API |
| `axios` | `^1.7.2` | HTTP requests for external price/store fetching |
| `cheerio` | `^1.0.0-rc.12` | HTML parsing for optional price scraping |
| `ioredis` | `^6.0.0` | Redis client for caching and rate limiting |
| `cors` | `^2.8.5` | Cross-Origin Resource Sharing middleware |
| `dotenv` | `^16.4.5` | Environment variable loader |

---

## 🛠️ Installation & Running Locally

```bash
# 1. Install dependencies
npm install

# 2. Configure environment variables
cp .env.example .env
# Edit .env and set GEMINI_API_KEY

# 3. Start the server
npm start
```

Open [http://localhost:8080](http://localhost:8080) in your browser.
