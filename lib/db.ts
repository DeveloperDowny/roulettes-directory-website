import "server-only";
import { createHash } from "node:crypto";
import { parseItems } from "./items";

const URL_ = process.env.SUPABASE_URL!;
const KEY = process.env.SUPABASE_KEY!;
const SECRET = process.env.ROULETTE_SECRET!;

export type Roulette = {
  slug: string; name: string; emoji: string; tagline: string; category: string; items: string; note: string | null;
  maker_name: string | null; maker_url: string | null; featured: boolean; votes: number; spins: number;
};
export type Card = Omit<Roulette, "items" | "note" | "maker_url"> & { options: number };

// Cached for a minute, so approving or featuring a roulette in Supabase shows up on its own.
export async function getRoulettes(): Promise<Roulette[]> {
  const res = await fetch(
    `${URL_}/rest/v1/roulette_lists?select=slug,name,emoji,tagline,category,items,note,maker_name,maker_url,featured,votes,spins&order=featured.desc,votes.desc,spins.desc,id`,
    { headers: { apikey: KEY }, next: { revalidate: 60 } });
  if (!res.ok) throw new Error(`Supabase answered ${res.status}`);
  return res.json();
}

export const toCard = ({ items, note, maker_url, ...r }: Roulette): Card => ({ ...r, options: parseItems(items).length });

export async function rpc(fn: "roulette_submit" | "roulette_vote" | "roulette_spin", args: Record<string, unknown>) {
  const res = await fetch(`${URL_}/rest/v1/rpc/${fn}`, {
    method: "POST", cache: "no-store",
    headers: { apikey: KEY, "Content-Type": "application/json" },
    body: JSON.stringify({ p_secret: SECRET, ...args }),
  });
  if (!res.ok) throw new Error(`${fn}: ${res.status} ${await res.text()}`);
  const body = await res.text();
  return body ? JSON.parse(body) : null;
}

// IP addresses are only ever stored as a keyed hash, to limit spam.
export function ipHash(h: Headers) {
  const ip = h.get("x-real-ip") || h.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  return createHash("sha256").update(`${SECRET}:${ip}`).digest("hex");
}
