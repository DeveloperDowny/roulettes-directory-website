"use client";
import Link from "next/link";
import { useActionState } from "react";
import { CATEGORIES } from "@/lib/site";
import { submit, type State } from "./actions";

export default function SubmitForm() {
  const [state, action, pending] = useActionState<State, FormData>(submit, {});
  const v = state.values ?? {};
  if (state.ok) return (
    <div className="demo" role="status">
      <h2>Got it. Thank you.</h2>
      <p>We read every roulette by hand. Yours goes live once it is approved.</p>
      <Link className="btn" href="/">Back to the roulettes</Link>
    </div>
  );
  return (
    <form action={action} className="form" key={JSON.stringify(v)}>
      <div className="row">
        <label>Name<input name="name" required minLength={3} maxLength={60} defaultValue={v.name} placeholder="Dinner Roulette" /></label>
        <label className="tiny">Emoji<input name="emoji" maxLength={8} defaultValue={v.emoji} placeholder="🍜" /></label>
      </div>
      <label>One line about it<input name="tagline" required minLength={10} maxLength={140} defaultValue={v.tagline} placeholder="Stop asking what's for dinner. Spin it." /></label>
      <label>Category
        <select name="category" required defaultValue={v.category ?? ""}>
          <option value="" disabled>Choose one</option>
          {Object.entries(CATEGORIES).map(([slug, c]) => <option key={slug} value={slug}>{c.name}</option>)}
        </select>
      </label>
      <label>Options, one per line
        <textarea name="items" required rows={8} maxLength={20000} defaultValue={v.items} placeholder={"Ramen, 1\nTacos, 1\nLeftovers, 2"} />
        <small>The number is optional. A 2 comes up twice as often as a 1. You can end an option with a link.</small>
      </label>
      <div className="row">
        <label>Your name (optional)<input name="maker_name" maxLength={60} defaultValue={v.maker_name} autoComplete="name" /></label>
        <label>Your link (optional)<input name="maker_url" type="url" maxLength={300} defaultValue={v.maker_url} placeholder="https://" /></label>
      </div>
      <label>Email (optional)<input name="email" type="email" maxLength={200} defaultValue={v.email} autoComplete="email" />
        <small>Never shown on the site. We only use it to write to you about this roulette.</small>
      </label>
      <label className="check" id="featured"><input name="featured" type="checkbox" defaultChecked={v.featured === "on"} />
        <span><b>I want the featured spot.</b> Your roulette sits at the top of the directory and its category, for a one-time fee. We’ll email you the details. Normal listings are free.</span>
      </label>
      <input name="website" className="hp" tabIndex={-1} autoComplete="off" aria-hidden="true" />
      {state.error && <p className="error" role="alert">{state.error}</p>}
      <button className="btn" disabled={pending}>{pending ? "Sending" : "Submit roulette"}</button>
    </form>
  );
}
