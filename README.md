# Translation API examples: JSON, PO, XLIFF, Android and Python into Vietnamese

Short scripts that translate the files of an app, a website or a shop into Vietnamese with the
[FAS Vietnamese API](https://faslocalize.com/vietnamese-translation-api), and find the mistakes in Vietnamese
translations you already have. They are the scripts of the [documentation](https://faslocalize.com/docs), and we run
them against real files before we publish them.

FAS Localize is a translation business in Da Nang, Vietnam. We sell translation in two ways: an API that returns text
you can publish without a reviewer, and native linguists for the text that still needs a person.

## First request, free

1. [Get a key](https://faslocalize.com/signup) with Google or your e-mail address. No card. The free key checks 5,000
   words a month.
2. Put it into your terminal: `export FAS_API_KEY="vl_live_..."`
3. Run one of these. The Vietnamese line in it lost its `{count}`, and the API should notice.

```sh
sh first-request/check.sh
node first-request/check.mjs
python first-request/check.py
```

```text
inbox.count fail
  error L0-PH Placeholder {count} of the source is missing in the target.
```

## Translate the files of a project

These need Node.js 20 and [paid words](https://faslocalize.com/pricing): 10 USD for 10,000 words with no monthly plan, or a plan from 49 USD a month for 75,000 words.

```sh
cd locale-files
npm install
node json.mjs locales/en/app.json locales/vi/app.json
```

| Your files | Script | What it keeps |
|---|---|---|
| JSON for i18next, next-intl, vue-i18n | [`json.mjs`](locale-files/json.mjs) | Keys, plurals, and every line that is translated already |
| PO for Django, WordPress, gettext | [`po.mjs`](locale-files/po.mjs) | Entries with a translation; only empty ones are filled |
| XLIFF 1.2 from Angular or a translation tool | [`xliff.mjs`](locale-files/xliff.mjs) | Tags inside a line, checked against the original |
| Android `strings.xml` | [`android.mjs`](locale-files/android.mjs) | Arrays, plurals, and strings marked not to translate |

All four share [`fas.mjs`](locale-files/fas.mjs), which sends any number of lines as jobs and names the lines a person
should read. [`count.mjs`](locale-files/count.mjs) counts the words of your files before anything is sent, without a key.
[`marks.mjs`](locale-files/marks.mjs) protects placeholders the API does not know, such as `:name` in Laravel or
`*|NAME|*` in a newsletter ([how](https://faslocalize.com/docs/placeholders)).

How each script works: [Locale files](https://faslocalize.com/docs/files). For Next.js and React:
[Next.js and React](https://faslocalize.com/docs/nextjs).

## Python

```sh
cd python
pip install -r requirements.txt
python csv_names.py                                      # products.csv gets a column in Vietnamese
python django_po.py locale/vi/LC_MESSAGES/django.po      # fills what is not translated yet
```

[`fas.py`](python/fas.py) is one file with two functions, `translate` and `check`. Copy it into your project. How it
works: [Python](https://faslocalize.com/docs/python).

## What comes back

Every line has a mark, so nobody has to read everything ([example answer](first-request/translate-answer.json)):

| Mark | It means | Do this |
|---|---|---|
| `AUTO` | High confidence and nothing found | Publish it |
| `QUICK` | A small doubt | One glance is enough |
| `MUST` | A check failed or the confidence is low | Let a person decide |

Money, legal, medical and regulated text should always be read by a person, whatever the mark.

## Without a script of your own

- **Check files on your computer:** `npx @faslocalize/cli audit "locales/vi/**/*.json"`
- **Check every pull request:** the [GitHub Action](https://github.com/faslocalize/vietnamese-qa-action)
- **In Claude, Cursor or VS Code:** the [MCP server](https://github.com/faslocalize/fas-vietnamese-mcp) lets the
  assistant translate and check while it writes the code
- **In n8n:** the [n8n node](https://github.com/faslocalize/n8n-nodes-faslocalize)
- **When a job ends:** [`webhooks/test-webhook.mjs`](webhooks/test-webhook.mjs) sends your server a signed test call
  ([Webhooks](https://faslocalize.com/docs/webhooks))

## Your data

The free key sends your text to no AI provider. Paid translation does; the
[list of providers and how long text is kept](https://faslocalize.com/privacy#api) is public. FAS trains no model on
customer text. Terms: [API terms](https://faslocalize.com/terms#api).

Questions: business@faslocalize.com. Licence of these examples: MIT.
