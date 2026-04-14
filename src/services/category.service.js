const Category = require("../models/category.model");
const Task = require("../models/task.model");
const ApiError = require("../utils/api-error");

async function createCategory(userId, payload) {
  try {
    return await Category.create({
      name: payload.name,
      description: payload.description || "",
      createdBy: userId
    });
  } catch (error) {
    if (error.code === 11000) {
      throw new ApiError(409, "Category already exists");
    }
    throw error;
  }
}

async function listCategories(userId) {
  return Category.find({ createdBy: userId }).sort({ createdAt: -1 });
}

async function updateCategory(userId, categoryId, payload) {
  const category = await Category.findOne({ _id: categoryId, createdBy: userId });

  if (!category) {
    throw new ApiError(404, "Category not found");
  }

  if (payload.name !== undefined) {
    category.name = payload.name;
  }

  if (payload.description !== undefined) {
    category.description = payload.description;
  }

  await category.save();
  return category;
}

async function deleteCategory(userId, categoryId) {
  const category = await Category.findOneAndDelete({ _id: categoryId, createdBy: userId });

  if (!category) {
    throw new ApiError(404, "Category not found");
  }

  await Task.updateMany({ userId, category: categoryId }, { $set: { category: null } });
  return category;
}

module.exports = {
  createCategory,
  listCategories,
  updateCategory,
  deleteCategory
};
