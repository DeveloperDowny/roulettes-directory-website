import Link from "next/link";
export default function NotFound() {
  return <div className="single"><h1>That roulette isn’t here.</h1><p className="lead">It may have moved, or it isn’t approved yet.</p><Link className="btn" href="/">See all roulettes</Link></div>;
}
