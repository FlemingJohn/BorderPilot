# Seeding the database

Two ways to load the 23 Abidjan to Lagos corridor rules into the `corridor_rule` table. Do either one **after** the `corridor_rule` model exists in Sub0 (creating the model creates the table).

## Option A — SQL console (most reliable)

Open the SQL console for your LingoQL PostgreSQL database (or use `psql`) and run the contents of `seed.sql`. It clears any existing Cote d'Ivoire to Nigeria rows first, then inserts all 23, so it is safe to run again.

## Option B — from a machine that can reach the database

```
cd sub0/db
npm install
node seed-db.mjs "postgresql://user:pass@host:port/db"
```

Note: LingoQL's public endpoint fronts PostgreSQL through a proxy, so a plain client may not connect from every environment. If it does not, use Option A.

## Regenerating seed.sql

If you edit `sub0/seed/corridor_rules.abidjan-lagos.json`, regenerate the SQL:

```
node generate-seed-sql.mjs
```

## Security

Never commit a real connection string. Pass it as an argument or environment variable only. If you pasted it somewhere shared, rotate the database password in LingoQL.
