const { z } = require("zod");

const createUserSchema = z.object({
  fullName: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(8),
  branchId: z.string().uuid().optional().nullable(),
  roleNames: z.array(z.string()).min(1, "Assign at least one role"),
});

const updateUserSchema = z.object({
  fullName: z.string().min(2).optional(),
  branchId: z.string().uuid().optional().nullable(),
  roleNames: z.array(z.string()).optional(),
  status: z.enum(["active", "suspended"]).optional(),
});

module.exports = { createUserSchema, updateUserSchema };
