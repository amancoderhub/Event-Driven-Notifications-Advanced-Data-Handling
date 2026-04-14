const express = require("express");
const { body } = require("express-validator");

const tagController = require("../controllers/tag.controller");
const authMiddleware = require("../middlewares/auth.middleware");
const validateRequest = require("../middlewares/validate.middleware");

const router = express.Router();

router.use(authMiddleware);

router.post(
  "/",
  [body("name").notEmpty().withMessage("Tag name is required")],
  validateRequest,
  tagController.createTag
);

router.get("/", tagController.listTags);

router.put(
  "/:id",
  [body("name").optional().notEmpty().withMessage("Tag name cannot be empty")],
  validateRequest,
  tagController.updateTag
);

router.delete("/:id", tagController.deleteTag);

module.exports = router;
