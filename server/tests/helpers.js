const request = require("supertest");
const app = require("../src/app");

// Registers a fresh admin and returns a valid JWT by hitting the real login flow.
async function getAuthToken(email = "admin@test.com", password = "secret123") {
  await request(app)
    .post("/api/v1/auth/register")
    .send({ email, password });

  const res = await request(app)
    .post("/api/v1/auth/login")
    .send({ email, password });

  return res.body.data.token;
}

module.exports = { getAuthToken };
