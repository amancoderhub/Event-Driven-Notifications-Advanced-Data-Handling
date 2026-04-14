const env = require("./env");

const redisConnection = {
  host: env.redis.host,
  port: env.redis.port,
  maxRetriesPerRequest: null
};

module.exports = redisConnection;
