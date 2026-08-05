const asyncHandler = require("../../utils/asyncHandler");
const { ok, created } = require("../../utils/response");
const service = require("./inventory.service");

const listProducts = asyncHandler(async (req, res) => ok(res, await service.listProducts()));
const createProduct = asyncHandler(async (req, res) => created(res, await service.createProduct(req.body, req.user.id)));

const listInventory = asyncHandler(async (req, res) => ok(res, await service.listInventory({ branchId: req.query.branchId })));
const setStock = asyncHandler(async (req, res) => ok(res, await service.setStock(req.body, req.user.id)));

const requestTransfer = asyncHandler(async (req, res) => created(res, await service.requestTransfer(req.body, req.user.id)));
const approveTransfer = asyncHandler(async (req, res) => ok(res, await service.approveTransfer(req.params.id, req.user.id)));
const rejectTransfer = asyncHandler(async (req, res) => ok(res, await service.rejectTransfer(req.params.id, req.user.id)));
const listTransfers = asyncHandler(async (req, res) => ok(res, await service.listTransfers({ branchId: req.query.branchId })));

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
