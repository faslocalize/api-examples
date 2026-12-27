#!/usr/bin/env sh
# Translate two lines into Vietnamese. Needs a paid plan; translate-answer.json shows what comes back.
# How it works: https://faslocalize.com/docs/translate
curl https://api.faslocalize.com/v1/translate \
  -H "Authorization: Bearer $FAS_API_KEY" \
  -H "Content-Type: application/json" \
  --max-time 120 \
  -d @- <<'JSON'
{
  "sourceLang": "en",
  "targetLang": "vi",
  "segments": [
    {
      "id": "refund.sent",
      "source": "Hello {name}, your refund of $1,250.50 was sent on March 5, 2026."
    },
    {
      "id": "settings.save",
      "source": "Click <b>Save</b> to keep your changes."
    }
  ]
}
JSON
