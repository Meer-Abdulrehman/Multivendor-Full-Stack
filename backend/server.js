require("./config/loadEnv");

const app = require("./app");
const dbConnection = require("./db/database");

process.on("uncaughtException", (error) => {
  console.error(`Uncaught Exception: ${error.message}`);
});

dbConnection();

const PORT = process.env.PORT || 8000;

const server = app.listen(PORT, "0.0.0.0", () => {
  console.log(`Server is running on port ${PORT}`);
});

process.on("unhandledRejection", (error) => {
  console.error(`Unhandled Promise Rejection: ${error.message}`);
});

module.exports = server;
