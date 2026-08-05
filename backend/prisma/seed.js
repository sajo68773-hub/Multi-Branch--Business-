/* eslint-disable no-console */
const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");

const prisma = new PrismaClient();

const ROLES = [
  { name: "HQ_ADMIN", description: "Head office administrator — full company-wide access" },
  { name: "BRANCH_MANAGER", description: "Manages a single branch: staff, inventory, sales" },
  { name: "CASHIER", description: "Creates sales orders and records payments" },
  { name: "HR_OFFICER", description: "Manages employee records and attendance" },
];

const PERMISSIONS = [
  "BRANCH_WRITE",
  "USER_WRITE",
  "EMPLOYEE_WRITE",
  "INVENTORY_WRITE",
  "SALES_WRITE",
  "SALES_VOID",
  "REPORT_VIEW",
  "AUDIT_VIEW",
];

async function main() {
  console.log("Seeding roles & permissions...");

  const permissionRecords = await Promise.all(
    PERMISSIONS.map((code) => prisma.permission.upsert({ where: { code }, update: {}, create: { code } }))
  );

  const roleRecords = {};
  for (const role of ROLES) {
    roleRecords[role.name] = await prisma.role.upsert({
      where: { name: role.name },
      update: {},
      create: role,
    });
  }

  // Grant HQ_ADMIN every permission
  for (const perm of permissionRecords) {
    await prisma.rolePermission.upsert({
      where: { roleId_permissionId: { roleId: roleRecords.HQ_ADMIN.id, permissionId: perm.id } },
      update: {},
      create: { roleId: roleRecords.HQ_ADMIN.id, permissionId: perm.id },
    });
  }

  console.log("Seeding demo company & branch...");
  const company = await prisma.company.upsert({
    where: { registrationNo: "REG-0001" },
    update: {},
    create: { name: "Acme Retail Group", registrationNo: "REG-0001" },
  });

  const branch = await prisma.branch.upsert({
    where: { code: "HQ-001" },
    update: {},
    create: { companyId: company.id, name: "Head Office - Islamabad", code: "HQ-001", address: "Islamabad, Pakistan" },
  });

  console.log("Seeding admin user (email: admin@acme.test / password: Admin@12345)...");
  const passwordHash = await bcrypt.hash("Admin@12345", 12);

  const adminUser = await prisma.user.upsert({
    where: { email: "admin@acme.test" },
    update: {},
    create: {
      fullName: "System Administrator",
      email: "admin@acme.test",
      passwordHash,
      branchId: branch.id,
      status: "active",
    },
  });

  await prisma.userRole.upsert({
    where: { userId_roleId: { userId: adminUser.id, roleId: roleRecords.HQ_ADMIN.id } },
    update: {},
    create: { userId: adminUser.id, roleId: roleRecords.HQ_ADMIN.id },
  });

  console.log("Seeding sample category & product...");
  const category = await prisma.category.upsert({
    where: { name: "General" },
    update: {},
    create: { name: "General" },
  });

  const product = await prisma.product.upsert({
    where: { sku: "SKU-0001" },
    update: {},
    create: { sku: "SKU-0001", name: "Sample Product", price: 1500, categoryId: category.id },
  });

  await prisma.inventory.upsert({
    where: { branchId_productId: { branchId: branch.id, productId: product.id } },
    update: {},
    create: { branchId: branch.id, productId: product.id, quantity: 100, lowStockThreshold: 10 },
  });

  console.log("Seed complete.");
  console.log("Login with: admin@acme.test / Admin@12345");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
