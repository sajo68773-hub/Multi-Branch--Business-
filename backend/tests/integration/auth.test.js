// Integration test against the real app + a test database.
// Requires DATABASE_URL (pointed at a disposable test DB) and a seeded admin user.
// Run: npm test  (see README for test-database setup)
const request = require("supertest");
const app = require("../../src/app");

describe("POST /api/v1/auth/login", () => {
  it("rejects malformed payloads with 400", async () => {
    const res = await request(app).post("/api/v1/auth/login").send({ email: "not-an-email" });
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  it("rejects invalid credentials with 401", async () => {
    const res = await request(app)
      .post("/api/v1/auth/login")
      .send({ email: "nobody@example.com", password: "wrongpassword" });
    expect(res.status).toBe(401);
  });

  // Requires the seed script to have run against the test database first.
  it("logs in successfully with seeded admin credentials", async () => {
    const res = await request(app)
      .post("/api/v1/auth/login")
      .send({ email: "admin@acme.test", password: "Admin@12345" });

    expect(res.status).toBe(200);
    expect(res.body.data.accessToken).toBeDefined();
    expect(res.body.data.user.roles).toContain("HQ_ADMIN");
  });
});

describe("GET /api/v1/health", () => {
  it("returns ok status without authentication", async () => {
    const res = await request(app).get("/api/v1/health");
    expect(res.status).toBe(200);
    expect(res.body.status).toBe("ok");
  });
});
