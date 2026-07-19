import { readFile, writeFile } from "node:fs/promises";

const raw = await readFile(new URL("../seed/corridor_rules.abidjan-lagos.json", import.meta.url), "utf8");
const rows = JSON.parse(raw);

const q = (value) => "'" + String(value).replace(/'/g, "''") + "'";
const bool = (value) => (value ? "true" : "false");

const lines = rows.map((r) =>
  "  (" +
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
);

const sql =
  "DELETE FROM corridor_rule WHERE origin_country = 'Cote d''Ivoire' AND destination_country = 'Nigeria';\n\n" +
  "INSERT INTO corridor_rule\n" +
  "  (origin_country, destination_country, hs_chapter, product_category, document_name, issuing_body, phase, is_mandatory, step_order, notes)\n" +
  "VALUES\n" +
  lines.join(",\n") +
  ";\n";

await writeFile(new URL("./seed.sql", import.meta.url), sql);
console.log("wrote seed.sql with", rows.length, "rows");
