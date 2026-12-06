# FAS Vietnamese API: examples

Translate websites and apps into Vietnamese from 50+ languages, with every line checked and marked
**safe to ship** or **needs review**.

AI translation reads fluently and fails quietly: a dropped "not", a missing sentence, a `{name}` placeholder
that breaks the page, prices in the wrong format, mixed forms of address. The FAS Vietnamese API checks its own
work line by line:

- **Memory first**: approved strings are reused, so unchanged text stays the same between builds.
- **Locked code**: placeholders, tags, ICU plurals, Markdown and URLs are protected and verified.
- **Deterministic checks** on numbers, dates, currency, omissions, untranslated leftovers, script and length.
- **Cited Vietnamese rules**: 118 standards rules, 108 with legal or academic citations.
- **A confidence lane per line**: auto-approve, quick review or must review, with the reason.

Docs and plans: https://faslocalize.com/developers?utm_source=github&utm_medium=listing&utm_campaign=directories-2612

## Get a key

A free key (email only, no card) runs the rule checks (`POST /v1/audit`, about 5,000 words a month) and sends
your text to no AI provider. Translation needs a paid plan: Starter $49/month (50,000 words),
Growth $99/month (250,000), Scale $349/month (1,000,000), top-up $60 per 100,000 words, Enterprise custom
(USD, excl. VAT; yearly = 12 months for the price of 10).
Sign up: https://faslocalize.com/developers/signup?utm_source=github&utm_medium=listing&utm_campaign=directories-2612

```sh
export FAS_API_KEY=vl_live_...
```

## Examples

| File | What it does | Plan |
|---|---|---|
| [`examples/audit.mjs`](examples/audit.mjs) | Audit a Vietnamese translation against the standards rules (Node 18+) | Free |
| [`examples/audit.py`](examples/audit.py) | The same audit in Python (`requests`) | Free |
| [`examples/translate.sh`](examples/translate.sh) | Translate two UI strings with scoring (curl) | Paid |
| [`examples/translate-response.json`](examples/translate-response.json) | Shape of a translate response: target, confidence and lane per segment | |

## Multilingual (early access)

The same pipeline is in beta for English, Japanese, Korean, Chinese (Simplified), Thai and Indonesian targets:
one job, up to 8 target languages. Early access on request:
https://faslocalize.com/multilingual-translation-api?utm_source=github&utm_medium=listing&utm_campaign=directories-2612

## Your data

Website copy is public by design. Do not send confidential material (contracts, internal documents, personal
data) to the hosted API: write to business@faslocalize.com and we run the engine locally for you.
Privacy: https://faslocalize.com/privacy#api · Terms: https://faslocalize.com/terms#api

---
FAS Localize, Da Nang, Vietnam · https://faslocalize.com
