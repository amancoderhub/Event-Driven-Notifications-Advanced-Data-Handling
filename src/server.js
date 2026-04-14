require("dotenv").config();

const app = require("./app");
const connectPostgres = require("./config/postgres");
const connectMongo = require("./config/mongo");
const { startWorkers } = require("./workers");

const PORT = process.env.PORT || 5000;

async function startServer() {
  try {
    await connectPostgres();
    await connectMongo();
    await startWorkers();

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
  }
}

startServer();
