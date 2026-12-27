"""Check one Vietnamese line that lost its placeholder. Works with the free key.

How it works: https://faslocalize.com/docs
Needs: pip install requests
"""
import os

import requests

answer = requests.post(
    "https://api.faslocalize.com/v1/audit",
    headers={"Authorization": "Bearer " + os.environ["FAS_API_KEY"]},
    json={
        "sourceLang": "en",
        "targetLang": "vi",
        "segments": [{
            "id": "inbox.count",
            "source": "You have {count} new messages.",
            "target": "Bạn có tin nhắn mới.",
        }],
    },
    timeout=30,
)
answer.raise_for_status()
for line in answer.json()["segments"]:
    print(line["segmentId"], line["verdict"])
    for issue in line["issues"]:
        print(" ", issue["severity"], issue["ruleId"], issue["message"])
