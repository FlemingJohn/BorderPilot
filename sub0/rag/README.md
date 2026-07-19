# BorderPilot RAG Ingest

This is a one time script that builds the Gemini File Search store used by the `ask-rules` endpoint. It downloads the official trade documents and indexes them so the backend can answer questions grounded in the real rules with citations.

## What gets indexed

The five source documents are listed in `sources.json`:

- AfCFTA Rules of Origin Manual
- AfCFTA Consolidated Agreement Text
- Compendium of ECOWAS Texts on ETLS
- ECOWAS ETLS Administration Guide
- Nigeria Customs Service Standard Operating Procedure

## Run it

```
cd sub0/rag
npm install
GEMINI_KEY=your_key npm run ingest
```

On Windows PowerShell:

```
cd sub0/rag
npm install
$env:GEMINI_KEY="your_key"; npm run ingest
```

The script downloads the PDFs into a local `pdfs` folder, creates the store, uploads and indexes each file, then prints a line like:

```
RULES_STORE=fileSearchStores/borderpilot-rules-xxxx
```

Copy that value into your Sub0 environment as `RULES_STORE`. The `ask-rules` endpoint reads it.

## How it is used at runtime

The frontend sends a question to the `ask-rules` endpoint. That endpoint calls Gemini with the File Search tool pointed at this store, so the answer is grounded in the indexed documents and can include citations. The store is separate from the `corridor_rule` table, which still powers the deterministic checklist and workflow.

## Points to confirm

- The exact File Search request shape is new, so verify the `tools` block in `sub0/endpoints/ask-rules.json` against the current Gemini docs before relying on it.
- The `@google/genai` method names for creating a store and uploading (`fileSearchStores.create`, `fileSearchStores.uploadToFileSearchStore`, `operations.get`) should match the version you install. Adjust if the installed SDK differs.
- Indexing embeddings are billed once. Storage and query time embeddings are free. Retrieved text counts as normal context tokens.
