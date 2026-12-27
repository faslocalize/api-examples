// How it works: https://faslocalize.com/docs/files
import { readFileSync, writeFileSync } from "node:fs";
import { translate } from "./fas.mjs";

const [from, to] = process.argv.slice(2);
const UNIT = /<trans-unit\b[^>]*>[\s\S]*?<\/trans-unit>/g;
// Suggestions of other tools (alt-trans) are left out.
const xml = readFileSync(from, "utf8")
  .replace(/\s*<alt-trans\b[\s\S]*?<\/alt-trans>/g, "");

const inside = (unit, tag) => {
  const whole = "<" + tag + "(?:\\s[^>]*)?(?<!/)>([\\s\\S]*?)</" + tag + ">";
  return unit.match(new RegExp(whole))?.[1].trim() ?? "";
};
const isOpen = (unit) => {
  const [source, target] = [inside(unit, "source"), inside(unit, "target")];
  if (!source || /^<trans-unit[^>]*translate="no"/.test(unit)) return false;
  if (!target || target === source) return true;
  return /<target[^>]*state="(?:new|needs-translation)"/.test(unit);
};

// Tags inside a line go along and must come back.
// The translator sees a plain & instead of &amp;
const read = (text) => text.replace(/&amp;(?!(?:lt|gt|quot|apos|#\w+);)/g, "&");
const write = (text) => text.replace(/&(?!(?:lt|gt|quot|apos|#\w+);)/g, "&amp;");
const tags = (text) => (text.match(/<[^>]+>|&[lg]t;/g) ?? []).sort().join("");

const lines = (xml.match(UNIT) ?? []).filter(isOpen).map((unit, i) => ({
  id: String(i),
  source: read(inside(unit, "source")),
}));
const language = xml.match(/source-language="([^"]+)"/)?.[1];
const vietnamese = await translate(lines, language);

// The translation stands after the source and its seg-source.
const TARGET = /\s*<target\b[^>]*?(?:\/>|>[\s\S]*?<\/target>)/;
const SOURCE =
  /(\s*)<source\b[\s\S]*?<\/source>(?:\s*<seg-source\b[\s\S]*?<\/seg-source>)?/;
let i = 0;
const units = xml.replace(UNIT, (unit) => {
  if (!isOpen(unit)) return unit;
  const text = vietnamese.get(String(i++));
  // A line that lost a tag stays open for you.
  if (!text || tags(text) !== tags(inside(unit, "source"))) return unit;
  const target = "<target>" + write(text) + "</target>";
  return unit
    .replace(TARGET, "")
    .replace(SOURCE, (all, space) => all + space + target);
});
const result = units.replace(/<file\b[^>]*>/g, (tag) =>
  tag
    .replace(/\s+target-language="[^"]*"/, "")
    .replace("<file", '<file target-language="vi"'),
);
writeFileSync(to, result);
