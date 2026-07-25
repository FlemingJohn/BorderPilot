import { readFile, writeFile } from "node:fs/promises";

const models = ["account", "rule", "shipment", "document"];
const endpoints = [
  "auth-signup",
  "auth-signin",
  "classify-product",
  "clearance-docs",
  "draft-certificate",
  "ask-rules",
  "save-shipment",
  "list-shipments",
  "add-checklist-item",
  "get-checklist",
  "toggle-checklist-item",
  "seed-corridor"
];

const read = async (path) => (await readFile(new URL(path, import.meta.url), "utf8")).trim();

const out = [];

out.push("# BorderPilot — complete Sub0 backend spec");
out.push("");
out.push("Paste this whole document into Sub0 AI. It contains every model file, every ABI file, and the environment variables needed.");
out.push("");
out.push("**What this backend is for:** BorderPilot is a customs-clearance assistant for small exporters shipping from Cote d'Ivoire to Nigeria. It classifies a product with Gemini, looks up the customs documents required for that product on the route, drafts a rules-of-origin certificate, answers questions grounded in official trade documents, and tracks each document to the border.");
out.push("");
out.push("**Important:** use the names and JSON exactly as written. The frontend calls these resource names and reads these field names, so any rename will break it.");
out.push("");
out.push("---");
out.push("");
out.push("## Environment variables");
out.push("");
out.push("Add these in the Env section. Format is `KEY=value` with no quotes and no spaces around the `=`. Do not add a variable with an empty value.");
out.push("");
out.push("```");
out.push("JWT_KEY=replace_with_a_long_random_secret");
out.push("GEMINI_KEY=replace_with_your_gemini_key");
out.push("```");
out.push("");
out.push("Add these two later, once you have their values (an empty value is rejected):");
out.push("");
out.push("- `RULES_STORE` = the Gemini File Search store name from the ingest script, e.g. `fileSearchStores/borderpilot-rules-xxxx`");
out.push("- `DATABASE_URL` = the PostgreSQL connection string, only if the project setup did not already connect the database");
out.push("");
out.push("---");
out.push("");
out.push("## Model files");
out.push("");
out.push("Model file names must be lowercase letters only. Sub0 adds the `_` prefix and the `.json` extension, so these become the tables `_account`, `_rule`, `_shipment` and `_document`. Create them in this order, because the later ones reference the earlier ones.");
out.push("");

for (const name of models) {
  out.push(`### Model file: \`${name}\``);
  out.push("");
  out.push("```json");
  out.push(await read(`../models/${name}.json`));
  out.push("```");
  out.push("");
}

out.push("---");
out.push("");
out.push("## ABI files (endpoints)");
out.push("");
out.push("ABI file names may contain hyphens. Name each file exactly as its heading says.");
out.push("");

for (const name of endpoints) {
  out.push(`### ABI file: \`${name}\``);
  out.push("");
  out.push("```json");
  out.push(await read(`../endpoints/${name}.json`));
  out.push("```");
  out.push("");
}

out.push("---");
out.push("");
out.push("## After creating everything");
out.push("");
out.push("1. Publish the project and copy the base URL.");
out.push("2. Load the corridor documents by calling the seed endpoint once: `curl -X POST <base-url>/seed-corridor`");
out.push("3. Optionally delete the `seed-corridor` ABI file afterwards.");
out.push("");

await writeFile(new URL("../SUB0-SPEC.md", import.meta.url), out.join("\n"));
console.log("wrote sub0/SUB0-SPEC.md with", models.length, "models and", endpoints.length, "endpoints");
