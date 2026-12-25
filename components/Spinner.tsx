"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { parseItems, pick, type Item } from "@/lib/items";

export default function Spinner({ slug, items: raw, idle }: { slug: string; items: string; idle: string }) {
  const items = useMemo(() => parseItems(raw), [raw]);
  const [shown, setShown] = useState<Item>();
  const [spinning, setSpinning] = useState(false);
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  function spin() {
    const result = pick(items, shown);
    fetch("/api/spin", { method: "POST", body: JSON.stringify({ slug }), keepalive: true }).catch(() => {});
    setCopied(false);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return setShown(result);
    setSpinning(true);
    // A few options drift past, slower each time, then it settles.
    const steps = [110, 130, 160, 200, 260, 340];
    let last: Item | undefined;
    const next = (i: number) => {
      if (i === steps.length) { setShown(result); setSpinning(false); return; }
      setShown((last = pick(items, last)));
      timer.current = setTimeout(() => next(i + 1), steps[i]);
    };
    next(0);
  }

  const done = shown && !spinning;
  return (
    <div className="spinner">
      <div className={`window ${spinning ? "moving" : done ? "landed" : ""}`}>
        <p aria-live={spinning ? "off" : "polite"} className={shown ? "" : "idle"}>{shown ? shown.text : idle}</p>
      </div>
      <div className="actions">
        <button className="btn" onClick={spin} disabled={spinning}>{done ? "Spin again" : "Spin"}</button>
        {done && shown.url && <a className="btn soft" href={shown.url} target="_blank" rel="nofollow noopener">Open it</a>}
        {done && <button className="btn soft" onClick={() => navigator.clipboard.writeText([shown.text, shown.url].filter(Boolean).join(" ")).then(() => setCopied(true), () => {})}>{copied ? "Copied" : "Copy"}</button>}
      </div>
    </div>
  );
}
