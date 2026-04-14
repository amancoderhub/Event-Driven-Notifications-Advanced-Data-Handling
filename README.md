# Task Management API - Assignment 3

This project is a clean backend solution for the final assignment. It uses:

- `PostgreSQL` for user details
- `MongoDB Atlas` for tasks, categories, and tags
- `Redis + BullMQ` for reminder jobs and webhook retry jobs
- `Docker Compose` to run everything locally with less setup work

The goal was to keep the code simple, modular, and easy to explain in an interview or demo video.

## What This Project Covers

- User registration and login with JWT
- Task CRUD
- Dynamic categories
- Tag management
- Task filtering by category, tags, and status
- Scheduled task reminders
- Reminder cancellation and rescheduling on task updates
- Simulated analytics webhook on task completion
- Retry logic with exponential backoff for failed webhook delivery
- API documentation in a simple readable format

## Suggested Reference Products

These are good to explore for flow ideas, not to copy exactly:

- `Trello` for simple task organization
- `Linear` for clean task structure and status handling
- `Asana` for tags and filtering ideas
- `webhook.site` for testing webhook payload delivery

## Project Structure

```text
src/
  config/
  constants/
  controllers/
  middlewares/
  models/
  queues/
  routes/
  scripts/
  services/
  utils/
  workers/
```

## Environment Setup

### 1. Requirements

- Node.js `v20+`
- Docker Desktop

### 2. Clone or open the project

```bash
git clone <your-repo-url>
cd task-alignment-final
```

### 3. Environment file

The project already includes `.env`. You can update these values if needed:

```env
PORT=5000
NODE_ENV=development
POSTGRES_DB=new_task_app
POSTGRES_USER=postgres
POSTGRES_PASSWORD=postgres
POSTGRES_HOST=postgres
POSTGRES_PORT=5432
MONGO_URI=your_mongodb_atlas_connection_string
REDIS_HOST=redis
REDIS_PORT=6379
JWT_SECRET=supersecretkey
REMINDER_LEAD_MINUTES=1
REMINDER_WEBHOOK_URL=
ANALYTICS_WEBHOOK_URL=
LOG_DIR=logs
```

### 4. Run with Docker

```bash
docker compose up --build
```

This starts:

- API server on `http://localhost:5000`
- PostgreSQL on `5432`
- Redis on `6380` on your machine, mapped to `6379` inside Docker

### 5. Health check

```bash
GET http://localhost:5000/api/health
```

## Authentication API

### Register

```http
POST /api/auth/register
Content-Type: application/json
```

```json
{
  "name": "Saurabh",
  "email": "saurabh@example.com",
  "password": "123456"
}
```

### Login

```http
POST /api/auth/login
Content-Type: application/json
```

```json
{
  "email": "saurabh@example.com",
  "password": "123456"
}
```

### Get Profile

```http
GET /api/auth/me
Authorization: Bearer <token>
```

## Category API

### Create category

```http
POST /api/categories
Authorization: Bearer <token>
```

```json
{
  "name": "Work",
  "description": "Office related tasks"
}
```

### Get all categories

```http
GET /api/categories
Authorization: Bearer <token>
```

### Update category

```http
PUT /api/categories/:id
Authorization: Bearer <token>
```

### Delete category

```http
DELETE /api/categories/:id
Authorization: Bearer <token>
```

## Tag API

### Create tag

```http
POST /api/tags
Authorization: Bearer <token>
```

```json
{
  "name": "High Priority",
  "color": "red"
}
```

### Get all tags

```http
GET /api/tags
Authorization: Bearer <token>
```

### Update tag

```http
PUT /api/tags/:id
Authorization: Bearer <token>
```

### Delete tag

```http
DELETE /api/tags/:id
Authorization: Bearer <token>
```

## Task API

### Create task

```http
POST /api/tasks
Authorization: Bearer <token>
```

```json
{
  "title": "Finish backend assignment",
  "description": "Complete reminder and webhook features",
  "status": "pending",
  "dueDate": "2026-04-14T18:00:00.000Z",
  "category": "<categoryId>",
  "tags": ["<tagId1>", "<tagId2>"]
}
```

### Get all tasks

```http
GET /api/tasks
Authorization: Bearer <token>
```

### Filter tasks

Use query parameters:

```http
GET /api/tasks?status=pending
GET /api/tasks?category=<categoryId>
GET /api/tasks?tags=<tagId1>,<tagId2>
GET /api/tasks?category=<categoryId>&tags=<tagId1>
```

### Get one task

```http
GET /api/tasks/:id
Authorization: Bearer <token>
```

### Update task

```http
PUT /api/tasks/:id
Authorization: Bearer <token>
```

Example to mark completed:

```json
{
  "status": "completed"
}
```

### Delete task

```http
DELETE /api/tasks/:id
Authorization: Bearer <token>
```

## Reminder Flow

- When a task is created or updated with a `dueDate`, the app schedules a reminder job in Redis using BullMQ.
- The reminder is scheduled for `dueDate - REMINDER_LEAD_MINUTES`.
- If the due date changes, the old reminder is removed and a new one is created.
- If the task is marked as completed, the reminder is removed.
- When the reminder triggers, the app logs the event to:
  - console
  - `logs/reminders.log`
- If `REMINDER_WEBHOOK_URL` is set, the reminder payload is also sent there.

## Completion Webhook Flow

- When a task status changes to `completed`, a webhook job is pushed to Redis.
- If a task is created directly with `status: completed`, the completion timestamp is also stored and the webhook is still queued.
- The app sends a `POST` request to `ANALYTICS_WEBHOOK_URL`.
- Payload includes:
  - `taskId`
  - `title`
  - `completionDate`
  - `userId`
- If delivery fails, BullMQ retries it `3 times` with exponential backoff.
- Successful deliveries are logged to `logs/webhook.log`.

## Design Choices

### Why PostgreSQL for users

User data is structured and relational. PostgreSQL is a good fit for fields like name, email, password, and future authentication-related tables.

### Why MongoDB Atlas for tasks

Task-related data changes more often and is easier to model flexibly in MongoDB, especially with categories, tags, and optional fields like due dates. Atlas also keeps setup lighter because tasks are stored in the cloud instead of another local container.

### Why Redis + BullMQ

The assignment asked for queue or scheduling support. Redis with BullMQ gives a clean and realistic approach for reminder scheduling and webhook retries without making the app too complex.

### Why dynamic categories

I chose dynamic categories because they are easier to demonstrate and more flexible than hard-coded values. It also makes the API more complete.

### Why tags are managed separately

Tags are free-form text in the assignment, but separate tag endpoints were also requested. Keeping them in a dedicated collection makes create, update, delete, and filtering simpler.

## Demo Video Checklist

Use this flow for your video:

1. Show `docker compose up --build`
2. Register and login a user
3. Create categories and tags
4. Create a task with due date
5. Show filtering by category and tags
6. Update the due date to explain reminder rescheduling
7. Mark the task as completed
8. Show webhook delivery on `webhook.site`
9. Show logs in `logs/reminders.log` and `logs/webhook.log`
10. Briefly explain retry logic and reminder cancellation

## GitHub Flow

### Initialize git

```bash
git init
git add .
git commit -m "Initial backend assignment setup"
```

### Add remote and push

```bash
git branch -M main
git remote add origin <your-github-repo-url>
git push -u origin main
```

## Good Commit Messages

- `setup project structure with docker and database configs`
- `add authentication with postgres and jwt`
- `add task category and tag management`
- `add reminder scheduling with bullmq and redis`
- `add completion webhook with retry logic`
- `write assignment documentation and setup guide`

## Fast Codex Prompts

Use prompts like these if you want Codex to continue quickly without messy output:

- `Build a simple Express backend with PostgreSQL for users, MongoDB for tasks, and Redis BullMQ for background jobs. Keep the code beginner-friendly and modular.`
- `Add JWT auth with register, login, and profile endpoints using PostgreSQL and Sequelize.`
- `Add task CRUD with dueDate, status, category, and tags using MongoDB and Mongoose.`
- `Add category and tag CRUD endpoints with clean validation and simple error handling.`
- `Add task filtering by category, tags, and status with easy-to-read controller and service code.`
- `Add a BullMQ reminder scheduler that reschedules on due date update and cancels on task completion.`
- `Add a completion webhook queue with 3 retries and exponential backoff using BullMQ and axios.`
- `Write a human-readable README for a college assignment with setup, endpoints, design choices, and demo steps.`

## Notes

- This project is designed to be simple, explainable, and practical for assignment submission.
- If you want, you can also add Postman collection export and sample screenshots before submission.
