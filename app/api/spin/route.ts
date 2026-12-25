import { rpc } from "@/lib/db";

export async function POST(req: Request) {
  const { slug } = await req.json().catch(() => ({}));
  if (typeof slug !== "string" || slug.length > 100) return new Response(null, { status: 400 });
  await rpc("roulette_spin", { p_slug: slug });
  return new Response(null, { status: 204 });
}
