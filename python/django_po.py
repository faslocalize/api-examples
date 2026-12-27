# How it works: https://faslocalize.com/docs/python
import sys
import polib
from fas import translate

po = polib.pofile(sys.argv[1])
todo = po.untranslated_entries()

# Of a plural the general form is sent: gettext keeps one for Vietnamese.
vietnamese = translate({
    str(i): entry.msgid_plural or entry.msgid
    for i, entry in enumerate(todo)
})
for i, entry in enumerate(todo):
    text = vietnamese.get(str(i))
    if text and entry.msgid_plural:
        entry.msgstr_plural = {0: text}
    elif text:
        entry.msgstr = text

po.metadata["Plural-Forms"] = "nplurals=1; plural=0;"
po.save()
