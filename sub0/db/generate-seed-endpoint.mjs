import { readFile, writeFile } from "node:fs/promises";

const raw = await readFile(new URL("../seed/corridor_rules.abidjan-lagos.json", import.meta.url), "utf8");
const rows = JSON.parse(raw);

const q = (value) => "'" + String(value).replace(/'/g, "''") + "'";
const bool = (value) => (value ? "true" : "false");

const values = rows
  .map((r) =>
    "(" +
    [
      q(r.origin_country),
      q(r.destination_country),
      q(r.hs_chapter),
      q(r.product_category),
      q(r.document_name),
      q(r.issuing_body),
      q(r.phase),
      bool(r.is_mandatory),
      r.step_order,
      q(r.notes)
    ].join(", ") +
    ")"
  )
  .join(", ");

const del = "DELETE FROM corridor_rule WHERE origin_country = 'Cote d''Ivoire' AND destination_country = 'Nigeria'";
const ins =
  "INSERT INTO corridor_rule (origin_country, destination_country, hs_chapter, product_category, document_name, issuing_body, phase, is_mandatory, step_order, notes) VALUES " +
  values;

const endpoint = {
  id: "seed-corridor-01",
  resource: "seed-corridor",
  actionables: [
    { id: 1, mode: "QUERY", sql_query: { query: del, parameters: [] } },
    { id: 2, mode: "QUERY", sql_query: { query: ins, parameters: [] } }
  ],
  returnables: []
};

await writeFile(new URL("../endpoints/seed-corridor.json", import.meta.url), JSON.stringify(endpoint, null, 2) + "\n");
console.log("wrote endpoints/seed-corridor.json with", rows.length, "rows");
