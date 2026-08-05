const prisma = require("../../config/db");

async function salesSummary({ branchId, from, to }) {
  const where = {
    status: { in: ["confirmed", "completed"] },
    ...(branchId && { branchId }),
    ...(from || to
      ? { createdAt: { ...(from && { gte: new Date(from) }), ...(to && { lte: new Date(to) }) } }
      : {}),
  };

  const orders = await prisma.order.findMany({
    where,
    include: { invoice: true, branch: { select: { id: true, name: true } } },
  });

  const totalRevenue = orders.reduce((sum, o) => sum + Number(o.invoice?.totalAmount || 0), 0);
  const totalOrders = orders.length;

  const byBranchMap = {};
  for (const o of orders) {
    const key = o.branch.name;
    byBranchMap[key] = (byBranchMap[key] || 0) + Number(o.invoice?.totalAmount || 0);
  }
  const byBranch = Object.entries(byBranchMap).map(([branch, revenue]) => ({ branch, revenue }));

  return { totalRevenue, totalOrders, byBranch };
}

async function lowStockReport({ branchId }) {
  const inventory = await prisma.inventory.findMany({
    where: branchId ? { branchId } : undefined,
    include: { product: true, branch: { select: { id: true, name: true } } },
  });
  return inventory.filter((i) => i.quantity <= i.lowStockThreshold);
}

async function topProducts({ branchId, limit = 5 }) {
  const items = await prisma.orderItem.findMany({
    where: branchId ? { order: { branchId } } : undefined,
    include: { product: true },
  });

  const map = {};
  for (const item of items) {
    const key = item.product.name;
    map[key] = (map[key] || 0) + item.quantity;
  }

  return Object.entries(map)
    .map(([product, unitsSold]) => ({ product, unitsSold }))
    .sort((a, b) => b.unitsSold - a.unitsSold)
    .slice(0, limit);
}

module.exports = { salesSummary, lowStockReport, topProducts };
