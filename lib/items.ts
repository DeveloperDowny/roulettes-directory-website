// List format, one option per line: "Option, weight". The weight is optional (default 1).
// "$" is accepted as a stand-in for a comma, so lists made for the older selector still work.
export type Item = { text: string; url?: string; weight: number };

export function parseItems(raw: string): Item[] {
  return raw.split("\n").flatMap((line) => {
    line = line.trim();
    if (!line) return [];
    const m = line.match(/^(.*),\s*(\d+(?:\.\d+)?)$/);
    const weight = m ? Number(m[2]) : 1;
    let text = (m ? m[1] : line).trim();
    const url = text.match(/https?:\/\/\S+$/)?.[0];
    if (url) text = text.slice(0, -url.length).trim().replace(/[$,]$/, "").trim();
    text = text.replace(/\s*\$/g, ",");
    if (!(weight > 0) || !(text || url)) return [];
    return [{ text: text || url!, url, weight }];
  });
}

export function pick(items: Item[], last?: Item): Item {
  const pool = items.length > 1 ? items.filter((i) => i !== last) : items;
  let n = Math.random() * pool.reduce((s, i) => s + i.weight, 0);
  for (const i of pool) if ((n -= i.weight) < 0) return i;
  return pool[pool.length - 1];
}
