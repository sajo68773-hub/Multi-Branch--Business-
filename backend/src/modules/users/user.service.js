const prisma = require("../../config/db");
const ApiError = require("../../utils/ApiError");
const { hashPassword } = require("../../utils/password");
const auditService = require("../audit/audit.service");

function serialize(user) {
  return {
    id: user.id,
    fullName: user.fullName,
    email: user.email,
    branchId: user.branchId,
    status: user.status,
    roles: user.roles?.map((ur) => ur.role.name) || [],
    lastLoginAt: user.lastLoginAt,
    createdAt: user.createdAt,
  };
}

async function list({ branchId }) {
  const users = await prisma.user.findMany({
    where: branchId ? { branchId } : undefined,
    include: { roles: { include: { role: true } } },
    orderBy: { createdAt: "desc" },
  });
  return users.map(serialize);
}

async function getById(id) {
  const user = await prisma.user.findUnique({
    where: { id },
    include: { roles: { include: { role: true } } },
  });
  if (!user) throw new ApiError(404, "User not found");
  return serialize(user);
}

async function resolveRoleIds(roleNames) {
  const roles = await prisma.role.findMany({ where: { name: { in: roleNames } } });
  if (roles.length !== roleNames.length) {
    throw new ApiError(400, "One or more role names are invalid");
  }
  return roles;
}

async function create({ fullName, email, password, branchId, roleNames }, actorId) {
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) throw new ApiError(409, "A user with this email already exists");

  const roles = await resolveRoleIds(roleNames);
  const passwordHash = await hashPassword(password);

  const user = await prisma.user.create({
    data: {
      fullName,
      email,
      branchId: branchId || null,
      passwordHash,
      roles: { create: roles.map((r) => ({ roleId: r.id })) },
    },
    include: { roles: { include: { role: true } } },
  });

  await auditService.log({ userId: actorId, entity: "User", entityId: user.id, action: "CREATE", metadata: { email, roleNames } });
  return serialize(user);
}

async function update(id, { fullName, branchId, roleNames, status }, actorId) {
  await getById(id);

  if (roleNames) {
    const roles = await resolveRoleIds(roleNames);
    await prisma.userRole.deleteMany({ where: { userId: id } });
    await prisma.userRole.createMany({ data: roles.map((r) => ({ userId: id, roleId: r.id })) });
  }

  const user = await prisma.user.update({
    where: { id },
    data: {
      ...(fullName !== undefined && { fullName }),
      ...(branchId !== undefined && { branchId }),
      ...(status !== undefined && { status }),
    },
    include: { roles: { include: { role: true } } },
  });

  await auditService.log({ userId: actorId, entity: "User", entityId: id, action: "UPDATE", metadata: { fullName, branchId, roleNames, status } });
  return serialize(user);
}

async function resetPassword(id, newPassword, actorId) {
  await getById(id);
  const passwordHash = await hashPassword(newPassword);
  await prisma.user.update({ where: { id }, data: { passwordHash, failedLoginCount: 0, lockedUntil: null } });
  await auditService.log({ userId: actorId, entity: "User", entityId: id, action: "UPDATE", metadata: { field: "password_reset_by_admin" } });
}

module.exports = { list, getById, create, update, resetPassword };
