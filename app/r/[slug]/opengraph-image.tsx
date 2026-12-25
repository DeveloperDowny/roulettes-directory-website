import { ImageResponse } from "next/og";
import { getRoulettes } from "@/lib/db";

export const alt = "Spin this roulette on Roulette Directory";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const r = (await getRoulettes()).find((r) => r.slug === slug);
  return new ImageResponse(
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", padding: 90, background: "#1d5f63", color: "#fff" }}>
      <div style={{ fontSize: 60, color: "#f2b87e" }}>{r?.name ?? "Roulette Directory"}</div>
      <div style={{ fontSize: 80, letterSpacing: -2, lineHeight: 1.1, marginTop: 24 }}>{r?.tagline ?? "Can’t decide? Spin it."}</div>
    </div>, size);
}
