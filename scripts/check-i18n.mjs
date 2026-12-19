// Fails when English and Ukrainian message catalogs do not have the same keys.
import { readFileSync } from "node:fs";

const load = (locale) => JSON.parse(readFileSync(new URL(`../messages/${locale}.json`, import.meta.url), "utf8"));
const keys = (obj, prefix = "") =>
  Object.entries(obj).flatMap(([k, v]) => (typeof v === "object" ? keys(v, `${prefix}${k}.`) : [`${prefix}${k}`]));

const en = new Set(keys(load("en")));
const uk = new Set(keys(load("uk")));
const missing = [...en].filter((k) => !uk.has(k)).map((k) => `uk is missing ${k}`);
const extra = [...uk].filter((k) => !en.has(k)).map((k) => `uk has extra ${k}`);
const problems = [...missing, ...extra];
if (problems.length) {
  console.error(problems.join("\n"));
  process.exit(1);
}
console.log(`i18n OK: ${en.size} keys in en and uk`);
