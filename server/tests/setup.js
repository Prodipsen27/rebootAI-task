const mongoose = require("mongoose");
const { MongoMemoryServer } = require("mongodb-memory-server");

let mongo;

// Start an in-memory MongoDB and export its URI before any module reads env.
beforeAll(async () => {
  mongo = await MongoMemoryServer.create();
  process.env.MONGO_URI = mongo.getUri();
  await mongoose.connect(process.env.MONGO_URI);
});

// Clear all collections between tests for isolation.
// We keep the `admins` collection intact: the auth middleware re-looks-up the
// admin on every request, so deleting it would invalidate tokens issued in
// beforeAll. Test admins are harmless and deduplicated by the unique email index.
afterEach(async () => {
  const collections = mongoose.connection.collections;
  for (const key in collections) {
    if (key === "admins") continue;
    await collections[key].deleteMany({});
  }
});

afterAll(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.connection.close();
  await mongo.stop();
});
