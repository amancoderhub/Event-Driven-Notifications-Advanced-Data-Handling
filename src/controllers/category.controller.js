const categoryService = require("../services/category.service");

async function createCategory(req, res, next) {
  try {
    const category = await categoryService.createCategory(req.user.id, req.body);
    res.status(201).json({
      success: true,
      message: "Category created successfully",
      data: category
    });
  } catch (error) {
    next(error);
  }
}

async function listCategories(req, res, next) {
  try {
    const categories = await categoryService.listCategories(req.user.id);
    res.json({
      success: true,
      data: categories
    });
  } catch (error) {
    next(error);
  }
}

async function updateCategory(req, res, next) {
  try {
    const category = await categoryService.updateCategory(req.user.id, req.params.id, req.body);
    res.json({
      success: true,
      message: "Category updated successfully",
      data: category
    });
  } catch (error) {
    next(error);
  }
}

async function deleteCategory(req, res, next) {
  try {
    const category = await categoryService.deleteCategory(req.user.id, req.params.id);
    res.json({
      success: true,
      message: "Category deleted successfully",
      data: category
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  createCategory,
  listCategories,
  updateCategory,
  deleteCategory
};
