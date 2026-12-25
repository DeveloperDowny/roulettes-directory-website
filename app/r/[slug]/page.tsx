import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Spinner from "@/components/Spinner";
import Vote from "@/components/Vote";
import { getRoulettes } from "@/lib/db";
import { parseItems } from "@/lib/items";
import { CATEGORIES } from "@/lib/site";

export const revalidate = 60;
type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return (await getRoulettes()).map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const r = (await getRoulettes()).find((r) => r.slug === slug);
  if (!r) return {};
  const description = `${r.tagline} ${parseItems(r.items).length} options. Free, one tap, no login.`;
  return { title: r.name, description, alternates: { canonical: `/r/${slug}` }, openGraph: { title: r.name, description } };
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  const all = await getRoulettes();
  const r = all.find((r) => r.slug === slug);
  if (!r) notFound();
  const items = parseItems(r.items);
  const related = all.filter((x) => x.category === r.category && x.slug !== slug).slice(0, 4);
  return (
    <article className="single">
      <Link className="textlink" href={`/c/${r.category}`}>{CATEGORIES[r.category]?.name} roulettes</Link>
      <div className="title">
        <h1><span aria-hidden="true">{r.emoji}</span> {r.name}</h1>
        <Vote slug={r.slug} name={r.name} votes={r.votes} />
      </div>
      <p className="lead">{r.tagline}</p>
      <div className="demo"><Spinner slug={r.slug} items={r.items} idle="Tap Spin for one answer." /></div>
      {r.maker_name && <p className="muted">Made by {r.maker_url ? <a href={r.maker_url} rel="nofollow ugc noopener" target="_blank">{r.maker_name}</a> : r.maker_name}</p>}
      {r.note && <p className="muted">{r.note}</p>}
      <details>
        <summary>See all {items.length} options</summary>
        <ul>{items.map((i, n) => <li key={n}>{i.url ? <a href={i.url} rel="nofollow ugc noopener" target="_blank">{i.text}</a> : i.text}</li>)}</ul>
      </details>
      {related.length > 0 && (
        <section>
          <h2>Spin another</h2>
          <ul className="related">{related.map((x) => <li key={x.slug}><Link href={`/r/${x.slug}`}><span aria-hidden="true">{x.emoji}</span> {x.name}</Link></li>)}</ul>
        </section>
      )}
    </article>
  );
}
