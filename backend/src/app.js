const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const compression = require("compression");
const cookieParser = require("cookie-parser");
const pinoHttp = require("pino-http");

const env = require("./config/env");
const logger = require("./config/logger");
const routes = require("./routes");
const { apiLimiter } = require("./middleware/rateLimiter");
const { errorMiddleware, notFoundMiddleware } = require("./middleware/error.middleware");

const app = express();

// --- Security & core middleware ---
app.use(helmet());
app.use(
  cors({
    origin: env.corsOrigin,
    credentials: true,
  })
);
app.use(compression());
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(pinoHttp({ logger }));
app.use("/api", apiLimiter);

// --- Routes ---
app.use("/api/v1", routes);

// --- 404 + centralized error handling (must be last) ---
app.use(notFoundMiddleware);
app.use(errorMiddleware);

module.exports = app;
