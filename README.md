# BorderPilot

From product to border, zero paperwork guesswork.

BorderPilot is a customs clearance copilot for small exporters on the Abidjan to Lagos trade corridor. You describe what you want to ship, and it returns the HS code, every document you need, a visual map of the border process, and a ready to edit rules of origin certificate.

## The problem

A single cross border shipment in West Africa can require up to 30 entities exchanging as many as 240 paper documents. Large companies have compliance teams for this. Small and medium exporters do not, so they face delays, extra cost and rejected goods. Awareness of the AfCFTA rules that could save them money stays low.

## The solution

BorderPilot turns a plain product description into a clear plan:

1. Classify the product and find its HS code.
2. List every required document for that product on the Cote d'Ivoire to Nigeria route, grouped by origin, transit and destination.
3. Show the border process as a visual workflow.
4. Draft a rules of origin certificate the exporter can edit and use.
5. Save the shipment and tick documents off as they are collected.

## Tech stack

- Frontend: React and Vite, deployed as a static site on LingoQL
- Backend: Sub0 (models, endpoints, action logic, JWT auth)
- Database: PostgreSQL provisioned on LingoQL
- Classification and certificate drafting: Google Gemini, called from a Sub0 HTTPREQUEST endpoint
- Grounded rule answers: Gemini File Search over the official AfCFTA, ECOWAS and Nigeria Customs documents

## How LingoQL and Sub0 are used

- Every backend model and endpoint is defined in Sub0. See `sub0/`.
- The clearance flow is split into small Sub0 endpoints that the frontend chains: `classify-product`, `clearance-docs`, `draft-certificate`.
- Gemini is reached through a Sub0 HTTPREQUEST endpoint, so the API key stays on the backend.
- Auth uses Sub0 JWT tokens, with password hashing on signup and verification on signin.
- The Ask feature uses a Sub0 endpoint that calls Gemini File Search over the official trade documents, so answers are grounded and can cite the source. See `sub0/rag`.
- The frontend and the database both run on LingoQL infrastructure.

## Repository layout

```
BorderPilot/
  sub0/     backend source for Sub0 (models, endpoints, seed data)
  web/      React and Vite frontend
```

See `sub0/README.md` and `web/README.md` for setup steps.

## Corridor data

The document knowledge base covers Cote d'Ivoire to Nigeria and is researched from public ECOWAS and Nigerian import guidance. It is a helpful starting checklist and should be confirmed with the relevant authorities before a real shipment.

## Demo flow

1. Sign up.
2. On New shipment, type a product such as roasted cocoa beans.
3. Read the HS code, the border workflow and the checklist.
4. Copy or edit the certificate.
5. Save the shipment and open it to tick documents off.
