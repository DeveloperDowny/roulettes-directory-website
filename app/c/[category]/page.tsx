import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Directory from "@/components/Directory";
import { getRoulettes, toCard } from "@/lib/db";
import { CATEGORIES } from "@/lib/site";

export const revalidate = 60;
export const dynamicParams = false;
type Props = { params: Promise<{ category: string }> };

export const generateStaticParams = () => Object.keys(CATEGORIES).map((category) => ({ category }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { category } = await params;
  const c = CATEGORIES[category];
  return c ? { title: `${c.name} roulettes`, description: `${c.headline} ${c.blurb}`, alternates: { canonical: `/c/${category}` } } : {};
}

export default async function Page({ params }: Props) {
  const { category } = await params;
  const c = CATEGORIES[category];
  if (!c) notFound();
  const cards = (await getRoulettes()).filter((r) => r.category === category).map(toCard);
  return (
    <>
      <div className="page-head"><h1>{c.headline}</h1><p className="lead">{c.blurb}</p></div>
      <Directory cards={cards} active={category} />
    </>
  );
}
