const { requireRole, enforceBranchScope } = require("../../src/middleware/rbac.middleware");

function mockRes() {
  return {};
}

describe("rbac.middleware", () => {
  describe("requireRole", () => {
    it("calls next() when the user has an allowed role", () => {
      const req = { user: { roles: ["BRANCH_MANAGER"] } };
      const next = jest.fn();
      requireRole("HQ_ADMIN", "BRANCH_MANAGER")(req, mockRes(), next);
      expect(next).toHaveBeenCalledTimes(1);
    });

    it("throws ApiError(403) when the user lacks an allowed role", () => {
      const req = { user: { roles: ["CASHIER"] } };
      const next = jest.fn();
      expect(() => requireRole("HQ_ADMIN")(req, mockRes(), next)).toThrow(
        "You do not have permission to perform this action"
      );
    });
  });

  describe("enforceBranchScope", () => {
    it("allows HQ_ADMIN to access any branch", () => {
      const req = { user: { roles: ["HQ_ADMIN"], branchId: "branch-1" }, params: { branchId: "branch-2" }, query: {}, body: {} };
      const next = jest.fn();
      enforceBranchScope(req, mockRes(), next);
      expect(next).toHaveBeenCalledTimes(1);
    });

    it("blocks non-HQ users from accessing another branch's data", () => {
      const req = { user: { roles: ["BRANCH_MANAGER"], branchId: "branch-1" }, params: { branchId: "branch-2" }, query: {}, body: {} };
      const next = jest.fn();
      expect(() => enforceBranchScope(req, mockRes(), next)).toThrow(
        "You cannot access data outside your own branch"
      );
    });

    it("allows non-HQ users to access their own branch's data", () => {
      const req = { user: { roles: ["BRANCH_MANAGER"], branchId: "branch-1" }, params: { branchId: "branch-1" }, query: {}, body: {} };
      const next = jest.fn();
      enforceBranchScope(req, mockRes(), next);
      expect(next).toHaveBeenCalledTimes(1);
    });
  });
});
