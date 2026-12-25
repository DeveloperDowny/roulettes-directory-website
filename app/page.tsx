import type { Metadata } from "next";
import Link from "next/link";
import Directory from "@/components/Directory";
import Spinner from "@/components/Spinner";
import { getRoulettes, toCard } from "@/lib/db";

export const revalidate = 60;
export const metadata: Metadata = { alternates: { canonical: "/" } };

const FAQ = [
  ["Is it free?", "Yes. Every roulette, every spin. There is no login."],
  ["Is it really random?", "Yes. Some options carry more weight, so they come up more often. Each roulette page lists all of its options."],
  ["What if I don't like the answer?", "Spin again. If you feel let down by the answer, you just found out what you wanted."],
  ["Can I add my own?", "Yes. Paste a list, one option per line. We check each one by hand before it goes live."],
];

export default async function Home() {
  const all = await getRoulettes();
  const cards = all.map(toCard);
  const options = cards.reduce((n, c) => n + c.options, 0);
  const hero = all.find((r) => r.slug === "gentle-roulette") ?? all[0];
  return (
    <>
      <section className="hero">
        <div>
          <h1>Can’t decide? Spin it.</h1>
          <p className="lead">You lose 20 minutes choosing what to do. A roulette picks in 2 seconds, so you can start.</p>
          <p className="proof">{all.length} roulettes. {options.toLocaleString("en")} options. Free, no login.</p>
          <a className="textlink" href="#roulettes">Browse all roulettes</a>
        </div>
        {hero && (
          <div className="demo">
            <p className="demo-name"><span aria-hidden="true">{hero.emoji}</span> <Link href={`/r/${hero.slug}`}>{hero.name}</Link></p>
            <Spinner slug={hero.slug} items={hero.items} idle="What should I do right now?" />
          </div>
        )}
      </section>

      <section id="roulettes">
        <h2>Pick a roulette. It picks the rest.</h2>
        <Directory cards={cards} />
      </section>

      <section className="split">
        <div>
          <h2>Choosing is the tiring part</h2>
          <p>You open a video app to find a workout. 15 minutes later you have watched four trailers for workouts and done none.</p>
          <p>A roulette removes the choice. You get one answer, close the tab, and do it.</p>
        </div>
        <div>
          <h2>Have a list? Make it a roulette</h2>
          <p>Your saved articles, dinner ideas or date nights. Paste the list, and it gets its own page that anyone can spin.</p>
          <Link className="btn" href="/submit">Submit a roulette</Link>
        </div>
      </section>

      <section className="faq">
        <h2>Questions</h2>
        {FAQ.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
      </section>
    </>
  );
}
