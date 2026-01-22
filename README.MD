# Pulse Analytics Platform

## 1. Overview

Pulse Analytics is a lightweight, event-based tracking platform designed to collect user behavior data from websites, store it efficiently, analyze it in real time, and generate actionable insights using AI (LLM).

The platform is composed of three main parts:

* **Pulse Agent (Tracking Pixel)** – runs on the client side
* **Pulse Core API (Backend)** – receives, stores, and analyzes events
* **Dashboard (Frontend)** – visualizes data and AI insights


---

## 2. Components Description

### 2.1 Pulse Agent (Client-side Tracking)

**Purpose:**
Capture user interactions and send them asynchronously to the backend.

**Tracked Events:**

* `page_view`
* `scroll_depth`
* `time_on_page`
* `cta_click`
* `form_submit`
* `external_link_click`

**Key Characteristics:**

* Lightweight JavaScript module
* Non-blocking (uses batching + async dispatch)
* Generates:

  * `anonymous_id` (persistent via cookie)
  * `session_id` (sessionStorage)
* Detects UTM parameters for traffic attribution

---

### 2.2 Pulse Core API (Backend)

**Technology Stack:**

* Node.js
* Express.js
* PostgreSQL
* OpenAI SDK 

**Responsibilities:**

* Receive tracking events (`POST /events`)
* Validate and persist events
* Aggregate analytics data
* Build conversion funnels
* Generate AI insights

#### Main API Endpoints

| Endpoint                             | Description            |
| ------------------------------------ | ---------------------- |
| `POST /events`                       | Ingest tracking events |
| `GET /api/analytics/overview`        | Global statistics      |
| `GET /api/events`                    | Recent events          |
| `GET /api/analytics/timeseries`      | Events over time       |
| `GET /api/analytics/sessions/active` | Active sessions        |
| `GET /api/analytics/funnel`          | Funnel analysis        |
| `GET /api/analytics/insights`        | AI-generated insights  |

---

### 2.3 Analytics Engine

Analytics are computed directly using SQL queries on PostgreSQL.

**Examples:**

* Total events
* Unique visitors
* Unique sessions
* Events grouped by type
* Traffic sources
* Funnel step drop-off

This approach ensures:

* Accuracy
* Performance
* Transparency

---

### 2.4 Funnel & Leads Logic

**Funnel Steps (example):**

1. `page_view`
2. `scroll_depth`
3. `form_submit`

**Leads:**
A lead is created when a user reaches `form_submit`.

The system can track:

* First traffic source
* First campaign
* Conversion count

---

### 2.5 LLM Insight Service

**Purpose:**
Automatically generate human-readable insights from analytics data.

**How it works:**

1. Backend gathers analytics summary (funnel, events, traffic)
2. Data is sent to an LLM (OpenAI)
3. LLM returns:

   * Key insights
   * Observations
   * Recommendations

**Fallback Strategy:**
If the OpenAI quota is exceeded or unavailable, the system returns predefined insights to ensure stability.

---

### 2.6 Dashboard (Frontend)

**Technology Stack:**

* React
* Recharts
* Tailwind CSS

**Features:**

* Overview metrics
* Event tables
* Funnel visualization
* Time series charts
* Active sessions
* AI Insights tab (on-demand generation)

The AI insights are generated only when the user clicks a button to avoid unnecessary API usage.

---

## 3. Installation Guide

### 3.1 Prerequisites

* Node.js ≥ 18
* Docker + Docker Compose
* PostgreSQL (via Docker)

---

### 3.2 Database Setup

```bash
docker-compose up -d
```

This starts PostgreSQL with persisted volumes.

---

### 3.3 Backend Setup

```bash
cd pulse-core-api
npm install
```

Create `.env` file:

```
OPENAI_API_KEY=your_api_key_here
```

Start the API:

```bash
node index.js
```

---

### 3.4 Frontend Setup

```bash
cd dashboard
npm install
npm start
```

Open:

```
http://localhost:3000
```

---

### 3.5 Tracking Test Page

In **pulse-track-engine**

Install :
```bash
npm install -g http-server
```
Run : 
```bash
http-server . -p 8080
```
Open:
```bash
http://127.0.0.1:8080/test.html
```
---

## 4. Database Schema (SQL)


```sql

-- Events table
CREATE TABLE pulse_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_type VARCHAR(50) NOT NULL,
  page_url TEXT NOT NULL,
  anon_id UUID,
  session_id UUID,
  source VARCHAR(50),
  previous_page TEXT,
  metadata JSONB,
  occurred_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);
-- Leads table
CREATE TABLE pulse_leads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  anon_id UUID NOT NULL,
  email TEXT,
  first_source VARCHAR(50),
  first_campaign VARCHAR(50),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);
```

---


