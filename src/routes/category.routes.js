const express = require("express");
const { body } = require("express-validator");

const categoryController = require("../controllers/category.controller");
const authMiddleware = require("../middlewares/auth.middleware");
const validateRequest = require("../middlewares/validate.middleware");

const router = express.Router();

router.use(authMiddleware);

router.post(
  "/",
  [body("name").notEmpty().withMessage("Category name is required")],
  validateRequest,
  categoryController.createCategory
);

router.get("/", categoryController.listCategories);

router.put(
  "/:id",
  [body("name").optional().notEmpty().withMessage("Category name cannot be empty")],
  validateRequest,
  categoryController.updateCategory
);

router.delete("/:id", categoryController.deleteCategory);

module.exports = router;
