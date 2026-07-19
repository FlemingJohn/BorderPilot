# BorderPilot Backend (Sub0)

This folder is the version controlled source for the BorderPilot backend. Sub0 is configured in the dashboard at sub0.app, so these files are what you paste or import there.

## What is here

```
sub0/
  models/        data models (one file per table)
  endpoints/     API endpoints (one file per resource)
  seed/          starter data for the Abidjan to Lagos corridor
  rag/           one time script that builds the Gemini File Search store
  env.example    the environment variables the backend needs
```

## Environment variables

Set these in the Sub0 dashboard (never commit real values):

- `JWT_KEY` a long random secret used to sign login tokens
- `GEMINI_KEY` your Google Gemini API key
- `RULES_STORE` the Gemini File Search store name printed by the ingest script in `rag`

## Load order

1. Create the project on sub0.app and connect a PostgreSQL database (provision one on LingoQL).
2. Create the models in this order: `account`, `corridor_rule`, `shipment`, `checklist_item`.
3. Add the environment variables above.
4. Create each endpoint from the `endpoints` folder.
5. Import the rows from `seed/corridor_rules.abidjan-lagos.json` into the `corridor_rule` table.

## Endpoints

| Resource | Auth | Purpose |
| --- | --- | --- |
| `auth-signup` | public | create an account and return a login token |
| `auth-signin` | public | verify password and return a login token |
| `classify-product` | protected | ask Gemini for the HS code and chapter of a product |
| `clearance-docs` | protected | return the required documents for the corridor and chapter |
| `draft-certificate` | protected | ask Gemini to draft a rules of origin certificate |
| `save-shipment` | protected | store a shipment for the signed in account |
| `list-shipments` | protected | list the shipments of the signed in account |
| `add-checklist-item` | protected | store one document row for a shipment |
| `get-checklist` | protected | list the document rows of a shipment |
| `toggle-checklist-item` | protected | mark a document as done or not done |
| `ask-rules` | protected | answer a question grounded in the official trade documents |

## How a clearance is built

The frontend chains three small endpoints instead of one large one:

1. `classify-product` returns the HS code and chapter for the typed product.
2. `clearance-docs` returns every document needed for that chapter plus the base documents shared by all products.
3. `draft-certificate` returns a ready to edit rules of origin certificate.

## Notes on accuracy

The corridor data is researched from public ECOWAS and Nigerian import guidance and is meant as a helpful starting checklist. Confirm the exact current requirements with ECOWAS, Nigeria Customs, NAFDAC and the Standards Organisation of Nigeria before relying on it for a real shipment.

## Points to confirm in the dashboard

A few field names should be verified against the live Sub0 dashboard, since the docs show them in examples rather than a full schema:

- the exact table name Sub0 gives the `account` model
- the response shape of a protected endpoint that returns a token
- that a chained value named in `extract_response_for` is read as a bare parameter name
