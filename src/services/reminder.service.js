const { reminderQueue } = require("../queues");
const env = require("../config/env");

function getReminderDelay(dueDate) {
  const reminderAt = new Date(dueDate).getTime() - env.reminderLeadMinutes * 60 * 1000;
  return Math.max(reminderAt - Date.now(), 0);
}

async function removeReminder(taskId) {
  const job = await reminderQueue.getJob(`reminder-${taskId}`);

  if (job) {
    await job.remove();
  }
}

async function syncReminder(task) {
  await removeReminder(task._id.toString());

  if (!task.dueDate || task.status === "completed") {
    console.log(`Reminder skipped for task ${task._id} because due date is missing or task is completed`);
    return;
  }

  const delay = getReminderDelay(task.dueDate);

  await reminderQueue.add(
    "send-reminder",
    {
      taskId: task._id.toString(),
      userId: task.userId,
      title: task.title,
      dueDate: task.dueDate
    },
    {
      jobId: `reminder-${task._id.toString()}`,
      delay,
      removeOnComplete: true,
      removeOnFail: false
    }
  );

  console.log(
    `Reminder scheduled for task ${task._id} at ${new Date(Date.now() + delay).toISOString()} with lead time ${env.reminderLeadMinutes} minute(s)`
  );
}

module.exports = {
  syncReminder,
  removeReminder
};
