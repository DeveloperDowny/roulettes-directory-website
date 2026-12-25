# Roulette Directory

A directory of roulettes that decide for you. Next.js (frontend and backend) on Vercel, data in Supabase.

## Run it

```
cp .env.example .env.local   # fill in the key and secret
npm install
npm run dev
```

## Data

The tables share the `knew-it` Supabase project and are all prefixed `roulette_`. The schema is in `supabase/001_init.sql`.

Everything below is done in the Supabase table editor and shows on the site within about a minute:

- **Approve a submission:** in `roulette_submissions`, change `status` from `pending` to `approved`. It is published automatically.
- **Reject one:** change `status` to `rejected`.
- **Feature a paying maker:** in `roulette_lists`, set `featured` to `true`. Their email is in `roulette_submissions`, and `wants_featured` shows who asked.
- **Edit a list:** change `items` in `roulette_lists`. One option per line, `Option, weight`. An option can end with a link.

The browser never writes to Supabase. Submissions, votes and spin counts go through the Next.js server, which holds `ROULETTE_SECRET`. The database stores only its hash.

`seed/roulettes.json` holds the first 23 roulettes. They are already loaded, so `npm run seed` is only for a fresh database.
