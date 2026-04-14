const express = require("express");
const { body } = require("express-validator");

const taskController = require("../controllers/task.controller");
const authMiddleware = require("../middlewares/auth.middleware");
const validateRequest = require("../middlewares/validate.middleware");
const { TASK_STATUSES } = require("../constants/task.constants");

const router = express.Router();

router.use(authMiddleware);

router.post(
  "/",
  [
    body("title").notEmpty().withMessage("Task title is required"),
    body("status").optional().isIn(TASK_STATUSES).withMessage("Invalid task status"),
    body("dueDate").optional({ nullable: true }).isISO8601().withMessage("Due date must be a valid ISO date"),
    body("tags").optional().isArray().withMessage("Tags must be an array")
  ],
  validateRequest,
  taskController.createTask
);

router.get("/", taskController.listTasks);
router.get("/:id", taskController.getTaskById);

router.put(
  "/:id",
  [
    body("title").optional().notEmpty().withMessage("Task title cannot be empty"),
    body("status").optional().isIn(TASK_STATUSES).withMessage("Invalid task status"),
    body("dueDate").optional({ nullable: true }).isISO8601().withMessage("Due date must be a valid ISO date"),
    body("tags").optional().isArray().withMessage("Tags must be an array")
  ],
  validateRequest,
  taskController.updateTask
);

router.delete("/:id", taskController.deleteTask);

module.exports = router;
