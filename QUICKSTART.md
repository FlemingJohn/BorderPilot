# Quickstart — the simple version

The Sub0 editor works with JSON files, and every file you need is already in this repo. Setup is basically: for each file below, create it in Sub0 and paste the contents in. Nothing to write from scratch.

Do the steps in order. If a button name on screen is different from what is written here, look for the closest match — the flow is the same.

---

## A. Open Sub0 and connect the database

1. From your hackathon email, sign in to LingoQL and open Sub0 (sub0.app).
2. Create a new project.
3. When it asks for a database, paste your LingoQL PostgreSQL connection string.

## B. Create the 4 models (paste each file)

Model file names must be **lowercase letters only** (Sub0 adds the `_` prefix and `.json` for you). Add each model, type the name, and paste the file's contents. **Do them in this order** (later ones link to earlier ones):

| Type this name | Paste this file |
| --- | --- |
| `account` | `sub0/models/account.json` |
| `rule` | `sub0/models/rule.json` |
| `shipment` | `sub0/models/shipment.json` |
| `document` | `sub0/models/document.json` |

Sub0 turns these into tables `_account`, `_rule`, `_shipment`, `_document`, which the endpoint SQL already refers to.

## C. Add your secrets

Click the **3 dots** at the top of the project → **Manage Project** → next to **Custom Variables** click **+**. Add:

- `JWT_KEY` = any long random text (e.g. mash the keyboard for 40 characters)
- `GEMINI_KEY` = your key from https://aistudio.google.com
- `RULES_STORE` = leave empty for now

## D. Create the endpoints (paste each file)

Add an endpoint and paste the file's contents. Do all of these:

- `sub0/endpoints/auth-signup.json`
- `sub0/endpoints/auth-signin.json`
- `sub0/endpoints/classify-product.json`
- `sub0/endpoints/clearance-docs.json`
- `sub0/endpoints/draft-certificate.json`
- `sub0/endpoints/ask-rules.json`
- `sub0/endpoints/save-shipment.json`
- `sub0/endpoints/list-shipments.json`
- `sub0/endpoints/add-checklist-item.json`
- `sub0/endpoints/get-checklist.json`
- `sub0/endpoints/toggle-checklist-item.json`
- `sub0/endpoints/seed-corridor.json`

## E. Publish, then load the corridor data

1. Publish the project. Copy the base URL it gives you.
2. Load the 23 corridor documents by calling the seed endpoint once (paste this in a terminal, replace the URL):
   ```
   curl -X POST https://your-sub0-base-url/seed-corridor
   ```
3. If you want, delete the `seed-corridor` endpoint afterwards.

## F. Check it actually works

```
node sub0/smoke-test.mjs https://your-sub0-base-url
```
Every line should say PASS. If something says FAIL, paste the output to me and I will fix it.

## G. Run the website

```
cd web
```
Create a file named `.env` with one line:
```
VITE_API_BASE=https://your-sub0-base-url
```
Then:
```
npm install
npm run dev
```
Open the local link, sign up, and try a shipment.

## Optional: the Ask feature and grounded certificate

These use Gemini File Search. To turn them on:
```
cd sub0/rag
npm install
# Windows PowerShell:
$env:GEMINI_KEY="your_key"; npm run ingest
```
Copy the printed `RULES_STORE=...` value into the `RULES_STORE` custom variable in Sub0.
