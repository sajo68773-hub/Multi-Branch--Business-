const asyncHandler = require("../../utils/asyncHandler");
const { ok } = require("../../utils/response");
const service = require("./notification.service");

const list = asyncHandler(async (req, res) => ok(res, await service.listForUser(req.user.id)));
const markRead = asyncHandler(async (req, res) => {
  await service.markRead(req.params.id, req.user.id);
  ok(res, { message: "Marked as read" });
});

module.exports = { list, markRead };
