const asyncHandler = require("../../utils/asyncHandler");
const { ok, created } = require("../../utils/response");
const service = require("./branch.service");

const list = asyncHandler(async (req, res) => ok(res, await service.list()));
const getById = asyncHandler(async (req, res) => ok(res, await service.getById(req.params.id)));
const create = asyncHandler(async (req, res) => created(res, await service.create(req.body, req.user.id)));
const update = asyncHandler(async (req, res) => ok(res, await service.update(req.params.id, req.body, req.user.id)));
const deactivate = asyncHandler(async (req, res) => ok(res, await service.setStatus(req.params.id, "inactive", req.user.id)));
const activate = asyncHandler(async (req, res) => ok(res, await service.setStatus(req.params.id, "active", req.user.id)));

module.exports = { list, getById, create, update, deactivate, activate };
