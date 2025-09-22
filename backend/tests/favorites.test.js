const request = require("supertest");
const app = require("../app");

describe("Favorites Recommender Endpoint", () => {
  it("should return recommendations for valid tracks", async () => {
    const res = await request(app)
      .post("/api/favorite/recommend")
      .send({ tracks: ["Hey Jude", "Let It Be"] })
      .expect(200);

    expect(res.body).toHaveProperty("results");
    expect(Array.isArray(res.body.results)).toBe(true);
  });

  it("should return 400 when no tracks provided", async () => {
    const res = await request(app)
      .post("/api/favorite/recommend")
      .send({ tracks: [] });

    expect(res.statusCode).toBe(400);
    expect(res.body).toHaveProperty("error");
  });

  it("should return 400 when body is missing", async () => {
    const res = await request(app)
      .post("/api/favorite/recommend")
      .send({});
    expect(res.statusCode).toBe(400);
  });
});
