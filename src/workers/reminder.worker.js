const axios = require("axios");
const { Worker } = require("bullmq");

const redisConnection = require("../config/redis");
const env = require("../config/env");
const Task = require("../models/task.model");
const { logToFile } = require("../utils/logger");

let worker;

async function handleReminder(job) {
  const task = await Task.findById(job.data.taskId);

  if (!task || task.status === "completed") {
    return;
  }

  const message = `[${new Date().toISOString()}] Reminder for task "${task.title}" (Task ID: ${task._id}) due at ${task.dueDate}`;

  console.log(message);
  await logToFile("reminders.log", message);

  if (env.reminderWebhookUrl) {
    await axios.post(env.reminderWebhookUrl, {
      taskId: task._id.toString(),
      title: task.title,
      dueDate: task.dueDate,
      userId: task.userId,
      message: "Task reminder triggered"
    });
  }
}

async function startReminderWorker() {
  if (worker) {
    return worker;
  }

  worker = new Worker("task-reminders", handleReminder, {
    connection: redisConnection
  });

  worker.on("failed", (job, error) => {
    console.error(`Reminder job failed for ${job?.id}:`, error.message);
  });

  worker.on("ready", () => {
    console.log("Reminder worker is ready");
  });

  worker.on("completed", (job) => {
    console.log(`Reminder job completed for ${job.id}`);
  });

  return worker;
}

module.exports = {
  startReminderWorker
};
