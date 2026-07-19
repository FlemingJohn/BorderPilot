![BorderPilot](docs/banner.svg)

# BorderPilot

**From product to border, zero paperwork guesswork.**

BorderPilot is a customs-clearance copilot for small exporters on the **Abidjan → Lagos** trade corridor. You describe what you are shipping, and it returns the HS code, every document you need grouped by border phase, a drafted AfCFTA rules-of-origin certificate, and live tracking to the border.

Built for the *Zero to Query: LingoQL* hackathon &nbsp;·&nbsp; `LingoQL` &nbsp;·&nbsp; `Sub0` &nbsp;·&nbsp; `Gemini`

---

## The problem

Cross-border trade under the AfCFTA is held back by paperwork, and small and medium exporters feel it the most.

- A single cross-border shipment can require **up to 30 entities exchanging as many as 240 paper documents**.[^1]
- Unlike multinationals with dedicated trade-compliance departments, **SMEs have no team** to navigate contradictory rules at each border crossing.[^3]
- The **AfCFTA-linked trade-finance gap is estimated at $74–100 billion**, and it disproportionately constrains SMEs that cannot absorb delayed shipments or rejected goods.[^2]

The result is delay, extra cost, and rejected cargo — and duty-free treatment that many small exporters never claim because they do not know which documents unlock it.

## The solution

BorderPilot turns a plain product description into a clear plan:

1. **Classify** the product and find its HS code.
2. **Map** every required document for that product on the Côte d'Ivoire → Nigeria route, grouped into Origin, Transit and Destination phases.
3. **Draft** a rules-of-origin certificate, grounded in the official AfCFTA manual.
4. **Answer** questions from the real ECOWAS and Nigeria Customs documents, with citations.
5. **Track** each document to the border as it is collected.

## Architecture and feature flow

![Architecture](docs/architecture.svg)

Each stage is a feature, and each names what powers it:

1. **Describe** — you type the product (frontend).
2. **Classify** — Sub0 calls Gemini for the HS code and chapter.
3. **Documents** — Sub0 queries the seeded `corridor_rule` table in PostgreSQL for the required documents, grouped by phase.
4. **Certificate** — Sub0 calls Gemini File Search over the AfCFTA manual to draft the rules-of-origin certificate.
5. **Ask rules** — a RAG endpoint answers from the official ECOWAS and Nigeria Customs PDFs, with citations.
6. **Track** — Sub0 saves the shipment and checklist to PostgreSQL, and you tick each document off to the border.

Everything runs on LingoQL (frontend + PostgreSQL), with Sub0 as the backend engine and Gemini for the AI. The clearance flow is deliberately split into small Sub0 endpoints the frontend chains — `classify-product` → `clearance-docs` → `draft-certificate`.

## Tech stack

- Frontend: React + Vite, deployed on LingoQL. Slotglass-inspired theme (warm paper, acid-lime accent), Instrument Sans + Archivo + JetBrains Mono.
- Backend: Sub0 (models, endpoints, action chaining, JWT auth).
- Database: PostgreSQL provisioned on LingoQL.
- AI: Google Gemini for classification and drafting, Gemini File Search for retrieval.

## Repository layout

```
BorderPilot/
  sub0/     backend source for Sub0 (models, endpoints, seed data, RAG ingest, smoke test)
  web/      React and Vite frontend
  docs/     banner and architecture diagrams
  SETUP.md  step by step setup guide
```

## Getting started

Follow **[SETUP.md](SETUP.md)** end to end: provision Postgres on LingoQL, create the models and endpoints in Sub0, seed the corridor data, build the File Search store, then point the frontend at your Sub0 URL.

Verify the live backend with real data:

```
node sub0/smoke-test.mjs https://your-sub0-base-url
```

Run the frontend:

```
cd web
npm install
npm run dev
```

## Corridor data

The document knowledge base covers Côte d'Ivoire → Nigeria and is researched from public AfCFTA, ECOWAS and Nigerian import guidance. It is a helpful starting checklist and should be confirmed with the relevant authorities before a real shipment.

## References

[^1]: Engineering News / Freight News, *Why customs harmonisation is critical for SME growth* (2026) — on processes requiring up to 30 entities and 240 documents per shipment. https://www.engineeringnews.co.za/article/why-customs-harmonisation-is-critical-for-sme-growth-2026-06-25
[^2]: CARISCA, KNUST, *AfCFTA Framework Implementation Pain Points: Insights from the Abidjan-Lagos Trade Corridor* — on the $74–100 billion AfCFTA trade-finance gap. https://carisca.knust.edu.gh/afcfta-framework-implementation-pain-points-insights-from-the-abidjan-lagos-trade-corridor/
[^3]: Bizcommunity, *Why customs reform matters for SME growth under AfCFTA* — on SMEs lacking dedicated trade-compliance teams. https://www.bizcommunity.com/article/why-customs-reform-matters-for-sme-growth-408809a
