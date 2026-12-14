# AdPulse DTC — Internal Growth & AI Creative OS

Full-stack internal growth tool built for high-volume Direct-to-Consumer (DTC) e-commerce teams. Automates daily media-buying triage, structured AI ad/lander generation, and one-click Shopify page publishing by orchestrating **Meta Marketing API v27.0**, **Google Gemini (`gemini-3.5-flash-lite`)**, and **Shopify GraphQL Admin API (`2026-10`)**.

## Core Capabilities
- **Meta Ad Performance & Winner Scaling:** Evaluates 7-day ad insights (`ROAS`, `CPA`, `CTR`) against media-buying thresholds (`ROAS >= 2.8x`, `CPA <= $28`) to classify creatives into `SCALE (+20% Budget)`, `HOLD`, or `KILL`.
- **Structured AI Creative & Lander Pipeline:** Uses Pydantic schemas + Gemini Structured Outputs to generate a Shopify landing page offer angle alongside 3 distinct Meta ad variations (Pattern-Interrupt UGC Hook, Us-vs-Them Comparison, Founder Mechanism Story) plus visual prompts.
- **One-Click Shopify GraphQL Lander Publisher:** Authenticates via Shopify Dev Dashboard OAuth (`client_credentials`) and executes the `pageCreate` GraphQL mutation to publish responsive DTC offer pages live.

## Tech Stack
- **Backend:** Python, Django REST Framework, `google-genai`, Pydantic, Requests, Gunicorn
- **Frontend:** React, TypeScript, Vite, Tailwind CSS

---

## Architecture & Workflow

```text
[React + TypeScript UI]
        │
        ├── GET  /api/meta/ads/       ──► Meta Marketing API v27.0 (ROAS/CPA rule engine)
        ├── POST /api/ai/creatives/   ──► Gemini 3.5 Flash-Lite + Pydantic JSON Schema
        └── POST /api/shopify/lander/ ──► Shopify OAuth (client_credentials) + GraphQL pageCreate

