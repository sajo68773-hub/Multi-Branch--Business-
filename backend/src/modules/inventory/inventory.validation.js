const { z } = require("zod");

const createProductSchema = z.object({
  sku: z.string().min(2),
  name: z.string().min(2),
  price: z.number().positive(),
  categoryId: z.string().uuid().optional().nullable(),
});

const adjustStockSchema = z.object({
  branchId: z.string().uuid(),
  productId: z.string().uuid(),
  quantity: z.number().int(),
  lowStockThreshold: z.number().int().optional(),
});

const createTransferSchema = z.object({
  fromBranchId: z.string().uuid(),
  toBranchId: z.string().uuid(),
  productId: z.string().uuid(),
  quantity: z.number().int().positive(),
});

module.exports = { createProductSchema, adjustStockSchema, createTransferSchema };
