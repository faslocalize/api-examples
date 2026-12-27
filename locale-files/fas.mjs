// How it works: https://faslocalize.com/docs/files
import { createClient } from "@faslocalize/client";

const fas = createClient({ apiKey: process.env.FAS_API_KEY });

// lines: [{ id, source, context }]. Gives back a Map: id -> Vietnamese.
export async function translate(lines, sourceLang = "en") {
  const vietnamese = new Map();
  for (let i = 0; i < lines.length; i += 2000) {
    const { jobId } = await fas.createJob({
      sourceLang,
      targetLang: "vi",
      segments: lines.slice(i, i + 2000),
    });
    const job = await fas.waitForJob(jobId, { timeoutMs: 60 * 60_000 });
    if (job.status !== "succeeded") {
      console.log("Job", jobId, job.status, job.error?.message ?? "");
    }
    for (const line of job.result?.segments ?? []) {
      if (line.target) vietnamese.set(line.id, line.target);
      if (line.score?.triage === "MUST") {
        console.log("Please read", line.id + ":", line.target);
      }
    }
  }
  console.log(vietnamese.size, "of", lines.length, "lines translated");
  return vietnamese;
}
