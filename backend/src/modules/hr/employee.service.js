const prisma = require("../../config/db");
const ApiError = require("../../utils/ApiError");
const auditService = require("../audit/audit.service");

async function list({ branchId }) {
  return prisma.employee.findMany({
    where: branchId ? { branchId } : undefined,
    include: { branch: { select: { id: true, name: true } } },
    orderBy: { createdAt: "desc" },
  });
}

async function getById(id) {
  const employee = await prisma.employee.findUnique({
    where: { id },
    include: { branch: true, attendance: { orderBy: { date: "desc" }, take: 30 } },
  });
  if (!employee) throw new ApiError(404, "Employee not found");
  return employee;
}

async function create(data, actorId) {
  const employee = await prisma.employee.create({ data });
  await auditService.log({ userId: actorId, entity: "Employee", entityId: employee.id, action: "CREATE", metadata: data });
  return employee;
}

async function update(id, data, actorId) {
  await getById(id);
  const employee = await prisma.employee.update({ where: { id }, data });
  await auditService.log({ userId: actorId, entity: "Employee", entityId: id, action: "UPDATE", metadata: data });
  return employee;
}

// --- Attendance ---

async function checkIn(employeeId) {
  const openEntry = await prisma.attendance.findFirst({
    where: { employeeId, checkOut: null },
    orderBy: { checkIn: "desc" },
  });
  if (openEntry) throw new ApiError(409, "Already checked in — please check out first");

  return prisma.attendance.create({ data: { employeeId } });
}

async function checkOut(employeeId) {
  const openEntry = await prisma.attendance.findFirst({
    where: { employeeId, checkOut: null },
    orderBy: { checkIn: "desc" },
  });
  if (!openEntry) throw new ApiError(409, "No active check-in found");

  return prisma.attendance.update({ where: { id: openEntry.id }, data: { checkOut: new Date() } });
}

async function attendanceSummary(employeeId, { from, to }) {
  const where = {
    employeeId,
    ...(from || to
      ? { date: { ...(from && { gte: new Date(from) }), ...(to && { lte: new Date(to) }) } }
      : {}),
  };
  return prisma.attendance.findMany({ where, orderBy: { date: "desc" } });
}

module.exports = { list, getById, create, update, checkIn, checkOut, attendanceSummary };
