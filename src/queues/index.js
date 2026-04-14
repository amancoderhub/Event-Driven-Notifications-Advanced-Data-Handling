const { Queue } = require("bullmq");
const redisConnection = require("../config/redis");

const reminderQueue = new Queue("task-reminders", {
  connection: redisConnection
});

const webhookQueue = new Queue("task-completion-webhooks", {
  connection: redisConnection
});

module.exports = {
  reminderQueue,
  webhookQueue
};
