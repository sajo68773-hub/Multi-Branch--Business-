const prisma = require("../../config/db");
const ApiError = require("../../utils/ApiError");
const auditService = require("../audit/audit.service");

async function list() {
  return prisma.branch.findMany({ orderBy: { createdAt: "desc" } });
}

async function getById(id) {
  const branch = await prisma.branch.findUnique({ where: { id } });
  if (!branch) throw new ApiError(404, "Branch not found");
  return branch;
}

async function create(data, actorId) {
  const branch = await prisma.branch.create({ data });
  await auditService.log({ userId: actorId, entity: "Branch", entityId: branch.id, action: "CREATE", metadata: data });
  return branch;
}

async function update(id, data, actorId) {
  await getById(id);
  const branch = await prisma.branch.update({ where: { id }, data });
  await auditService.log({ userId: actorId, entity: "Branch", entityId: id, action: "UPDATE", metadata: data });
  return branch;
}

async function setStatus(id, status, actorId) {
  await getById(id);
  const branch = await prisma.branch.update({ where: { id }, data: { status } });
  await auditService.log({ userId: actorId, entity: "Branch", entityId: id, action: "UPDATE", metadata: { status } });
  return branch;
}

module.exports = { list, getById, create, update, setStatus };
