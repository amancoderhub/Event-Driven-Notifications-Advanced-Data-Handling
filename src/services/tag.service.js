const Tag = require("../models/tag.model");
const Task = require("../models/task.model");
const ApiError = require("../utils/api-error");

async function createTag(userId, payload) {
  try {
    return await Tag.create({
      name: payload.name,
      color: payload.color || "",
      createdBy: userId
    });
  } catch (error) {
    if (error.code === 11000) {
      throw new ApiError(409, "Tag already exists");
    }
    throw error;
  }
}

async function listTags(userId) {
  return Tag.find({ createdBy: userId }).sort({ createdAt: -1 });
}

async function updateTag(userId, tagId, payload) {
  const tag = await Tag.findOne({ _id: tagId, createdBy: userId });

  if (!tag) {
    throw new ApiError(404, "Tag not found");
  }

  if (payload.name !== undefined) {
    tag.name = payload.name;
  }

  if (payload.color !== undefined) {
    tag.color = payload.color;
  }

  await tag.save();
  return tag;
}

async function deleteTag(userId, tagId) {
  const tag = await Tag.findOneAndDelete({ _id: tagId, createdBy: userId });

  if (!tag) {
    throw new ApiError(404, "Tag not found");
  }

  await Task.updateMany({ userId }, { $pull: { tags: tag._id } });
  return tag;
}

module.exports = {
  createTag,
  listTags,
  updateTag,
  deleteTag
};
