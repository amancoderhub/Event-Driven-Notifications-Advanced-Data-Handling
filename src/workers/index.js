const { startReminderWorker } = require("./reminder.worker");
const { startWebhookWorker } = require("./webhook.worker");

let workersStarted = false;

async function startWorkers() {
  if (workersStarted) {
    return;
  }

  await startReminderWorker();
  await startWebhookWorker();
  workersStarted = true;
}

module.exports = {
  startWorkers
};
