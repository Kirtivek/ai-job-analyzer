const { createApp } = require("./src/app");
const { env } = require("./src/config/env");

const app = createApp();
const server = app.listen(env.PORT, () => {
  console.log(`Server running on port ${env.PORT}`);
});

server.on("error", (error) => {
  const detail = error.code === "EADDRINUSE" ? `Port ${env.PORT} is already in use.` : error.message;
  console.error(`Failed to start server: ${detail}`);
  process.exit(1);
});

process.on("SIGTERM", () => server.close(() => process.exit(0)));
