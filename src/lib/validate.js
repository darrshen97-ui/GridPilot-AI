/* Input validation rules shared by the search bar and upload form.
 *
 * All rendering goes through React's JSX text interpolation, which
 * HTML-escapes by default, so these limits are about data hygiene and
 * abuse resistance (oversized payloads, control characters, whitespace
 * spoofing) rather than being the only line of XSS defense.
 */

export const LIMITS = {
  query: 300,
  title: 120,
  sourceId: 40,
  ref: 60,
  passage: 5000,
};

// strip control characters (keep \n and \t in multi-line text), collapse
// leading/trailing whitespace
export function cleanText(value, { multiline = false } = {}) {
  // eslint-disable-next-line no-control-regex
  const pattern = multiline
    ? /[\u0000-\u0008\u000B-\u001F\u007F]/g // keep \n and \t
    : /[\u0000-\u001F\u007F]/g;
  return (value || "").replace(pattern, "").trim();
}

export function clampLength(value, max) {
  return value.length > max ? value.slice(0, max) : value;
}

// Source IDs are displayed in monospace chips and used as identifiers in
// the UI; restrict to a conservative printable set.
export function isValidSourceId(value) {
  return /^[A-Za-z0-9][A-Za-z0-9 ._\/-]{0,39}$/.test(value);
}

export function validateUpload({ title, sourceId, ref, text, roles }) {
  const errors = {};
  const cTitle = clampLength(cleanText(title), LIMITS.title);
  const cSourceId = clampLength(cleanText(sourceId), LIMITS.sourceId);
  const cRef = clampLength(cleanText(ref), LIMITS.ref);
  const cText = clampLength(cleanText(text, { multiline: true }), LIMITS.passage);

  if (!cTitle) errors.title = "Title is required.";
  if (!cSourceId) errors.sourceId = "Source ID is required.";
  else if (!isValidSourceId(cSourceId)) errors.sourceId = "Use letters, numbers, spaces, dots, dashes, or slashes only.";
  if (!cText) errors.text = "Passage text is required.";
  else if (cText.length < 20) errors.text = "Passage text is too short to be a citable source (min 20 characters).";
  if (!roles || roles.length === 0) errors.roles = "Select at least one role.";

  return {
    ok: Object.keys(errors).length === 0,
    errors,
    cleaned: { title: cTitle, sourceId: cSourceId, ref: cRef, text: cText },
  };
}
