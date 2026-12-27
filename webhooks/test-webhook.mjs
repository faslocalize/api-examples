// How it works: https://faslocalize.com/docs/webhooks
import { createHmac, randomUUID } from "node:crypto";

const url = process.argv[2] ?? "http://localhost:3000/hooks/fas";
const jobId = "job_01KDEX5V9T3M7QWZ2C8RFA4N6H";
const id = "msg_" + randomUUID();
const time = String(Math.floor(Date.now() / 1000));
const body = JSON.stringify({
  type: "job.completed",
  timestamp: new Date().toISOString(),
  data: {
    jobId,
    status: "succeeded",
    kind: "translate",
    total: 2,
    done: 2,
    url: "https://api.faslocalize.com/v1/jobs/" + jobId,
  },
});

const secret = process.env.FAS_WEBHOOK_SECRET.replace("whsec_", "");
const signature = createHmac("sha256", Buffer.from(secret, "base64"))
  .update(id + "." + time + "." + body)
  .digest("base64");
const answer = await fetch(url, {
  method: "POST",
  headers: {
    "content-type": "application/json",
    "webhook-id": id,
    "webhook-timestamp": time,
    "webhook-signature": "v1," + signature,
  },
  body,
});
console.log(answer.status, answer.ok ? "accepted" : "refused");
