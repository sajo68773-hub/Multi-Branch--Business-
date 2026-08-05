require("dotenv").config();

function required(name, fallback) {
  const val = process.env[name] ?? fallback;
  if (val === undefined) {
    // eslint-disable-next-line no-console
    console.warn(`[env] Warning: ${name} is not set. Using undefined.`);
  }
  return val;
}

module.exports = {
  nodeEnv: required("NODE_ENV", "development"),
  port: parseInt(required("PORT", "4000"), 10),
  databaseUrl: required("DATABASE_URL"),
  jwt: {
    accessSecret: required("JWT_ACCESS_SECRET", "dev_access_secret_change_me"),
    refreshSecret: required("JWT_REFRESH_SECRET", "dev_refresh_secret_change_me"),
    accessExpiresIn: required("JWT_ACCESS_EXPIRES_IN", "15m"),
    refreshExpiresIn: required("JWT_REFRESH_EXPIRES_IN", "7d"),
  },
  corsOrigin: required("CORS_ORIGIN", "http://localhost:5173"),
  bcryptRounds: parseInt(required("BCRYPT_ROUNDS", "12"), 10),
  maxLoginAttempts: parseInt(required("MAX_LOGIN_ATTEMPTS", "5"), 10),
  lockoutMinutes: parseInt(required("LOCKOUT_MINUTES", "15"), 10),
};
