const path = require("path");

function readEnv(name, fallback = "") {
  const value = process.env[name];
  if (typeof value !== "string") {
    return fallback;
  }

  return value.trim();
}

module.exports = {
  port: Number(readEnv("PORT", "5000")),
  jwtSecret: readEnv("JWT_SECRET", "supersecretkey"),
  mongoUri: readEnv("MONGO_URI"),
  postgres: {
    database: readEnv("POSTGRES_DB"),
    username: readEnv("POSTGRES_USER"),
    password: readEnv("POSTGRES_PASSWORD"),
    host: readEnv("POSTGRES_HOST"),
    port: Number(readEnv("POSTGRES_PORT", "5432")),
    dialect: "postgres",
    logging: false
  },
  redis: {
    host: readEnv("REDIS_HOST", "redis"),
    port: Number(readEnv("REDIS_PORT", "6379"))
  },
  reminderLeadMinutes: Number(readEnv("REMINDER_LEAD_MINUTES", "60")),
  reminderWebhookUrl: readEnv("REMINDER_WEBHOOK_URL"),
  analyticsWebhookUrl: readEnv("ANALYTICS_WEBHOOK_URL"),
  logDir: readEnv("LOG_DIR", path.join(process.cwd(), "logs"))
};
