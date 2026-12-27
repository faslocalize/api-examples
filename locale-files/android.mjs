// How it works: https://faslocalize.com/docs/files
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { translate } from "./fas.mjs";

const [from, to] = process.argv.slice(2);
const RESOURCE =
  /<(string(?:-array)?|plurals)\s[^>]*?name="([^"]+)"[^>]*(?<!\/)>[\s\S]*?<\/\1>/g;
const TEXT = /(<(string|item)(?:\s[^>]*)?(?<!\/)>)([\s\S]*?)(<\/\2>)/g;

// Not needed in values-vi: comments, strings that are not for translation,
// and all plural forms but "other", which Android takes when a form is missing.
const FIXED =
  /\s*<(string(?:-array)?|plurals)\s[^>]*translatable="false"[^>]*>[\s\S]*?<\/\1>/g;
const FORMS =
  /\s*<item\s+quantity="(?:zero|one|two|few|many)"\s*>[\s\S]*?<\/item>/g;
const xml = readFileSync(from, "utf8")
  .replace(/\s*<!--[\s\S]*?-->/g, "")
  .replace(FIXED, "")
  .replace(FORMS, "");

// What the Vietnamese file already has stays. Only the rest is sent.
const old = existsSync(to) ? readFileSync(to, "utf8") : "";
const have = new Map();
for (const [text, kind, name] of old.matchAll(RESOURCE)) {
  have.set(kind + name, text);
}

// Android writes \' and \n where a person reads ' and a new line.
// Tags such as <b> or <xliff:g> go along.
const letter = (all, hex) => String.fromCharCode(parseInt(hex, 16));
const read = (text) =>
  text
    .trim()
    .replace(/\s+/g, " ")
    .replace(/^"(.*)"$/, "$1")
    .replace(/\\n/g, "\n")
    .replace(/\\u([\da-fA-F]{4})/g, letter)
    .replace(/\\(['"@?])/g, "$1")
    .replace(/&amp;(?!(?:lt|gt|quot|apos|#\w+);)/g, "&");
const write = (text) =>
  text
    .replace(/&(?!(?:lt|gt|quot|apos|#\w+);)/g, "&amp;")
    .replace(/<[^>]+>|['"]/g, (part) => (part.length > 1 ? part : "\\" + part))
    .replace(/\n/g, "\\n")
    .replace(/^[@?]/, "\\$&");
const tags = (text) =>
  (text.match(/<[^>]+>|&[lg]t;|\]\]>/g) ?? []).sort().join("");
// A reference such as @string/name is no text.
const isText = (text) => text.trim() && !/^\s*[@?][\w:]+\//.test(text);

const lines = [];
for (const [resource, kind, key] of xml.matchAll(RESOURCE)) {
  if (have.has(kind + key)) continue;
  for (const [, , , text] of resource.matchAll(TEXT)) {
    if (!isText(text)) continue;
    const id = String(lines.length);
    lines.push({ id, source: read(text), context: { key } });
  }
}
const vietnamese = await translate(lines);

// A string with a failed line is left out: Android shows the original,
// and the next run sends it again.
let i = 0;
const result = xml.replace(RESOURCE, (resource, kind, name) => {
  if (have.has(kind + name)) return have.get(kind + name);
  let complete = true;
  const done = resource.replace(TEXT, (all, open, tag, text, close) => {
    if (!isText(text)) return all;
    const line = vietnamese.get(String(i++)) ?? "";
    if (!line || tags(line) !== tags(text)) complete = false;
    return open + write(line) + close;
  });
  return complete ? done : "";
});
mkdirSync(dirname(to), { recursive: true });
writeFileSync(to, result);
