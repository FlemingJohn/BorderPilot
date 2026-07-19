# Seeding the database

Load the 23 Abidjan to Lagos corridor rules into the `corridor_rule` table **after** the `corridor_rule` model exists in Sub0 (creating the model creates the table).

## Option A — Sub0 seed endpoint (recommended, no console needed)

LingoQL has no SQL console, so seed through Sub0. `../endpoints/seed-corridor.json` is a one-shot endpoint that clears and bulk inserts all 23 rows. Create it like any endpoint, then call it once:

```
curl -X POST https://your-sub0-base-url/seed-corridor
```

Delete the endpoint afterwards if you want. Regenerate it after editing the seed JSON with `node generate-seed-endpoint.mjs`.

## Option B — direct connection (only if your machine can reach the database)

```
cd sub0/db
npm install
node seed-db.mjs "postgresql://user:pass@host:port/db"
```

LingoQL's public endpoint fronts PostgreSQL through a proxy, so a plain client may not connect from every environment. If it does not, use Option A. `seed.sql` is also here if you ever get a real SQL console.

## Regenerating seed.sql

If you edit `sub0/seed/corridor_rules.abidjan-lagos.json`, regenerate the SQL:

```
node generate-seed-sql.mjs
```

## Security

Never commit a real connection string. Pass it as an argument or environment variable only. If you pasted it somewhere shared, rotate the database password in LingoQL.
