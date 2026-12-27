// How it works: https://faslocalize.com/docs/files
import { readFileSync, writeFileSync } from "node:fs";
import gettextParser from "gettext-parser";
import { translate } from "./fas.mjs";

const [file] = process.argv.slice(2);
const po = gettextParser.po.parse(readFileSync(file));
const open = Object.values(po.translations)
  .flatMap((entries) => Object.values(entries))
  .filter((entry) => entry.msgid && !entry.msgstr.some(Boolean));

// The context and the note for translators go along.
const notes = ({ msgctxt, comments }) =>
  [msgctxt, comments?.extracted].filter(Boolean).join(". ");
const vietnamese = await translate(
  open.map((entry, i) => ({
    id: String(i),
    source: entry.msgid_plural ?? entry.msgid, // of a plural, the general form
    context: { notes: notes(entry) },
  })),
);
open.forEach((entry, i) => {
  const text = vietnamese.get(String(i));
  if (text) entry.msgstr = [text];
});

po.headers["Language"] = "vi";
po.headers["Plural-Forms"] = "nplurals=1; plural=0;";
writeFileSync(file, gettextParser.po.compile(po));
