// Check one Vietnamese line that lost its placeholder. Works with the free key and needs no package.
// How it works: https://faslocalize.com/docs
const answer = await fetch("https://api.faslocalize.com/v1/audit", {
  method: "POST",
  headers: {
    authorization: `Bearer ${process.env.FAS_API_KEY}`,
    "content-type": "application/json",
  },
  body: JSON.stringify({
    sourceLang: "en",
    targetLang: "vi",
    segments: [{
      id: "inbox.count",
      source: "You have {count} new messages.",
      target: "Bạn có tin nhắn mới.",
    }],
  }),
});
const report = await answer.json();
if (!answer.ok) throw new Error(report.error?.message ?? `HTTP ${answer.status}`);
for (const line of report.segments) {
  console.log(line.segmentId, line.verdict);
  for (const issue of line.issues) console.log(" ", issue.severity, issue.ruleId, issue.message);
}
