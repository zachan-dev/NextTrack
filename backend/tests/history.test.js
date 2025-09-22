const request = require("supertest");
const app = require("../app");

describe("Historical Explorer Endpoint", () => {
  it("should return artists active in 1980s", async () => {
    const res = await request(app).get("/api/history/artists?start=1980&end=1990");
    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  it("should return empty array for a far future range", async () => {
    const res = await request(app).get("/api/history/artists?start=3000&end=3010");
    expect(res.statusCode).toBe(200);
    expect(res.body).toEqual([]);
  });

  it("should return 400 if start or end year missing", async () => {
    const res = await request(app).get("/api/history/artists?start=1980");
    expect(res.statusCode).toBe(400);
    expect(res.body).toHaveProperty("error");
  });
});
