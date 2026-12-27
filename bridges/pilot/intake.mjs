// A request records an intention only. A payment is handled separately by Vladimir.
export const cohort = "pilot-2027-01-10";
export const start = Date.parse("2027-01-10T10:00:00Z");

export const allowed = (path, now) => now < start
  ? path === "intro" || path === "advance"
  : path === "continue";

const text = (s, max) => typeof s === "string" && s.length <= max &&
  !/[\x00-\x09\x0b\x0c\x0e-\x1f\x7f\u202a-\u202e\u2066-\u2069]/u.test(s);
const single = (s, max) => text(s, max) && s.trim() && !/[\r\n\u2028\u2029]/u.test(s);

export function validate(data, now = Date.now()) {
  if (!data || data.cohort !== cohort || !["ru", "en"].includes(data.lang)) return "cohort";
  if (!allowed(data.path, now)) return "path";
  if (!single(data.person, 100)) return "person";
  if (!text(data.note, 800)) return "note";
  return "";
}
