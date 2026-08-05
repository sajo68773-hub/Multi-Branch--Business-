const asyncHandler = require("../../utils/asyncHandler");
const { ok, created } = require("../../utils/response");
const service = require("./employee.service");

const list = asyncHandler(async (req, res) => ok(res, await service.list({ branchId: req.query.branchId })));
const getById = asyncHandler(async (req, res) => ok(res, await service.getById(req.params.id)));
const create = asyncHandler(async (req, res) => created(res, await service.create(req.body, req.user.id)));
const update = asyncHandler(async (req, res) => ok(res, await service.update(req.params.id, req.body, req.user.id)));

const checkIn = asyncHandler(async (req, res) => created(res, await service.checkIn(req.params.id)));
const checkOut = asyncHandler(async (req, res) => ok(res, await service.checkOut(req.params.id)));
const attendanceSummary = asyncHandler(async (req, res) =>
  ok(res, await service.attendanceSummary(req.params.id, { from: req.query.from, to: req.query.to }))
);

module.exports = { list, getById, create, update, checkIn, checkOut, attendanceSummary };
