const request = require("supertest");
const app = require("../src/app");

describe("Auth — register / login / me", () => {
  const creds = { email: "admin@test.com", password: "secret123" };

  it("registers a new admin and returns a token", async () => {
    const res = await request(app)
      .post("/api/v1/auth/register")
      .send(creds);

    expect(res.statusCode).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.token).toBeDefined();
    expect(res.body.data.admin.password).toBeUndefined(); // password stripped
  });

  it("rejects duplicate registration", async () => {
    await request(app).post("/api/v1/auth/register").send(creds);
    const res = await request(app).post("/api/v1/auth/register").send(creds);
    expect(res.statusCode).toBe(409);
    expect(res.body.error).toBe("EMAIL_EXISTS");
  });

  it("logs in successfully with correct credentials", async () => {
    await request(app).post("/api/v1/auth/register").send(creds);
    const res = await request(app).post("/api/v1/auth/login").send(creds);

    expect(res.statusCode).toBe(200);
    expect(res.body.data.token).toBeDefined();
  });

  it("rejects login with wrong password", async () => {
    await request(app).post("/api/v1/auth/register").send(creds);
    const res = await request(app)
      .post("/api/v1/auth/login")
      .send({ email: creds.email, password: "wrong" });

    expect(res.statusCode).toBe(401);
    expect(res.body.error).toBe("INVALID_CREDENTIALS");
  });

  it("rejects /me without a token", async () => {
    const res = await request(app).get("/api/v1/auth/me");
    expect(res.statusCode).toBe(401);
    expect(res.body.error).toBe("NO_TOKEN");
  });

  it("returns the admin profile via /me with a valid token", async () => {
    await request(app).post("/api/v1/auth/register").send(creds);
    const login = await request(app).post("/api/v1/auth/login").send(creds);
    const token = login.body.data.token;

    const res = await request(app)
      .get("/api/v1/auth/me")
      .set("Authorization", `Bearer ${token}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.data.admin.email).toBe(creds.email);
  });
});
