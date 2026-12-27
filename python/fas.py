# How it works: https://faslocalize.com/docs/python
import os, time, uuid
import requests

API = "https://api.faslocalize.com"
AGAIN = {"rate_limited", "conflict", "provider_unavailable", "timeout", "internal"}
fas = requests.Session()
fas.headers["Authorization"] = "Bearer " + os.environ["FAS_API_KEY"].strip()

def call(method, path, body=None):
    """One request. Sent again when that can help, and still counted once."""
    headers = {"Idempotency-Key": str(uuid.uuid4())} if body else {}
    for attempt in (1, 2, 3, 4):
        wait = 5 * attempt
        try:
            answer = fas.request(
                method, API + path, json=body, headers=headers, timeout=120
            )
            if answer.ok:
                return answer.json()
            error = answer.json()["error"]
            if error["code"] not in AGAIN or attempt == 4:
                raise RuntimeError(error)  # its code, message and requestId
            wait = int(answer.headers.get("Retry-After", wait))
        except (requests.ConnectionError, requests.Timeout):
            if attempt == 4:
                raise
        time.sleep(wait)

def translate(lines, source_lang="en", **more):
    """lines: {id: text}. Gives back {id: Vietnamese}. Needs a paid plan."""
    ids, vietnamese = list(lines), {}
    for start in range(0, len(ids), 2000):
        part = ids[start:start + 2000]
        job = call("POST", "/v1/jobs", {
            "sourceLang": source_lang,
            "targetLang": "vi",
            "segments": [{"id": i, "source": lines[i]} for i in part],
            **more,
        })
        while job["status"] in ("queued", "running"):
            time.sleep(5)
            job = call("GET", "/v1/jobs/" + job["jobId"])
        for line in (job.get("result") or {}).get("segments", []):
            if line["target"]:
                vietnamese[line["id"]] = line["target"]
            if (line.get("score") or {}).get("triage") == "MUST":
                print("Please read", line["id"] + ":", line["target"])
    return vietnamese

def check(pairs, source_lang="en", **more):
    """pairs: [(original, Vietnamese)]. The free key is enough.
    Gives (number of the pair, severity, message) for each issue."""
    for start in range(0, len(pairs), 200):
        part = enumerate(pairs[start:start + 200], start)
        report = call("POST", "/v1/audit", {
            "sourceLang": source_lang,
            "segments": [
                {"id": str(i), "source": source, "target": target}
                for i, (source, target) in part
            ],
            **more,
        })
        for line in report["segments"]:
            for issue in line["issues"]:
                yield int(line["segmentId"]), issue["severity"], issue["message"]
