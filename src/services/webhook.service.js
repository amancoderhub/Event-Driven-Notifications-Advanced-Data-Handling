const axios = require("axios");
const { webhookQueue } = require("../queues");
const env = require("../config/env");
const { logToFile } = require("../utils/logger");

async function queueCompletionWebhook(task) {
  if (!env.analyticsWebhookUrl) {
    return;
  }

  await webhookQueue.add(
    "task-completed",
    {
      taskId: task._id.toString(),
      title: task.title,
      completionDate: task.completedAt,
      userId: task.userId
    },
    {
      jobId: `webhook-${task._id.toString()}-${new Date(task.completedAt).getTime()}`,
      attempts: 3,
      backoff: {
        type: "exponential",
        delay: 2000
      },
      removeOnComplete: true,
      removeOnFail: false
    }
  );
}

async function sendAnalyticsWebhook(payload) {
  const response = await axios.post(env.analyticsWebhookUrl, payload, {
    headers: {
      "Content-Type": "application/json"
    },
    timeout: 10000
  });

  await logToFile(
    "webhook.log",
    `[${new Date().toISOString()}] Completion webhook sent for task ${payload.taskId} with status ${response.status}`
  );

  return response.data;
}

module.exports = {
  queueCompletionWebhook,
  sendAnalyticsWebhook
};
