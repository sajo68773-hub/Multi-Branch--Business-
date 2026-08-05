const { z } = require("zod");

const createBranchSchema = z.object({
  companyId: z.string().uuid(),
  name: z.string().min(2),
  code: z.string().min(2).max(20),
  address: z.string().optional(),
});

const updateBranchSchema = createBranchSchema.partial();

module.exports = { createBranchSchema, updateBranchSchema };
