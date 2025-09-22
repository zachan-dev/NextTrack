const request = require("supertest");
const app = require("../app");

describe("Genre Explorer Endpoint", () => {
  it("should return tracks for a known genre", async () => {
    const res = await request(app).get("/api/explore/genre?tag=rock");
    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  it("should return empty array for unknown genre", async () => {
    const res = await request(app).get("/api/explore/genre?tag=madeupgenre");
    expect(res.statusCode).toBe(200);
    expect(res.body).toEqual([]);
  });

  it("should return 400 if no genre tag provided", async () => {
    const res = await request(app).get("/api/explore/genre");
    expect(res.statusCode).toBe(400);
    expect(res.body).toHaveProperty("error");
  });
});
