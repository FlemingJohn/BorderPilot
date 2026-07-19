import { readFile } from "node:fs/promises";
import pg from "pg";

const conn = process.argv[2] || process.env.DATABASE_URL;
if (!conn) {
  console.error('Usage: node seed-db.mjs "postgresql://user:pass@host:port/db"');
  process.exit(1);
}

const host = new URL(conn.replace(/^postgres(ql)?:/, "http:")).hostname;
const client = new pg.Client({ connectionString: conn, ssl: { rejectUnauthorized: false, servername: host } });

async function main() {
  await client.connect();
  const ping = await client.query("SELECT 1 AS ok");
  console.log("connected:", ping.rows[0].ok === 1);

  const exists = await client.query("SELECT to_regclass('corridor_rule') AS name");
  if (!exists.rows[0].name) {
    console.log("");
    console.log("The corridor_rule table does not exist yet.");
    console.log("Create the corridor_rule model in Sub0 first, then run this again.");
    await client.end();
    return;
  }

  const raw = await readFile(new URL("../seed/corridor_rules.abidjan-lagos.json", import.meta.url), "utf8");
  const rows = JSON.parse(raw);

  await client.query("DELETE FROM corridor_rule WHERE origin_country = $1 AND destination_country = $2", ["Cote d'Ivoire", "Nigeria"]);

  let inserted = 0;
  for (const r of rows) {
    await client.query(
      "INSERT INTO corridor_rule (origin_country, destination_country, hs_chapter, product_category, document_name, issuing_body, phase, is_mandatory, step_order, notes) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)",
      [r.origin_country, r.destination_country, r.hs_chapter, r.product_category, r.document_name, r.issuing_body, r.phase, r.is_mandatory, r.step_order, r.notes]
    );
    inserted++;
  }
  console.log("inserted", inserted, "corridor rules");
  await client.end();
}

main().catch((error) => {
  console.error("seed failed:", error.message);
  process.exit(1);
});
