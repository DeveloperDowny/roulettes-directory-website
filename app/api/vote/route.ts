import { cookies } from "next/headers";
import { ipHash, rpc } from "@/lib/db";

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;

export async function POST(req: Request) {
  const { slug } = await req.json().catch(() => ({}));
  if (typeof slug !== "string" || slug.length > 100) return new Response(null, { status: 400 });
  const jar = await cookies();
  let voter = jar.get("voter")?.value;
  if (!voter || !UUID.test(voter)) voter = crypto.randomUUID();
  const [row] = await rpc("roulette_vote", { p_slug: slug, p_voter: voter, p_ip_hash: ipHash(req.headers) });
  if (!row) return new Response(null, { status: 404 });
  jar.set("voter", voter, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", maxAge: 31536000 });
  return Response.json(row);
}
