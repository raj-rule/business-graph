import "dotenv/config";

import { processNextJob } from "@/lib/jobs/job-runner";

let stopping = false;
process.once("SIGINT", () => (stopping = true));
process.once("SIGTERM", () => (stopping = true));

async function wait(milliseconds: number): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, milliseconds));
}

do {
  const processed = await processNextJob();
  if (process.argv.includes("--once")) break;
  if (!processed) await wait(1000);
} while (!stopping);
