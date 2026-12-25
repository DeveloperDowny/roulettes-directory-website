"use server";
import { headers } from "next/headers";
import { ipHash, rpc } from "@/lib/db";
import { parseItems } from "@/lib/items";
import { CATEGORIES } from "@/lib/site";

export type State = { ok?: boolean; error?: string; values?: Record<string, string> };

export async function submit(_: State, form: FormData): Promise<State> {
  const v = Object.fromEntries([...form].map(([k, x]) => [k, String(x).replace(/\r/g, "").trim()]));
  const fail = (error: string): State => ({ error, values: v });
  if (v.website) return { ok: true }; // hidden field that only bots fill in
  if (!v.name || v.name.length < 3 || v.name.length > 60) return fail("Give it a name between 3 and 60 characters.");
  if (!v.tagline || v.tagline.length < 10 || v.tagline.length > 140) return fail("Describe it in 10 to 140 characters.");
  if (!Object.hasOwn(CATEGORIES, v.category ?? "")) return fail("Pick a category.");
  if (!v.items || v.items.length > 20000) return fail("The list needs to be under 20,000 characters.");
  if (parseItems(v.items).length < 2) return fail("Add at least 2 options, one per line.");
  if (v.maker_url && !/^https?:\/\/\S+$/i.test(v.maker_url)) return fail("Your link should start with https://");
  const featured = v.featured === "on";
  if (v.email && !/^\S+@\S+\.\S+$/.test(v.email)) return fail("That email doesn't look right.");
  if (featured && !v.email) return fail("Add your email so we can write to you about the featured spot.");
  try {
    const result = await rpc("roulette_submit", {
      p_ip_hash: ipHash(await headers()), p_name: v.name, p_emoji: v.emoji?.slice(0, 16) ?? "", p_tagline: v.tagline,
      p_category: v.category, p_items: v.items, p_maker_name: v.maker_name?.slice(0, 60), p_maker_url: v.maker_url?.slice(0, 300),
      p_email: v.email?.slice(0, 200), p_wants_featured: featured,
    });
    return result === "ok" ? { ok: true } : fail("That's a lot of roulettes for one day. Please try again tomorrow.");
  } catch (e) {
    console.error(e);
    return fail("That didn't save. Your text is still here, so please try again in a minute.");
  }
}
