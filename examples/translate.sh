#!/usr/bin/env sh
# Translate two UI strings into Vietnamese with a confidence score and lane per line.
# Translation needs a paid plan; the free key runs /v1/audit.
curl https://api.faslocalize.com/v1/translate \
  -H "Authorization: Bearer $FAS_API_KEY" \
  -H "Content-Type: application/json" \
  -H "Idempotency-Key: 3f1c0d2e-order-page" \
  -d '{
    "sourceLang": "en",
    "targetLang": "vi",
    "segments": [
      { "id": "checkout.title", "source": "Review your order" },
      { "id": "settings.save", "source": "Save changes" }
    ],
    "options": { "score": true }
  }'
