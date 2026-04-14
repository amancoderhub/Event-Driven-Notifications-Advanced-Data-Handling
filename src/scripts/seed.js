require("dotenv").config();

const connectPostgres = require("../config/postgres");
const connectMongo = require("../config/mongo");
const User = require("../models/user.model");
const Category = require("../models/category.model");
const Tag = require("../models/tag.model");

async function run() {
  try {
    await connectPostgres();
    await connectMongo();

    const [user] = await User.findOrCreate({
      where: { email: "demo@example.com" },
      defaults: {
        name: "Demo User",
        password: "$2b$10$sz5hKxA8.YS0zvF7uBwl7eA3rLGjnd6gE7YQDdyCjTiMQuuLHfo4W"
      }
    });

    await Category.findOneAndUpdate(
      { name: "Work", createdBy: user.id },
      { name: "Work", description: "Office related tasks", createdBy: user.id },
      { upsert: true, new: true }
    );

    await Tag.findOneAndUpdate(
      { name: "High Priority", createdBy: user.id },
      { name: "High Priority", color: "red", createdBy: user.id },
      { upsert: true, new: true }
    );

    console.log("Seed data created");
    process.exit(0);
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
}

run();
