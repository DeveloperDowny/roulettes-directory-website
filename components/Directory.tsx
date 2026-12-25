"use client";
import Link from "next/link";
import { useState } from "react";
import type { Card } from "@/lib/db";
import { CATEGORIES } from "@/lib/site";
import Vote from "./Vote";

export default function Directory({ cards, active }: { cards: Card[]; active?: string }) {
  const [q, setQ] = useState("");
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  const shown = cards.filter((c) => {
    const hay = `${c.name} ${c.tagline} ${CATEGORIES[c.category]?.name}`.toLowerCase();
    return words.every((w) => hay.includes(w));
  });
  return (
    <>
      <div className="filters">
        <nav aria-label="Categories">
          <Link href="/#roulettes" aria-current={active ? undefined : "page"}>All</Link>
          {Object.entries(CATEGORIES).map(([slug, c]) => (
            <Link key={slug} href={`/c/${slug}`} aria-current={active === slug ? "page" : undefined}>{c.name}</Link>
          ))}
        </nav>
        <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search roulettes" aria-label="Search roulettes" />
      </div>
      <ul className="grid">
        {shown.map((c) => (
          <li key={c.slug} className={c.featured ? "card featured" : "card"}>
            <span className="emoji" aria-hidden="true">{c.emoji}</span>
            <div>
              <h3><Link href={`/r/${c.slug}`}>{c.name}</Link></h3>
              <p>{c.tagline}</p>
              <small>{c.featured && <b>Featured · </b>}{CATEGORIES[c.category]?.name} · {c.options} options{c.maker_name && ` · by ${c.maker_name}`}</small>
            </div>
            <Vote slug={c.slug} name={c.name} votes={c.votes} />
          </li>
        ))}
      </ul>
      {!shown.length && <p className="empty">No match for “{q}”. <Link href="/submit">Add that roulette</Link>.</p>}
    </>
  );
}
