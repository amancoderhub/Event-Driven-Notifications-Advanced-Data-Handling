const { Worker } = require("bullmq");

const redisConnection = require("../config/redis");
const { sendAnalyticsWebhook } = require("../services/webhook.service");

let worker;

async function handleWebhook(job) {
  await sendAnalyticsWebhook(job.data);
}

async function startWebhookWorker() {
  if (worker) {
    return worker;
  }

  worker = new Worker("task-completion-webhooks", handleWebhook, {
    connection: redisConnection
  });

  worker.on("failed", (job, error) => {
    console.error(`Webhook job failed for ${job?.id}:`, error.message);
  });

  worker.on("ready", () => {
    console.log("Webhook worker is ready");
  });

  worker.on("completed", (job) => {
    console.log(`Webhook job completed for ${job.id}`);
  });

  return worker;
}

module.exports = {
  startWebhookWorker
};
