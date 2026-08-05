const prisma = require("../../config/db");
const ApiError = require("../../utils/ApiError");
const auditService = require("../audit/audit.service");

// Creates an order + line items + invoice atomically, and decrements stock
// so two simultaneous orders can never oversell the same unit.
async function createOrder({ branchId, items, taxRate = 0 }, actorId) {
  return prisma.$transaction(async (tx) => {
    let subtotal = 0;
    const lineData = [];

    for (const item of items) {
      const inventory = await tx.inventory.findUnique({
        where: { branchId_productId: { branchId, productId: item.productId } },
        include: { product: true },
      });

      if (!inventory || inventory.quantity < item.quantity) {
        throw new ApiError(400, `Insufficient stock for product ${item.productId}`);
      }

      await tx.inventory.update({
        where: { id: inventory.id },
        data: { quantity: { decrement: item.quantity } },
      });

      const unitPrice = Number(inventory.product.price);
      subtotal += unitPrice * item.quantity;
      lineData.push({ productId: item.productId, quantity: item.quantity, unitPrice });
    }

    const taxAmount = subtotal * taxRate;
    const totalAmount = subtotal + taxAmount;

    const order = await tx.order.create({
      data: {
        branchId,
        createdBy: actorId,
        status: "confirmed",
        items: { create: lineData },
        invoice: { create: { totalAmount, taxAmount } },
      },
      include: { items: { include: { product: true } }, invoice: true },
    });

    return order;
  }).then(async (order) => {
    await auditService.log({ userId: actorId, entity: "Order", entityId: order.id, action: "CREATE", metadata: { branchId, items } });
    return order;
  });
}

async function listOrders({ branchId }) {
  return prisma.order.findMany({
    where: branchId ? { branchId } : undefined,
    include: { items: { include: { product: true } }, invoice: true },
    orderBy: { createdAt: "desc" },
  });
}

async function getOrderById(id) {
  const order = await prisma.order.findUnique({
    where: { id },
    include: { items: { include: { product: true } }, invoice: { include: { payments: true } }, branch: true },
  });
  if (!order) throw new ApiError(404, "Order not found");
  return order;
}

async function cancelOrder(id, actorId) {
  return prisma.$transaction(async (tx) => {
    const order = await tx.order.findUnique({ where: { id }, include: { items: true } });
    if (!order) throw new ApiError(404, "Order not found");
    if (order.status === "cancelled") throw new ApiError(409, "Order already cancelled");

    // Restock items
    for (const item of order.items) {
      await tx.inventory.update({
        where: { branchId_productId: { branchId: order.branchId, productId: item.productId } },
        data: { quantity: { increment: item.quantity } },
      });
    }

    return tx.order.update({ where: { id }, data: { status: "cancelled" } });
  }).then(async (order) => {
    await auditService.log({ userId: actorId, entity: "Order", entityId: id, action: "UPDATE", metadata: { status: "cancelled" } });
    return order;
  });
}

async function recordPayment(orderId, { amount, method }, actorId) {
  const order = await getOrderById(orderId);
  if (!order.invoice) throw new ApiError(400, "Order has no invoice yet");

  const payment = await prisma.payment.create({
    data: { invoiceId: order.invoice.id, amount, method },
  });

  await auditService.log({ userId: actorId, entity: "Payment", entityId: payment.id, action: "CREATE", metadata: { orderId, amount, method } });
  return payment;
}

module.exports = { createOrder, listOrders, getOrderById, cancelOrder, recordPayment };
