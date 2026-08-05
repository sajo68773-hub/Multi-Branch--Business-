const asyncHandler = require("../../utils/asyncHandler");
const { ok } = require("../../utils/response");
const auditService = require("./audit.service");

const listAuditLogs = asyncHandler(async (req, res) => {
  const { userId, entity, from, to, page, pageSize } = req.query;
  const result = await auditService.list({
    userId,
    entity,
    from,
    to,
    page: page ? parseInt(page, 10) : undefined,
    pageSize: pageSize ? parseInt(pageSize, 10) : undefined,
  });
  ok(res, result.items, { total: result.total, page: result.page, pageSize: result.pageSize });
});

module.exports = { listAuditLogs };
