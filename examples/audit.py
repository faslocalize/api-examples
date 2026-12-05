"""Audit a Vietnamese translation against the FAS standards rules. Works with a free key.

Run: FAS_API_KEY=vl_live_... python examples/audit.py   (pip install requests)
"""
import json
import os

import requests

res = requests.post(
    "https://api.faslocalize.com/v1/audit",
    params={"format": "json"},
    headers={"Authorization": f"Bearer {os.environ['FAS_API_KEY']}"},
    json={
        "sourceLang": "en",
        "targetLang": "vi",
        "segments": [{"id": "1", "source": "Order on 03/04/2026", "target": "Đặt hàng ngày 03/04/2026"}],
        "options": {"profiles": ["advertising-marketing"]},
    },
    timeout=60,
)
res.raise_for_status()
report = res.json()
# report["summary"]: segments, issues, bySeverity, byLayer, mqmScore, passRate
print(json.dumps(report, ensure_ascii=False, indent=2))
