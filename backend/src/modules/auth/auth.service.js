const prisma = require("../../config/db");
const env = require("../../config/env");
const ApiError = require("../../utils/ApiError");
const { hashPassword, verifyPassword } = require("../../utils/password");
const {
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
  hashToken,
} = require("../../utils/jwt");
const auditService = require("../audit/audit.service");

async function getUserWithRoles(userId) {
  return prisma.user.findUnique({
    where: { id: userId },
    include: { roles: { include: { role: true } } },
  });
}

function roleNames(user) {
  return user.roles.map((ur) => ur.role.name);
}

async function login({ email, password, ipAddress }) {
  const user = await prisma.user.findUnique({
    where: { email },
    include: { roles: { include: { role: true } } },
  });

  if (!user) {
    throw new ApiError(401, "Invalid email or password");
  }

  // Account lockout check
  if (user.lockedUntil && user.lockedUntil > new Date()) {
    throw new ApiError(423, "Account temporarily locked due to failed login attempts");
  }

  if (user.status !== "active") {
    throw new ApiError(403, "This account is suspended. Contact your administrator.");
  }

  const validPassword = await verifyPassword(password, user.passwordHash);

  if (!validPassword) {
    const failedCount = user.failedLoginCount + 1;
    const shouldLock = failedCount >= env.maxLoginAttempts;

    await prisma.user.update({
      where: { id: user.id },
      data: {
        failedLoginCount: shouldLock ? 0 : failedCount,
        lockedUntil: shouldLock
          ? new Date(Date.now() + env.lockoutMinutes * 60 * 1000)
          : undefined,
      },
    });

    await auditService.log({
      userId: user.id,
      entity: "User",
      entityId: user.id,
      action: "LOGIN_FAILED",
      ipAddress,
    });

    throw new ApiError(401, "Invalid email or password");
  }

  // Reset failed-login counters on success
  await prisma.user.update({
    where: { id: user.id },
    data: { failedLoginCount: 0, lockedUntil: null, lastLoginAt: new Date() },
  });

  const roles = roleNames(user);
  const accessToken = signAccessToken(user, roles);
  const refreshToken = signRefreshToken(user);

  await prisma.refreshToken.create({
    data: {
      userId: user.id,
      tokenHash: hashToken(refreshToken),
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    },
  });

  await auditService.log({
    userId: user.id,
    entity: "User",
    entityId: user.id,
    action: "LOGIN",
    ipAddress,
  });

  return {
    accessToken,
    refreshToken,
    user: {
      id: user.id,
      fullName: user.fullName,
      email: user.email,
      branchId: user.branchId,
      roles,
    },
  };
}

async function refresh({ refreshToken }) {
  if (!refreshToken) throw new ApiError(401, "Refresh token missing");

  let payload;
  try {
    payload = verifyRefreshToken(refreshToken);
  } catch {
    throw new ApiError(401, "Invalid or expired refresh token");
  }

  const tokenHash = hashToken(refreshToken);
  const stored = await prisma.refreshToken.findFirst({
    where: { userId: payload.sub, tokenHash, revoked: false },
  });

  if (!stored || stored.expiresAt < new Date()) {
    throw new ApiError(401, "Refresh token no longer valid");
  }

  // Rotate: revoke the old token, issue a new pair
  await prisma.refreshToken.update({ where: { id: stored.id }, data: { revoked: true } });

  const user = await getUserWithRoles(payload.sub);
  if (!user || user.status !== "active") throw new ApiError(401, "Account unavailable");

  const roles = roleNames(user);
  const newAccessToken = signAccessToken(user, roles);
  const newRefreshToken = signRefreshToken(user);

  await prisma.refreshToken.create({
    data: {
      userId: user.id,
      tokenHash: hashToken(newRefreshToken),
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    },
  });

  return { accessToken: newAccessToken, refreshToken: newRefreshToken };
}

async function logout({ refreshToken }) {
  if (!refreshToken) return;
  const tokenHash = hashToken(refreshToken);
  await prisma.refreshToken.updateMany({
    where: { tokenHash },
    data: { revoked: true },
  });
}

async function changePassword({ userId, currentPassword, newPassword }) {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw new ApiError(404, "User not found");

  const valid = await verifyPassword(currentPassword, user.passwordHash);
  if (!valid) throw new ApiError(401, "Current password is incorrect");

  const passwordHash = await hashPassword(newPassword);
  await prisma.user.update({ where: { id: userId }, data: { passwordHash } });

  await auditService.log({ userId, entity: "User", entityId: userId, action: "UPDATE", metadata: { field: "password" } });
}

module.exports = { login, refresh, logout, changePassword, getUserWithRoles, roleNames };
