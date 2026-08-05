const prisma = require("../../config/db");

async function notifyUser(userId, title, message) {
  return prisma.notification.create({ data: { userId, title, message } });
}

async function listForUser(userId) {
  return prisma.notification.findMany({ where: { userId }, orderBy: { createdAt: "desc" }, take: 50 });
}

async function markRead(id, userId) {
  return prisma.notification.updateMany({ where: { id, userId }, data: { read: true } });
}

module.exports = { notifyUser, listForUser, markRead };
