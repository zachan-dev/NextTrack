const request = require("supertest");
const app = require("../app");

describe("Artist Search Endpoint", () => {
  it("should return artists for a valid query", async () => {
    const res = await request(app).get("/api/artists/search?name=Madonna");
    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBeGreaterThan(0);
    expect(res.body[0]).toHaveProperty("name");
  });

  it("should return empty array for nonsense query", async () => {
    const res = await request(app).get("/api/artists/search?name=zzzzzzzzz");
    expect(res.statusCode).toBe(200);
    expect(res.body).toEqual([]);
  });

  it("should handle missing query param gracefully", async () => {
    const res = await request(app).get("/api/artists/search");
    expect(res.statusCode).toBe(400);
    expect(res.body).toHaveProperty("error");
  });
});
