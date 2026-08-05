const { hashPassword, verifyPassword } = require("../../src/utils/password");

describe("password utils", () => {
  it("hashes a password and verifies it correctly", async () => {
    const hash = await hashPassword("Sup3rSecret!");
    expect(hash).not.toBe("Sup3rSecret!");

    const valid = await verifyPassword("Sup3rSecret!", hash);
    expect(valid).toBe(true);
  });

  it("rejects an incorrect password", async () => {
    const hash = await hashPassword("Sup3rSecret!");
    const valid = await verifyPassword("WrongPassword", hash);
    expect(valid).toBe(false);
  });
});
