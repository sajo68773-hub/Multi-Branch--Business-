const asyncHandler = require("../../utils/asyncHandler");
const { ok, created } = require("../../utils/response");
const service = require("./user.service");

const list = asyncHandler(async (req, res) => ok(res, await service.list({ branchId: req.query.branchId })));
const getById = asyncHandler(async (req, res) => ok(res, await service.getById(req.params.id)));
const create = asyncHandler(async (req, res) => created(res, await service.create(req.body, req.user.id)));
const update = asyncHandler(async (req, res) => ok(res, await service.update(req.params.id, req.body, req.user.id)));
const resetPassword = asyncHandler(async (req, res) => {
  await service.resetPassword(req.params.id, req.body.newPassword, req.user.id);
  ok(res, { message: "Password reset successfully" });
});

module.exports = { list, getById, create, update, resetPassword };
