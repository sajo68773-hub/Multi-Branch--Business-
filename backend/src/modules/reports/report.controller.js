const asyncHandler = require("../../utils/asyncHandler");
const { ok } = require("../../utils/response");
const service = require("./report.service");

const salesSummary = asyncHandler(async (req, res) =>
  ok(res, await service.salesSummary({ branchId: req.query.branchId, from: req.query.from, to: req.query.to }))
);
const lowStock = asyncHandler(async (req, res) => ok(res, await service.lowStockReport({ branchId: req.query.branchId })));
const topProducts = asyncHandler(async (req, res) =>
  ok(res, await service.topProducts({ branchId: req.query.branchId, limit: req.query.limit ? parseInt(req.query.limit, 10) : undefined }))
);

module.exports = { salesSummary, lowStock, topProducts };
