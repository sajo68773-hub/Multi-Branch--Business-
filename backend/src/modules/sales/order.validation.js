const { z } = require("zod");

const createOrderSchema = z.object({
  branchId: z.string().uuid(),
  items: z
    .array(
      z.object({
        productId: z.string().uuid(),
        quantity: z.number().int().positive(),
      })
    )
    .min(1, "Order must contain at least one item"),
  taxRate: z.number().min(0).max(1).optional(), // e.g. 0.05 = 5%
});

const recordPaymentSchema = z.object({
  amount: z.number().positive(),
  method: z.enum(["cash", "card", "bank_transfer"]).default("cash"),
});

module.exports = { createOrderSchema, recordPaymentSchema };
