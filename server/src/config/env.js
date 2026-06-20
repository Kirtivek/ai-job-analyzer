const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "../../.env") });

const CLIENT_URL = process.env.CLIENT_URL || "http://localhost:5173";
const SERVER_URL = process.env.SERVER_URL || process.env.API_URL || "http://localhost:8000";
const API_URL = process.env.API_URL || SERVER_URL;
const CORS_ORIGINS = (process.env.CORS_ORIGINS || `${CLIENT_URL},${SERVER_URL}`)
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

const env = {
  NODE_ENV: process.env.NODE_ENV || "development",
  PORT: Number(process.env.PORT || 8000),
  CLIENT_URL,
  SERVER_URL,
  API_URL,
  CORS_ORIGINS,
};

env.isProduction = env.NODE_ENV === "production";

module.exports = { env };
