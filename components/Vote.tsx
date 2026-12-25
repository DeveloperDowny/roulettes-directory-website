"use client";
import { useEffect, useState } from "react";

const read = (): string[] => { try { return JSON.parse(localStorage.getItem("voted") || "[]"); } catch { return []; } };

export default function Vote({ slug, name, votes }: { slug: string; name: string; votes: number }) {
  const [count, setCount] = useState(votes);
  const [voted, setVoted] = useState(false);
  const [busy, setBusy] = useState(false);
  useEffect(() => setVoted(read().includes(slug)), [slug]);

  async function toggle() {
    setBusy(true);
    try {
      const res = await fetch("/api/vote", { method: "POST", body: JSON.stringify({ slug }) });
      if (res.ok) {
        const r = await res.json();
        setCount(r.votes); setVoted(r.voted);
        const rest = read().filter((s) => s !== slug);
        try { localStorage.setItem("voted", JSON.stringify(r.voted ? [...rest, slug] : rest)); } catch {}
      }
    } catch {} finally { setBusy(false); }
  }

  return (
    <button className="vote" aria-pressed={voted} aria-label={`Upvote ${name}, ${count} votes`} onClick={toggle} disabled={busy}>
      <svg width="12" height="8" viewBox="0 0 12 8" aria-hidden="true"><path d="M6 0l6 8H0z" fill="currentColor" /></svg>{count}
    </button>
  );
}
