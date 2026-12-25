// Sends seed/roulettes.json to Supabase as pending submissions. Run once with `npm run seed`, then approve them.
import { readFileSync } from "node:fs";
const { SUPABASE_URL, SUPABASE_KEY, ROULETTE_SECRET } = process.env;
for (const r of JSON.parse(readFileSync(new URL("./roulettes.json", import.meta.url)))) {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/roulette_submit`, {
    method: "POST", headers: { apikey: SUPABASE_KEY, "Content-Type": "application/json" },
    body: JSON.stringify({ p_secret: ROULETTE_SECRET, p_ip_hash: null, p_name: r.name, p_emoji: r.emoji, p_tagline: r.tagline, p_category: r.category, p_items: r.items, p_note: r.note }),
  });
  console.log(r.name, res.status, await res.text());
}
