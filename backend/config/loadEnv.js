const path = require("path");
const dotenv = require("dotenv");

const envPath = path.join(__dirname, "..", ".env");
const nodeEnv = (process.env.NODE_ENV || "").toLowerCase();

if (nodeEnv !== "production") {
  dotenv.config({ path: envPath, override: true });
}

module.exports = envPath;
