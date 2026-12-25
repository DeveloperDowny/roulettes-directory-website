import type { Metadata } from "next";
import { Figtree } from "next/font/google";
import Link from "next/link";
import { CATEGORIES, SITE_NAME, SITE_URL } from "@/lib/site";
import "./globals.css";

const font = Figtree({ subsets: ["latin"], variable: "--font" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: `Can't decide? Spin it. | ${SITE_NAME}`, template: `%s | ${SITE_NAME}` },
  description: "Free roulettes that decide for you: what to learn, how to move, how to calm down. One tap, one answer. No login.",
  openGraph: { siteName: SITE_NAME, type: "website" },
  twitter: { card: "summary_large_image" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={font.variable}>
      <body>
        <header className="top wrap">
          <Link href="/" className="logo"><i aria-hidden="true" />{SITE_NAME}</Link>
          <Link href="/submit" className="btn soft small">Submit yours</Link>
        </header>
        <main className="wrap">{children}</main>
        <footer className="wrap">
          <nav aria-label="Footer">
            {Object.entries(CATEGORIES).map(([slug, c]) => <Link key={slug} href={`/c/${slug}`}>{c.name} roulettes</Link>)}
            <Link href="/submit">Submit a roulette</Link>
            <Link href="/submit#featured">Get featured</Link>
          </nav>
          <p>Made for people with 40 tabs open and no idea where to start.</p>
        </footer>
      </body>
    </html>
  );
}
