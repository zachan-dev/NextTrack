const request = require("supertest");
const app = require("../app");

describe("Health Check", () => {
  it("returns OK status", async () => {
    const res = await request(app).get("/api/health");
    expect(res.statusCode).toBe(200);
    expect(res.body).toEqual({ status: "ok" });
  });
});
