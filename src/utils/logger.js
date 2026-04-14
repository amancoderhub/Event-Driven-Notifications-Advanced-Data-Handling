const fs = require("fs");
const path = require("path");
const env = require("../config/env");

async function logToFile(fileName, message) {
  await fs.promises.mkdir(env.logDir, { recursive: true });
  const filePath = path.join(env.logDir, fileName);
  await fs.promises.appendFile(filePath, `${message}\n`, "utf8");
}

module.exports = {
  logToFile
};
