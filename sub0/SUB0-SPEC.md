# BorderPilot — complete Sub0 backend spec

Paste this whole document into Sub0 AI. It contains every model file, every ABI file, and the environment variables needed.

**What this backend is for:** BorderPilot is a customs-clearance assistant for small exporters shipping from Cote d'Ivoire to Nigeria. It classifies a product with Gemini, looks up the customs documents required for that product on the route, drafts a rules-of-origin certificate, answers questions grounded in official trade documents, and tracks each document to the border.

**Important:** use the names and JSON exactly as written. The frontend calls these resource names and reads these field names, so any rename will break it.

---

## Environment variables

Add these in the Env section. Format is `KEY=value` with no quotes and no spaces around the `=`. Do not add a variable with an empty value.

```
JWT_KEY=replace_with_a_long_random_secret
GEMINI_KEY=replace_with_your_gemini_key
```

Add these two later, once you have their values (an empty value is rejected):

- `RULES_STORE` = the Gemini File Search store name from the ingest script, e.g. `fileSearchStores/borderpilot-rules-xxxx`
- `DATABASE_URL` = the PostgreSQL connection string, only if the project setup did not already connect the database

---

## Model files

Model file names must be lowercase letters only. Sub0 adds the `_` prefix and the `.json` extension, so these become the tables `_account`, `_rule`, `_shipment` and `_document`. Create them in this order, because the later ones reference the earlier ones.

### Model file: `account`

```json
{
  "id": { "type": "Number", "auto_increment": true, "primary_key": true },
  "name": { "type": "String", "fts": true, "indexable": true },
  "email": { "type": "String", "max_length": 255, "fts": true, "indexable": true },
  "password": { "type": "String", "max_length": 255 },
  "company": { "type": "String", "optional": true },
  "country": { "type": "String", "optional": true },
  "created_at": { "type": "DateTime" },
  "updated_at": { "type": "DateTime" }
}
```

### Model file: `rule`

```json
{
  "id": { "type": "Number", "auto_increment": true, "primary_key": true },
  "origin_country": { "type": "String", "indexable": true },
  "destination_country": { "type": "String", "indexable": true },
  "hs_chapter": { "type": "String", "indexable": true },
  "product_category": { "type": "String", "optional": true },
  "document_name": { "type": "String", "fts": true },
  "issuing_body": { "type": "String" },
  "phase": { "type": "String", "indexable": true },
  "is_mandatory": { "type": "Boolean" },
  "step_order": { "type": "Number", "indexable": true },
  "notes": { "type": "String", "optional": true }
}
```

### Model file: `shipment`

```json
{
  "id": { "type": "Number", "auto_increment": true, "primary_key": true },
  "account_id": { "type": "Number", "foreign_key": { "of": "_account", "key": "id" } },
  "reference": { "type": "String", "indexable": true },
  "product_desc": { "type": "String", "fts": true },
  "hs_code": { "type": "String", "optional": true },
  "hs_chapter": { "type": "String", "optional": true },
  "origin_country": { "type": "String" },
  "destination_country": { "type": "String" },
  "certificate_draft": { "type": "JSON_OBJECT", "optional": true },
  "status": { "type": "String" },
  "created_at": { "type": "DateTime" },
  "updated_at": { "type": "DateTime" }
}
```

### Model file: `document`

```json
{
  "id": { "type": "Number", "auto_increment": true, "primary_key": true },
  "shipment_id": { "type": "Number", "foreign_key": { "of": "_shipment", "key": "id" } },
  "document_name": { "type": "String" },
  "issuing_body": { "type": "String" },
  "phase": { "type": "String" },
  "step_order": { "type": "Number" },
  "is_mandatory": { "type": "Boolean" },
  "done": { "type": "Boolean" },
  "created_at": { "type": "DateTime" }
}
```

---

## ABI files (endpoints)

ABI file names may contain hyphens. Name each file exactly as its heading says.

### ABI file: `auth-signup`

```json
{
  "id": "auth-signup-01",
  "resource": "auth-signup",
  "tokenize": {
    "type": "JWT",
    "algorithm": "HS256",
    "custom_claim_fields": ["id"],
    "expiration": 86400,
    "encryption_key": "$ENV.JWT_KEY",
    "property_name": "token"
  },
  "actionables": [
    {
      "id": 1,
      "mode": "QUERY",
      "sql_query": {
        "query": "INSERT INTO _account (name, email, password, company, country, created_at, updated_at) VALUES ($1, $2, $3, $4, $5, $6, $7)",
        "unique": ["email"],
        "parameters": ["name", "email", "password", "company", "country", "$DATETIME", "$DATETIME"]
      },
      "hashables": [
        { "property": "password", "algorithm": "BCRYPT", "options": { "rounds_cost": 12 } }
      ]
    }
  ],
  "returnables": ["id", "name", "email", "token"]
}
```

### ABI file: `auth-signin`

```json
{
  "id": "auth-signin-01",
  "resource": "auth-signin",
  "tokenize": {
    "type": "JWT",
    "algorithm": "HS256",
    "custom_claim_fields": ["id"],
    "expiration": 86400,
    "encryption_key": "$ENV.JWT_KEY",
    "property_name": "token"
  },
  "actionables": [
    {
      "id": 1,
      "mode": "QUERY",
      "sql_query": {
        "query": "SELECT id, name, email, password FROM _account WHERE email = $1",
        "parameters": ["email"]
      },
      "verify_hashables": [
        { "property": "password", "algorithm": "BCRYPT" }
      ]
    }
  ],
  "returnables": ["id", "name", "email", "token", "ignore:password"]
}
```

### ABI file: `classify-product`

```json
{
  "id": "classify-product-01",
  "resource": "classify-product",
  "protected": { "provide_as": "x-access-token", "extract_claims": ["id"] },
  "tokenize": { "type": "JWT", "algorithm": "HS256", "encryption_key": "$ENV.JWT_KEY" },
  "actionables": [
    {
      "id": 1,
      "mode": "HTTPREQUEST",
      "http": {
        "url": "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=$ENV.GEMINI_KEY",
        "method": "POST",
        "headers": { "Content-Type": "application/json" },
        "request_body": {
          "contents": [
            { "parts": [ { "text": "Classify this product for customs export. Return only JSON with keys hs_code (4 digit string), hs_chapter (2 digit string) and product_category (short label). Product: $PAYLOAD.product_desc" } ] }
          ],
          "generationConfig": { "response_mime_type": "application/json" }
        }
      },
      "returnables": ["candidates.0.content.parts.0.text"]
    }
  ],
  "returnables": ["candidates.0.content.parts.0.text"]
}
```

### ABI file: `clearance-docs`

```json
{
  "id": "clearance-docs-01",
  "resource": "clearance-docs",
  "protected": { "provide_as": "x-access-token", "extract_claims": ["id"] },
  "tokenize": { "type": "JWT", "algorithm": "HS256", "encryption_key": "$ENV.JWT_KEY" },
  "actionables": [
    {
      "id": 1,
      "mode": "QUERY",
      "sql_query": {
        "query": "SELECT document_name, issuing_body, phase, step_order, is_mandatory, notes FROM _rule WHERE origin_country = $1 AND destination_country = $2 AND (hs_chapter = $3 OR hs_chapter = '*') ORDER BY step_order",
        "parameters": ["origin_country", "destination_country", "hs_chapter"]
      },
      "returnables": ["document_name", "issuing_body", "phase", "step_order", "is_mandatory", "notes"]
    }
  ]
}
```

### ABI file: `draft-certificate`

```json
{
  "id": "draft-certificate-01",
  "resource": "draft-certificate",
  "protected": { "provide_as": "x-access-token", "extract_claims": ["id"] },
  "tokenize": { "type": "JWT", "algorithm": "HS256", "encryption_key": "$ENV.JWT_KEY" },
  "actionables": [
    {
      "id": 1,
      "mode": "HTTPREQUEST",
      "http": {
        "url": "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=$ENV.GEMINI_KEY",
        "method": "POST",
        "headers": { "Content-Type": "application/json" },
        "request_body": {
          "contents": [
            { "parts": [ { "text": "Draft a clear AfCFTA rules of origin certificate for a cross border shipment, following the structure and wording used in the AfCFTA Rules of Origin Manual. Use headings and fill placeholders for exporter and consignee. Product: $PAYLOAD.product_desc. HS code: $PAYLOAD.hs_code. Origin: $PAYLOAD.origin_country. Destination: $PAYLOAD.destination_country. Return plain text only." } ] }
          ],
          "tools": [ { "file_search": { "file_search_store_names": ["$ENV.RULES_STORE"] } } ]
        }
      },
      "returnables": ["candidates.0.content.parts.0.text"]
    }
  ],
  "returnables": ["candidates.0.content.parts.0.text"]
}
```

### ABI file: `ask-rules`

```json
{
  "id": "ask-rules-01",
  "resource": "ask-rules",
  "protected": { "provide_as": "x-access-token", "extract_claims": ["id"] },
  "tokenize": { "type": "JWT", "algorithm": "HS256", "encryption_key": "$ENV.JWT_KEY" },
  "actionables": [
    {
      "id": 1,
      "mode": "HTTPREQUEST",
      "http": {
        "url": "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=$ENV.GEMINI_KEY",
        "method": "POST",
        "headers": { "Content-Type": "application/json" },
        "request_body": {
          "contents": [ { "parts": [ { "text": "$PAYLOAD.question" } ] } ],
          "tools": [ { "file_search": { "file_search_store_names": ["$ENV.RULES_STORE"] } } ]
        }
      },
      "returnables": ["candidates.0.content.parts.0.text"]
    }
  ],
  "returnables": ["candidates.0.content.parts.0.text"]
}
```

### ABI file: `save-shipment`

```json
{
  "id": "save-shipment-01",
  "resource": "save-shipment",
  "protected": { "provide_as": "x-access-token", "extract_claims": ["id"] },
  "tokenize": { "type": "JWT", "algorithm": "HS256", "encryption_key": "$ENV.JWT_KEY" },
  "actionables": [
    {
      "id": 1,
      "mode": "QUERY",
      "sql_query": {
        "query": "INSERT INTO _shipment (account_id, reference, product_desc, hs_code, hs_chapter, origin_country, destination_country, certificate_draft, status, created_at, updated_at) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11) RETURNING id",
        "parameters": ["$PROTECTED.id", "$GENERATOR.NANOID", "product_desc", "hs_code", "hs_chapter", "origin_country", "destination_country", "certificate_draft", "status", "$DATETIME", "$DATETIME"]
      },
      "returnables": ["id"]
    }
  ]
}
```

### ABI file: `list-shipments`

```json
{
  "id": "list-shipments-01",
  "resource": "list-shipments",
  "protected": { "provide_as": "x-access-token", "extract_claims": ["id"] },
  "tokenize": { "type": "JWT", "algorithm": "HS256", "encryption_key": "$ENV.JWT_KEY" },
  "actionables": [
    {
      "id": 1,
      "mode": "QUERY",
      "sql_query": {
        "query": "SELECT id, reference, product_desc, hs_code, origin_country, destination_country, status, created_at FROM _shipment WHERE account_id = $1 ORDER BY created_at DESC",
        "parameters": ["$PROTECTED.id"]
      },
      "returnables": ["id", "reference", "product_desc", "hs_code", "origin_country", "destination_country", "status", "created_at"]
    }
  ]
}
```

### ABI file: `add-checklist-item`

```json
{
  "id": "add-checklist-item-01",
  "resource": "add-checklist-item",
  "protected": { "provide_as": "x-access-token", "extract_claims": ["id"] },
  "tokenize": { "type": "JWT", "algorithm": "HS256", "encryption_key": "$ENV.JWT_KEY" },
  "actionables": [
    {
      "id": 1,
      "mode": "QUERY",
      "sql_query": {
        "query": "INSERT INTO _document (shipment_id, document_name, issuing_body, phase, step_order, is_mandatory, done, created_at) VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING id",
        "parameters": ["shipment_id", "document_name", "issuing_body", "phase", "step_order", "is_mandatory", "done", "$DATETIME"]
      },
      "returnables": ["id"]
    }
  ]
}
```

### ABI file: `get-checklist`

```json
{
  "id": "get-checklist-01",
  "resource": "get-checklist",
  "protected": { "provide_as": "x-access-token", "extract_claims": ["id"] },
  "tokenize": { "type": "JWT", "algorithm": "HS256", "encryption_key": "$ENV.JWT_KEY" },
  "actionables": [
    {
      "id": 1,
      "mode": "QUERY",
      "sql_query": {
        "query": "SELECT id, document_name, issuing_body, phase, step_order, is_mandatory, done FROM _document WHERE shipment_id = $1 ORDER BY step_order",
        "parameters": ["shipment_id"]
      },
      "returnables": ["id", "document_name", "issuing_body", "phase", "step_order", "is_mandatory", "done"]
    }
  ]
}
```

### ABI file: `toggle-checklist-item`

```json
{
  "id": "toggle-checklist-item-01",
  "resource": "toggle-checklist-item",
  "protected": { "provide_as": "x-access-token", "extract_claims": ["id"] },
  "tokenize": { "type": "JWT", "algorithm": "HS256", "encryption_key": "$ENV.JWT_KEY" },
  "actionables": [
    {
      "id": 1,
      "mode": "QUERY",
      "sql_query": {
        "query": "UPDATE _document SET done = $1 WHERE id = $2",
        "parameters": ["done", "item_id"]
      },
      "returnables": ["id"]
    }
  ]
}
```

### ABI file: `seed-corridor`

```json
{
  "id": "seed-corridor-01",
  "resource": "seed-corridor",
  "actionables": [
    {
      "id": 1,
      "mode": "QUERY",
      "sql_query": {
        "query": "DELETE FROM _rule WHERE origin_country = 'Cote d''Ivoire' AND destination_country = 'Nigeria'",
        "parameters": []
      }
    },
    {
      "id": 2,
      "mode": "QUERY",
      "sql_query": {
        "query": "INSERT INTO _rule (origin_country, destination_country, hs_chapter, product_category, document_name, issuing_body, phase, is_mandatory, step_order, notes) VALUES ('Cote d''Ivoire', 'Nigeria', '*', 'All products', 'Exporter Registration (Tax ID)', 'Guichet Unique du Commerce Exterieur (GUCE-CI)', 'Origin', true, 10, 'One time registration that gives the exporter a trade identity number.'), ('Cote d''Ivoire', 'Nigeria', '*', 'All products', 'Commercial Invoice', 'Exporter', 'Origin', true, 20, 'States the value, buyer, seller and terms of sale.'), ('Cote d''Ivoire', 'Nigeria', '*', 'All products', 'Packing List', 'Exporter', 'Origin', true, 30, 'Lists the contents, weight and packaging of every carton.'), ('Cote d''Ivoire', 'Nigeria', '*', 'All products', 'ECOWAS Certificate of Origin (ETLS)', 'Ivorian Chamber of Commerce', 'Origin', true, 40, 'Unlocks duty free treatment under the ECOWAS Trade Liberalisation Scheme.'), ('Cote d''Ivoire', 'Nigeria', '*', 'All products', 'AfCFTA Certificate of Origin', 'Ministry of Trade (Competent Authority)', 'Origin', true, 50, 'Proves the goods qualify as originating under AfCFTA rules of origin.'), ('Cote d''Ivoire', 'Nigeria', '*', 'All products', 'Export Customs Declaration (SAD)', 'Ivorian Customs', 'Origin', true, 60, 'The Single Administrative Document lodged to clear goods for export.'), ('Cote d''Ivoire', 'Nigeria', '*', 'All products', 'Insurance Certificate (ECOWAS Brown Card)', 'Licensed Insurer', 'Origin', true, 70, 'Regional motor insurance that is valid across ECOWAS borders.'), ('Cote d''Ivoire', 'Nigeria', '*', 'All products', 'Road Waybill (CMR)', 'Carrier', 'Origin', true, 80, 'The transport contract between the exporter and the trucking company.'), ('Cote d''Ivoire', 'Nigeria', '*', 'All products', 'ISRT Transit Document', 'ECOWAS Transit Customs', 'Transit', true, 90, 'Inter State Road Transit paper that lets the truck cross Ghana, Togo and Benin without paying duty at each border.'), ('Cote d''Ivoire', 'Nigeria', '*', 'All products', 'Combined Certificate of Value and Origin (CCVO)', 'Exporter', 'Transit', true, 100, 'Required by Nigerian import rules to confirm value and origin together.'), ('Cote d''Ivoire', 'Nigeria', '*', 'All products', 'Form M', 'Authorized Dealer Bank (CBN)', 'Destination', true, 110, 'Mandatory import declaration opened through a Nigerian bank before shipment.'), ('Cote d''Ivoire', 'Nigeria', '*', 'All products', 'Pre-Arrival Assessment Report (PAAR)', 'Nigeria Customs Service', 'Destination', true, 120, 'Customs risk assessment issued against the Form M before arrival.'), ('Cote d''Ivoire', 'Nigeria', '*', 'All products', 'Import Duty and Levies Payment', 'Nigeria Customs Service', 'Destination', true, 130, 'Payment of applicable duty, VAT and levies to release the goods.'), ('Cote d''Ivoire', 'Nigeria', '*', 'All products', 'Customs Release and Exit', 'Nigeria Customs Service', 'Destination', true, 140, 'Final gate pass that lets the goods leave the border station.'), ('Cote d''Ivoire', 'Nigeria', '18', 'Cocoa and cocoa products', 'Phytosanitary Certificate', 'Ministry of Agriculture (Plant Protection)', 'Origin', true, 35, 'Confirms the plant product is free of pests and disease.'), ('Cote d''Ivoire', 'Nigeria', '18', 'Cocoa and cocoa products', 'NAFDAC Import Permit', 'NAFDAC', 'Destination', true, 115, 'Required for food items entering Nigeria.'), ('Cote d''Ivoire', 'Nigeria', '09', 'Coffee, tea and spices', 'Phytosanitary Certificate', 'Ministry of Agriculture (Plant Protection)', 'Origin', true, 35, 'Confirms the plant product is free of pests and disease.'), ('Cote d''Ivoire', 'Nigeria', '09', 'Coffee, tea and spices', 'NAFDAC Import Permit', 'NAFDAC', 'Destination', true, 115, 'Required for food and beverage items entering Nigeria.'), ('Cote d''Ivoire', 'Nigeria', '33', 'Cosmetics and perfumery', 'NAFDAC Registration', 'NAFDAC', 'Destination', true, 115, 'Cosmetics must be registered with NAFDAC before import.'), ('Cote d''Ivoire', 'Nigeria', '33', 'Cosmetics and perfumery', 'SONCAP Certificate', 'Standards Organisation of Nigeria', 'Destination', true, 116, 'Product conformity certificate for regulated goods.'), ('Cote d''Ivoire', 'Nigeria', '34', 'Soap and cleaning products', 'SONCAP Certificate', 'Standards Organisation of Nigeria', 'Destination', true, 116, 'Product conformity certificate for regulated goods.'), ('Cote d''Ivoire', 'Nigeria', '52', 'Cotton and textiles', 'SONCAP Certificate', 'Standards Organisation of Nigeria', 'Destination', true, 116, 'Product conformity certificate for regulated goods.'), ('Cote d''Ivoire', 'Nigeria', '85', 'Electrical machinery and electronics', 'SONCAP Certificate', 'Standards Organisation of Nigeria', 'Destination', true, 116, 'Product conformity certificate for electrical and electronic goods.')",
        "parameters": []
      }
    }
  ],
  "returnables": []
}
```

---

## After creating everything

1. Publish the project and copy the base URL.
2. Load the corridor documents by calling the seed endpoint once: `curl -X POST <base-url>/seed-corridor`
3. Optionally delete the `seed-corridor` ABI file afterwards.
