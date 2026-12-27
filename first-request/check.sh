#!/usr/bin/env sh
# Check one Vietnamese line that lost its placeholder. Works with the free key.
# How it works: https://faslocalize.com/docs
curl https://api.faslocalize.com/v1/audit \
  -H "Authorization: Bearer $FAS_API_KEY" \
  -H "Content-Type: application/json" \
  -d @- <<'JSON'
{
  "sourceLang": "en",
  "targetLang": "vi",
  "segments": [{
    "id": "inbox.count",
    "source": "You have {count} new messages.",
    "target": "Bạn có tin nhắn mới."
  }]
}
JSON
