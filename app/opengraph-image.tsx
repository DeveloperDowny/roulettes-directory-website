import { ImageResponse } from "next/og";
export const alt = "Can't decide? Spin it. Roulette Directory";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export default function Image() {
  return new ImageResponse(
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", padding: 90, background: "#1d5f63", color: "#fff" }}>
      <div style={{ fontSize: 124, letterSpacing: -4 }}>Can’t decide?</div>
      <div style={{ fontSize: 124, letterSpacing: -4, color: "#f2b87e" }}>Spin it.</div>
      <div style={{ fontSize: 40, marginTop: 40, opacity: 0.85 }}>Free roulettes that decide for you.</div>
    </div>, size);
}
