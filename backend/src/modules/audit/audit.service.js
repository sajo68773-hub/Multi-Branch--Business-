const prisma = require("../../config/db");

// Writes an immutable audit trail entry. Called from other services on
// sensitive create/update/delete/login events — never exposed for editing.
async function log({ userId, entity, entityId, action, metadata, ipAddress }) {
  return prisma.auditLog.create({
    data: { userId, entity, entityId, action, metadata, ipAddress },
  });
}

async function list({ userId, entity, from, to, page = 1, pageSize = 25 }) {
  const where = {
    ...(userId && { userId }),
    ...(entity && { entity }),
    ...(from || to
      ? { createdAt: { ...(from && { gte: new Date(from) }), ...(to && { lte: new Date(to) }) } }
      : {}),
  };

  const [items, total] = await Promise.all([
    prisma.auditLog.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
      include: { user: { select: { id: true, fullName: true, email: true } } },
    }),
    prisma.auditLog.count({ where }),
  ]);

  return { items, total, page, pageSize };
}

module.exports = { log, list };
