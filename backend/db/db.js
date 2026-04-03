import mongoose from "mongoose";

mongoose.set("bufferCommands", false);

const isLocalMongoUri = (mongoUri) =>
  /^mongodb(\+srv)?:\/\/(127\.0\.0\.1|0\.0\.0\.0|localhost)([:/]|$)/i.test(mongoUri);

async function connect() {
  const mongoUri = process.env.MONGO_URI;

  if (!mongoUri) {
    throw new Error("MONGO_URI is missing");
  }

  if (process.env.NODE_ENV === "production" && isLocalMongoUri(mongoUri)) {
    throw new Error(
      "MONGO_URI points to a local MongoDB instance. Set a hosted MongoDB URI in your deployment environment."
    );
  }

  await mongoose.connect(mongoUri, {
    serverSelectionTimeoutMS: 10000,
  });

  console.log("connected to database...");
}

export default connect;
