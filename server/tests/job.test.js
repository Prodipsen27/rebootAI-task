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
              secure_url: "https://res.cloudinary.com/test/image/upload/job.png",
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

const validJob = {
  title: "Frontend Dev",
  designation: "Sr. Engineer",
  salary: "15,000",
  jobType: "Full-Time",
  category: "Engineering",
  location: "Remote",
  deadline: "2026-12-31",
  description: "Build things",
};

describe("Job CRUD", () => {
  let token;

  beforeAll(async () => {
    token = await getAuthToken();
  });

  const auth = () => ({ Authorization: `Bearer ${token}` });

  it("rejects creation without auth", async () => {
    const res = await request(app).post("/api/v1/jobs").send(validJob);
    expect(res.statusCode).toBe(401);
  });

  it("creates a job with comma-separated skills", async () => {
    const res = await request(app)
      .post("/api/v1/jobs")
      .set(auth())
      .field("title", validJob.title)
      .field("designation", validJob.designation)
      .field("salary", validJob.salary)
      .field("jobType", validJob.jobType)
      .field("category", validJob.category)
      .field("location", validJob.location)
      .field("deadline", validJob.deadline)
      .field("description", validJob.description)
      .field("skills", "React, CSS, HTML")
      .attach("image", Buffer.from("fake"), "job.png");

    expect(res.statusCode).toBe(201);
    expect(res.body.data.job.skills).toEqual(["React", "CSS", "HTML"]);
  });

  it("rejects invalid jobType", async () => {
    const res = await request(app)
      .post("/api/v1/jobs")
      .set(auth())
      .send({ ...validJob, jobType: "Nope" });
    expect(res.statusCode).toBe(400);
  });

  it("lists jobs with filters", async () => {
    await request(app).post("/api/v1/jobs").set(auth()).send(validJob);
    const res = await request(app).get("/api/v1/jobs?category=Engineering").set(auth());
    expect(res.statusCode).toBe(200);
    expect(res.body.data.length).toBeGreaterThanOrEqual(1);
    expect(res.body.pagination).toHaveProperty("totalItems");
  });

  it("gets a single job", async () => {
    const created = await request(app).post("/api/v1/jobs").set(auth()).send(validJob);
    const id = created.body.data.job._id;
    const res = await request(app).get(`/api/v1/jobs/${id}`).set(auth());
    expect(res.statusCode).toBe(200);
    expect(res.body.data.job._id).toBe(id);
  });

  it("toggles job status", async () => {
    const created = await request(app).post("/api/v1/jobs").set(auth()).send(validJob);
    const id = created.body.data.job._id;
    const res = await request(app).patch(`/api/v1/jobs/${id}/status`).set(auth()).send({});
    expect(res.statusCode).toBe(200);
    expect(res.body.data.job.status).toBe(false);
  });

  it("updates a job and its skills array", async () => {
    const created = await request(app).post("/api/v1/jobs").set(auth()).send(validJob);
    const id = created.body.data.job._id;
    const res = await request(app)
      .put(`/api/v1/jobs/${id}`)
      .set(auth())
      .send({ title: "Lead FE", skills: ["Vue", "TypeScript"] });
    expect(res.statusCode).toBe(200);
    expect(res.body.data.job.title).toBe("Lead FE");
    expect(res.body.data.job.skills).toEqual(["Vue", "TypeScript"]);
  });

  it("returns 404 for a missing job", async () => {
    const res = await request(app).get("/api/v1/jobs/000000000000000000000000").set(auth());
    expect(res.statusCode).toBe(404);
  });

  it("deletes a job", async () => {
    const created = await request(app).post("/api/v1/jobs").set(auth()).send(validJob);
    const id = created.body.data.job._id;
    const del = await request(app).delete(`/api/v1/jobs/${id}`).set(auth());
    expect(del.statusCode).toBe(200);
    const after = await request(app).get(`/api/v1/jobs/${id}`).set(auth());
    expect(after.statusCode).toBe(404);
  });

  it("bulk deletes jobs", async () => {
    const a = await request(app).post("/api/v1/jobs").set(auth()).send(validJob);
    const b = await request(app).post("/api/v1/jobs").set(auth()).send(validJob);
    const ids = [a.body.data.job._id, b.body.data.job._id];
    const res = await request(app).delete("/api/v1/jobs").set(auth()).send({ ids });
    expect(res.statusCode).toBe(200);
    expect(res.body.data.deletedCount).toBe(2);
  });
});
