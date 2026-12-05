// Audit a Vietnamese translation against the FAS standards rules. Works with a free key.
// Run: FAS_API_KEY=vl_live_... node examples/audit.mjs
const res = await fetch("https://api.faslocalize.com/v1/audit?format=json", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.FAS_API_KEY}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    sourceLang: "en",
    targetLang: "vi",
    segments: [{ id: "1", source: "Order on 03/04/2026", target: "Đặt hàng ngày 03/04/2026" }],
    options: { profiles: ["advertising-marketing"] },
  }),
});
const report = await res.json();
// report.summary: { segments, issues, bySeverity, byLayer, mqmScore, passRate }
// report.segments[0]: { segmentId, verdict: "pass" | "warn" | "fail", issues: [...] }
console.log(JSON.stringify(report, null, 2));
