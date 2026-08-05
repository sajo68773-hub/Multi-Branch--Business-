const app = require("./app");
const env = require("./config/env");
const logger = require("./config/logger");
const prisma = require("./config/db");

const server = app.listen(env.port, () => {
  logger.info(`Corporate Multi-Branch Business Portal API listening on port ${env.port} [${env.nodeEnv}]`);
});

// Graceful shutdown — close DB connections and stop accepting new requests
async function shutdown(signal) {
  logger.info(`${signal} received: closing server gracefully`);
  server.close(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });
}

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));

process.on("unhandledRejection", (reason) => {
  logger.error({ reason }, "Unhandled promise rejection");
});
