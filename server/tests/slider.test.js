const request = require("supertest");
const app = require("../src/app");
const { getAuthToken } = require("./helpers");

// Mock the Cloudinary config so the real upload middleware runs (busboy parses
// fields + file) but the network upload is faked with a dummy secure_url.
jest.mock("../src/config/cloudinary", () => {
  const { PassThrough } = require("stream");
  return {
    cloudinary: {
      config: () => ({ cloud_name: "test" }),
      uploader: {
        upload_stream: (_opts, cb) => {
          const stream = new PassThrough();
          let buf = Buffer.alloc(0);
          stream.on("data", (c) => (buf = Buffer.concat([buf, c])));
          stream.end = (chunk) => {
            if (chunk) buf = Buffer.concat([buf, chunk]);
            cb(null, {
              secure_url: "https://res.cloudinary.com/test/image/upload/test.png",
              public_id: "test",
            });
          };
          return stream;
        },
        destroy: jest.fn((_id, _o, cb) => (cb ? cb() : null)),
      },
    },
    publicIdFromUrl: () => "test",
  };
});

describe("Slider CRUD", () => {
  let token;

  beforeAll(async () => {
    token = await getAuthToken();
  });

  const auth = () => ({ Authorization: `Bearer ${token}` });

  it("rejects creation without auth", async () => {
    const res = await request(app).post("/api/v1/sliders").send({ name: "Banner" });
    expect(res.statusCode).toBe(401);
  });

  it("creates a slider", async () => {
    const res = await request(app)
      .post("/api/v1/sliders")
      .set(auth())
      .field("name", "Banner 1")
      .attach("image", Buffer.from("fake"), "test.png");

    expect(res.statusCode).toBe(201);
    expect(res.body.data.slider.name).toBe("Banner 1");
    expect(res.body.data.slider.image).toContain("cloudinary");
  });

  it("lists sliders with pagination shape", async () => {
    const res = await request(app).get("/api/v1/sliders?page=1&limit=8").set(auth());
    expect(res.statusCode).toBe(200);
    expect(res.body.pagination).toHaveProperty("currentPage");
    expect(res.body.pagination).toHaveProperty("totalItems");
  });

  it("gets a single slider", async () => {
    const created = await request(app)
      .post("/api/v1/sliders")
      .set(auth())
      .field("name", "Banner 2")
      .attach("image", Buffer.from("fake"), "test.png");
    const id = created.body.data.slider._id;

    const res = await request(app).get(`/api/v1/sliders/${id}`).set(auth());
    expect(res.statusCode).toBe(200);
    expect(res.body.data.slider._id).toBe(id);
  });

  it("toggles slider status", async () => {
    const created = await request(app)
      .post("/api/v1/sliders")
      .set(auth())
      .field("name", "Banner 3")
      .attach("image", Buffer.from("fake"), "test.png");
    const id = created.body.data.slider._id;

    const res = await request(app)
      .patch(`/api/v1/sliders/${id}/status`)
      .set(auth())
      .send({});
    expect(res.statusCode).toBe(200);
    expect(res.body.data.slider.status).toBe(false); // default true -> flipped
  });

  it("updates a slider name", async () => {
    const created = await request(app)
      .post("/api/v1/sliders")
      .set(auth())
      .field("name", "Banner 4")
      .attach("image", Buffer.from("fake"), "test.png");
    const id = created.body.data.slider._id;

    const res = await request(app)
      .put(`/api/v1/sliders/${id}`)
      .set(auth())
      .send({ name: "Renamed" });
    expect(res.statusCode).toBe(200);
    expect(res.body.data.slider.name).toBe("Renamed");
  });

  it("returns 404 for a missing slider", async () => {
    const res = await request(app)
      .get("/api/v1/sliders/000000000000000000000000")
      .set(auth());
    expect(res.statusCode).toBe(404);
  });

  it("deletes a slider", async () => {
    const created = await request(app)
      .post("/api/v1/sliders")
      .set(auth())
      .field("name", "Banner 5")
      .attach("image", Buffer.from("fake"), "test.png");
    const id = created.body.data.slider._id;

    const del = await request(app).delete(`/api/v1/sliders/${id}`).set(auth());
    expect(del.statusCode).toBe(200);

    const after = await request(app).get(`/api/v1/sliders/${id}`).set(auth());
    expect(after.statusCode).toBe(404);
  });

  it("bulk deletes sliders", async () => {
    const a = await request(app).post("/api/v1/sliders").set(auth()).field("name", "A").attach("image", Buffer.from("fake"), "t.png");
    const b = await request(app).post("/api/v1/sliders").set(auth()).field("name", "B").attach("image", Buffer.from("fake"), "t.png");
    const ids = [a.body.data.slider._id, b.body.data.slider._id];

    const res = await request(app)
      .delete("/api/v1/sliders")
      .set(auth())
      .send({ ids });
    expect(res.statusCode).toBe(200);
    expect(res.body.data.deletedCount).toBe(2);
  });
});
