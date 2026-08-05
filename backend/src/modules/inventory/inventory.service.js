const prisma = require("../../config/db");
const ApiError = require("../../utils/ApiError");
const auditService = require("../audit/audit.service");

// --- Products ---

async function listProducts() {
  return prisma.product.findMany({ include: { category: true }, orderBy: { name: "asc" } });
}

async function createProduct(data, actorId) {
  const existing = await prisma.product.findUnique({ where: { sku: data.sku } });
  if (existing) throw new ApiError(409, "A product with this SKU already exists");

  const product = await prisma.product.create({ data });
  await auditService.log({ userId: actorId, entity: "Product", entityId: product.id, action: "CREATE", metadata: data });
  return product;
}

// --- Inventory (stock levels) ---

async function listInventory({ branchId }) {
  const inventory = await prisma.inventory.findMany({
    where: branchId ? { branchId } : undefined,
    include: { product: true, branch: { select: { id: true, name: true } } },
    orderBy: { updatedAt: "desc" },
  });

  return inventory.map((i) => ({
    ...i,
    lowStock: i.quantity <= i.lowStockThreshold,
  }));
}

// Absolute set (used for corrections) — quantity cannot go negative.
async function setStock({ branchId, productId, quantity, lowStockThreshold }, actorId) {
  if (quantity < 0) throw new ApiError(400, "Quantity cannot be negative");

  const record = await prisma.inventory.upsert({
    where: { branchId_productId: { branchId, productId } },
    update: { quantity, ...(lowStockThreshold !== undefined && { lowStockThreshold }) },
    create: { branchId, productId, quantity, lowStockThreshold: lowStockThreshold ?? 10 },
  });

  await auditService.log({
    userId: actorId,
    entity: "Inventory",
    entityId: record.id,
    action: "UPDATE",
    metadata: { branchId, productId, quantity },
  });
  return record;
}

// --- Stock Transfers (with atomic approval) ---

async function requestTransfer(data, actorId) {
  if (data.fromBranchId === data.toBranchId) {
    throw new ApiError(400, "Source and destination branch must differ");
  }

  const sourceStock = await prisma.inventory.findUnique({
    where: { branchId_productId: { branchId: data.fromBranchId, productId: data.productId } },
  });

  if (!sourceStock || sourceStock.quantity < data.quantity) {
    throw new ApiError(400, "Insufficient stock at source branch for this transfer");
  }

  const transfer = await prisma.stockTransfer.create({
    data: { ...data, requestedBy: actorId, status: "pending" },
  });

  await auditService.log({ userId: actorId, entity: "StockTransfer", entityId: transfer.id, action: "CREATE", metadata: data });
  return transfer;
}

async function approveTransfer(transferId, actorId) {
  const transfer = await prisma.stockTransfer.findUnique({ where: { id: transferId } });
  if (!transfer) throw new ApiError(404, "Transfer request not found");
  if (transfer.status !== "pending") throw new ApiError(409, "Only pending transfers can be approved");

  // Atomic: decrement source, increment destination, mark transfer completed —
  // all inside one DB transaction so a failure never leaves stock inconsistent.
  const result = await prisma.$transaction(async (tx) => {
    const source = await tx.inventory.findUnique({
      where: { branchId_productId: { branchId: transfer.fromBranchId, productId: transfer.productId } },
    });
    if (!source || source.quantity < transfer.quantity) {
      throw new ApiError(400, "Insufficient stock at source branch — cannot approve");
    }

    await tx.inventory.update({
      where: { id: source.id },
      data: { quantity: { decrement: transfer.quantity } },
    });

    await tx.inventory.upsert({
      where: { branchId_productId: { branchId: transfer.toBranchId, productId: transfer.productId } },
      update: { quantity: { increment: transfer.quantity } },
      create: { branchId: transfer.toBranchId, productId: transfer.productId, quantity: transfer.quantity },
    });

    return tx.stockTransfer.update({
      where: { id: transferId },
      data: { status: "completed", approvedBy: actorId },
    });
  });

  await auditService.log({ userId: actorId, entity: "StockTransfer", entityId: transferId, action: "APPROVE" });
  return result;
}

async function rejectTransfer(transferId, actorId) {
  const transfer = await prisma.stockTransfer.findUnique({ where: { id: transferId } });
  if (!transfer) throw new ApiError(404, "Transfer request not found");
  if (transfer.status !== "pending") throw new ApiError(409, "Only pending transfers can be rejected");

  const updated = await prisma.stockTransfer.update({
    where: { id: transferId },
    data: { status: "rejected", approvedBy: actorId },
  });

  await auditService.log({ userId: actorId, entity: "StockTransfer", entityId: transferId, action: "REJECT" });
  return updated;
}

async function listTransfers({ branchId }) {
  return prisma.stockTransfer.findMany({
    where: branchId ? { OR: [{ fromBranchId: branchId }, { toBranchId: branchId }] } : undefined,
    orderBy: { createdAt: "desc" },
  });
}

module.exports = {
  listProducts,
  createProduct,
  listInventory,
  setStock,
  requestTransfer,
  approveTransfer,
  rejectTransfer,
  listTransfers,
};
