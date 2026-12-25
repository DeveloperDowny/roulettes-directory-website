import type { Metadata } from "next";
import SubmitForm from "./SubmitForm";

export const metadata: Metadata = {
  title: "Submit a roulette", alternates: { canonical: "/submit" },
  description: "Paste a list and get a page anyone can spin. Free, no login.",
};

export default function Page() {
  return (
    <div className="single">
      <h1>Paste a list. Get a roulette.</h1>
      <p className="lead">It gets its own page and a link you can share. Free, no login.</p>
      <SubmitForm />
    </div>
  );
}
