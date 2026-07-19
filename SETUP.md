# BorderPilot Setup Guide

This walks you from empty accounts to a working, testable app. Do the steps in order.

There are three moving parts:
- **LingoQL** hosts the database and the deployed frontend.
- **Sub0** (sub0.app) is the backend: models, endpoints, environment variables.
- **Gemini** does the classification, certificate drafting, and rule answers.

---

## Step 0 — Accounts and keys

- [ ] Open the LingoQL sign-up link from your hackathon email. You get the $20 credit here.
- [ ] Get a Gemini API key: https://aistudio.google.com → Get API key. Copy it.
- [ ] Make up a long random string for `JWT_KEY` (any 40+ random characters). Keep all three secrets somewhere safe.

---

## Step 1 — Provision a Postgres database on LingoQL

- [ ] In the LingoQL dashboard, create a new managed database and choose **PostgreSQL**.
- [ ] Keep its connection details handy (host, port, database, user, password, or the connection string).

---

## Step 2 — Create the Sub0 project

- [ ] Open sub0.app and sign in (the hackathon email links your account).
- [ ] Create a new project.
- [ ] Connect the PostgreSQL database from Step 1 (paste the connection string or fill the fields).

Tip: Sub0 has an AI helper (the "Speed up with Sub0 AI" feature). You can paste a model or endpoint and let it scaffold, then correct it against the JSON in this repo. The JSON files here are the source of truth.

---

## Step 3 — Create the models (in this order)

Create them in this order because of the foreign keys: **account, corridor_rule, shipment, checklist_item**.
Each model matches a file in `sub0/models/`. Field reference below.

### account  (sub0/models/account.json)
| field | type | notes |
| --- | --- | --- |
| id | Number | auto increment, primary key |
| name | String | indexable, full text |
| email | String | max 255, indexable, full text |
| password | String | max 255 |
| company | String | optional |
| country | String | optional |
| created_at | DateTime | |
| updated_at | DateTime | |

### corridor_rule  (sub0/models/corridor_rule.json)
| field | type | notes |
| --- | --- | --- |
| id | Number | auto increment, primary key |
| origin_country | String | indexable |
| destination_country | String | indexable |
| hs_chapter | String | indexable |
| product_category | String | optional |
| document_name | String | full text |
| issuing_body | String | |
| phase | String | indexable |
| is_mandatory | Boolean | |
| step_order | Number | indexable |
| notes | String | optional |

### shipment  (sub0/models/shipment.json)
| field | type | notes |
| --- | --- | --- |
| id | Number | auto increment, primary key |
| account_id | Number | foreign key to account.id |
| reference | String | indexable |
| product_desc | String | full text |
| hs_code | String | optional |
| hs_chapter | String | optional |
| origin_country | String | |
| destination_country | String | |
| certificate_draft | JSON object | optional |
| status | String | |
| created_at | DateTime | |
| updated_at | DateTime | |

### checklist_item  (sub0/models/checklist_item.json)
| field | type | notes |
| --- | --- | --- |
| id | Number | auto increment, primary key |
| shipment_id | Number | foreign key to shipment.id |
| document_name | String | |
| issuing_body | String | |
| phase | String | |
| step_order | Number | |
| is_mandatory | Boolean | |
| done | Boolean | |
| created_at | DateTime | |

---

## Step 4 — Set environment variables in Sub0

Variables live in the Sub0 dashboard, not a file. Open them via the **3 dots** at the top of your project, then **Manage Project**, then next to **Custom Variables** click the **+** button. Add each name and value and save.

- [ ] `DATABASE_URL` = your LingoQL PostgreSQL connection string (if the project setup in Step 2 already asked for the database, that connection is handled and you can skip this one)
- [ ] `JWT_KEY` = a long random string
- [ ] `GEMINI_KEY` = your Gemini API key
- [ ] `RULES_STORE` = leave blank for now, fill it in Step 6

Endpoints reference these as `$ENV.NAME` (for example `$ENV.GEMINI_KEY`). Keep secrets here, never in the endpoint JSON.

---

## Step 5 — Create the endpoints

Create one endpoint per file in `sub0/endpoints/`. Paste the JSON (or rebuild it in the endpoint editor). There are eleven:

| resource | purpose |
| --- | --- |
| auth-signup | create an account, return a login token |
| auth-signin | verify password, return a login token |
| classify-product | Gemini returns HS code and chapter |
| clearance-docs | list required documents for the corridor and chapter |
| draft-certificate | Gemini drafts the rules of origin certificate |
| save-shipment | store a shipment for the signed in account |
| list-shipments | list the account's shipments |
| add-checklist-item | store one document row for a shipment |
| get-checklist | list a shipment's document rows |
| toggle-checklist-item | mark a document done or not done |
| ask-rules | answer a question grounded in the trade documents |

---

## Step 6 — Seed the corridor_rule table

LingoQL has no SQL console, so seed through a Sub0 endpoint. `sub0/endpoints/seed-corridor.json` is a one-shot endpoint that clears and inserts all 23 corridor rows with a single bulk query.

1. Create the `seed-corridor` endpoint from that file, the same way as any other endpoint.
2. Call it once:
   ```
   curl -X POST https://your-sub0-base-url/seed-corridor
   ```
3. Confirm the `corridor_rule` table now holds 23 rows (14 shared base documents plus 9 product specific ones).
4. Optional but tidy: delete the `seed-corridor` endpoint afterwards so it cannot be called again.

If you edit the seed JSON, regenerate this endpoint with `node sub0/db/generate-seed-endpoint.mjs`.

### Build the File Search store (for ask-rules and the grounded certificate)

```
cd sub0/rag
npm install
# Windows PowerShell:
$env:GEMINI_KEY="your_key"; npm run ingest
```

Copy the printed line, for example `RULES_STORE=fileSearchStores/borderpilot-rules-xxxx`, into the Sub0 `RULES_STORE` environment variable.

---

## Step 7 — Publish the Sub0 backend

- [ ] Publish or deploy the Sub0 project.
- [ ] Copy the backend base URL. This is what the frontend and the smoke test point at.

---

## Step 8 — Test the backend with real data

```
node sub0/smoke-test.mjs https://your-sub0-base-url
```

It runs the whole flow and prints PASS or FAIL per endpoint. Fix any FAIL before touching the frontend. Most failures are a response shape mismatch, adjusted in `web/src/api/client.js` (`readObject`, `readRows`, `readGeminiText`).

Also confirm in the dashboard:
- the exact table name Sub0 gave the `account` model (used in the auth SQL),
- that the File Search `tools` block in `ask-rules.json` matches the current Gemini docs.

---

## Step 9 — Run the frontend against the real backend

```
cd web
# create .env with:
#   VITE_API_BASE=https://your-sub0-base-url
npm install
npm run dev
```

Open the local URL and walk the flow: sign up, describe a product, review documents, certificate, ask, save, track.

---

## Step 10 — Deploy the frontend on LingoQL

- [ ] Push this repository to GitHub.
- [ ] Create a web app on LingoQL pointing at the `web` folder.
- [ ] Set `VITE_API_BASE` to your Sub0 base URL.
- [ ] LingoQL detects Vite, builds, and serves the site.

Done. The deployed URL is what you submit.
