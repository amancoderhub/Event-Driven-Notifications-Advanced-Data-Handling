const { Sequelize } = require("sequelize");
const env = require("./env");

const sequelize = new Sequelize(env.postgres);

async function connectPostgres() {
  require("../models/user.model");

  await sequelize.authenticate();
  await sequelize.sync();
  console.log(`Postgres connected to database "${env.postgres.database}" on host "${env.postgres.host}"`);
}

module.exports = connectPostgres;
module.exports.sequelize = sequelize;
