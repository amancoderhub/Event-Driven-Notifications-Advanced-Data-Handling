const Category = require("../models/category.model");
const Tag = require("../models/tag.model");
const Task = require("../models/task.model");
const ApiError = require("../utils/api-error");
const { syncReminder, removeReminder } = require("./reminder.service");
const { queueCompletionWebhook } = require("./webhook.service");

async function validateCategoryAndTags(userId, payload) {
  let categoryId = null;
  let tagIds = [];

  if (payload.category) {
    const category = await Category.findOne({ _id: payload.category, createdBy: userId });
    if (!category) {
      throw new ApiError(404, "Category not found");
    }
    categoryId = category._id;
  }

  if (Array.isArray(payload.tags) && payload.tags.length > 0) {
    const tags = await Tag.find({ _id: { $in: payload.tags }, createdBy: userId });
    if (tags.length !== payload.tags.length) {
      throw new ApiError(404, "One or more tags were not found");
    }
    tagIds = tags.map((tag) => tag._id);
  }

  return { categoryId, tagIds };
}

async function createTask(userId, payload) {
  const { categoryId, tagIds } = await validateCategoryAndTags(userId, payload);
  const status = payload.status || "pending";

  const task = await Task.create({
    title: payload.title,
    description: payload.description || "",
    status,
    dueDate: payload.dueDate || null,
    completedAt: status === "completed" ? new Date() : null,
    userId,
    category: categoryId,
    tags: tagIds
  });

  if (task.status === "completed") {
    await removeReminder(task._id.toString());
    await queueCompletionWebhook(task);
  } else {
    await syncReminder(task);
  }

  return Task.findById(task._id).populate("category tags");
}

async function listTasks(userId, query) {
  const filter = { userId };

  if (query.status) {
    filter.status = query.status;
  }

  if (query.category) {
    filter.category = query.category;
  }

  if (query.tags) {
    const tagList = query.tags.split(",").filter(Boolean);
    if (tagList.length > 0) {
      filter.tags = { $all: tagList };
    }
  }

  return Task.find(filter).populate("category tags").sort({ createdAt: -1 });
}

async function getTaskById(userId, taskId) {
  const task = await Task.findOne({ _id: taskId, userId }).populate("category tags");
  if (!task) {
    throw new ApiError(404, "Task not found");
  }
  return task;
}

async function updateTask(userId, taskId, payload) {
  const task = await Task.findOne({ _id: taskId, userId });

  if (!task) {
    throw new ApiError(404, "Task not found");
  }

  const previousStatus = task.status;
  const { categoryId, tagIds } = await validateCategoryAndTags(userId, payload);

  if (payload.title !== undefined) {
    task.title = payload.title;
  }
  if (payload.description !== undefined) {
    task.description = payload.description;
  }
  if (payload.status !== undefined) {
    task.status = payload.status;
  }
  if (payload.dueDate !== undefined) {
    task.dueDate = payload.dueDate || null;
  }
  if (payload.category !== undefined) {
    task.category = categoryId;
  }
  if (payload.tags !== undefined) {
    task.tags = tagIds;
  }

  if (task.status === "completed" && previousStatus !== "completed") {
    task.completedAt = new Date();
  }

  if (task.status !== "completed") {
    task.completedAt = null;
  }

  await task.save();

  if (task.status === "completed") {
    await removeReminder(task._id.toString());
  } else {
    await syncReminder(task);
  }

  if (task.status === "completed" && previousStatus !== "completed") {
    await queueCompletionWebhook(task);
  }

  return Task.findById(task._id).populate("category tags");
}

async function deleteTask(userId, taskId) {
  const task = await Task.findOneAndDelete({ _id: taskId, userId });

  if (!task) {
    throw new ApiError(404, "Task not found");
  }

  await removeReminder(task._id.toString());
  return task;
}

module.exports = {
  createTask,
  listTasks,
  getTaskById,
  updateTask,
  deleteTask
};
