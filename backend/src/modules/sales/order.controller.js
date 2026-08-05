const asyncHandler = require("../../utils/asyncHandler");
const { ok, created } = require("../../utils/response");
const service = require("./order.service");

const create = asyncHandler(async (req, res) => created(res, await service.createOrder(req.body, req.user.id)));
const list = asyncHandler(async (req, res) => ok(res, await service.listOrders({ branchId: req.query.branchId })));
const getById = asyncHandler(async (req, res) => ok(res, await service.getOrderById(req.params.id)));
const cancel = asyncHandler(async (req, res) => ok(res, await service.cancelOrder(req.params.id, req.user.id)));
const recordPayment = asyncHandler(async (req, res) => created(res, await service.recordPayment(req.params.id, req.body, req.user.id)));

// Simple JSON "invoice" representation — a PDF renderer can be swapped in later
// (e.g. pdfkit) without changing the route contract.
const getInvoice = asyncHandler(async (req, res) => {
  const order = await service.getOrderById(req.params.id);
  if (!order.invoice) return ok(res, null);
  ok(res, {
    invoiceId: order.invoice.id,
    orderId: order.id,
    branch: order.branch.name,
    items: order.items.map((i) => ({
      product: i.product.name,
      quantity: i.quantity,
      unitPrice: i.unitPrice,
      lineTotal: Number(i.unitPrice) * i.quantity,
    })),
    taxAmount: order.invoice.taxAmount,
    totalAmount: order.invoice.totalAmount,
    payments: order.invoice.payments,
    issuedAt: order.invoice.createdAt,
  });
});

module.exports = { create, list, getById, cancel, recordPayment, getInvoice };
