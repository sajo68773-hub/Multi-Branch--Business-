const { z } = require("zod");

const createEmployeeSchema = z.object({
  branchId: z.string().uuid(),
  userId: z.string().uuid().optional().nullable(),
  fullName: z.string().min(2),
  department: z.string().optional(),
  designation: z.string().optional(),
  joiningDate: z.string().datetime().optional(),
});

const updateEmployeeSchema = createEmployeeSchema.partial();

module.exports = { createEmployeeSchema, updateEmployeeSchema };
