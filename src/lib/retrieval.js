/* ------------------------------------------------------------------ *
 * Client-side retrieval simulation. All matching runs in-memory over a
 * seeded mock document set; no external LLM / vector DB calls.
 * ------------------------------------------------------------------ */


const STOP = new Set(("the a an of for to in on at is are what which how when "
  + "do does i my our your with and or vs by from this that these those be as "
  + "it its into per about can could would should tell me show give find need "
  + "please whats what's if any all use used using").split(" "));

export function tokenize(s) {
  return (s || "")
    .toLowerCase()
    .replace(/[^a-z0-9\- ]/g, " ")
    .split(/\s+/)
    .filter((w) => w && w.length > 1 && !STOP.has(w));
}

// score one passage against query tokens; rewards distinctive term hits
export function scorePassage(qTokens, passage, docTitle) {
  const text = ((docTitle || "") + " " + passage.title + " " + passage.text).toLowerCase();
  const words = new Set(text.replace(/[^a-z0-9\- ]/g, " ").split(/\s+/).filter(Boolean));
  let hits = 0, strong = 0;
  const matched = [];
  qTokens.forEach((tok) => {
    if (words.has(tok)) { hits += 1; matched.push(tok); if (tok.length >= 5 || /[0-9\-]/.test(tok)) strong += 1; }
    else if (text.includes(tok)) { hits += 0.6; matched.push(tok); }
  });
  const raw = hits + strong * 0.75;
  return { raw, matched };
}

// returns best match across visible docs + a normalized confidence 0..100
export function retrieve(query, docs) {
  const q = tokenize(query);
  if (q.length === 0) return { empty: true };
  let best = null;
  docs.forEach((doc) => {
    doc.passages.forEach((p, pi) => {
      const { raw, matched } = scorePassage(q, p, doc.title);
      if (!best || raw > best.raw) best = { doc, passage: p, passageIndex: pi, raw, matched };
    });
  });
  if (!best || best.raw === 0) return { empty: false, none: true, tokens: q };
  // normalize: perfect = every query token is a strong distinctive hit
  const ceiling = q.length * 1.75;
  let confidence = Math.round(Math.min(1, best.raw / ceiling) * 100);
  // shape so a couple of solid technical hits already read as usable
  confidence = Math.min(97, Math.round(confidence * 0.55 + Math.min(best.raw, 6) / 6 * 45));
  return { ...best, confidence, tokens: q };
}

// ground the synthesized answer in the retrieved passage (no invention)
export function synthesize(match) {
  const first = match.passage.text.split(/(?<=\.)\s+/).slice(0, 2).join(" ");
  return `According to ${match.doc.sourceId} (${match.doc.title}), ${first}`;
}

// pass the active theme (light or dark) so bands render with the right tokens
export function band(conf, T) {
  if (conf >= 60) return { color: T.green, bg: T.greenBg, label: "High confidence" };
  if (conf >= 25) return { color: T.amber, bg: T.amberBg, label: "Low confidence" };
  return { color: T.red, bg: T.redBg, label: "No usable match" };
}
