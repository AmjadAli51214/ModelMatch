import mongoose from "mongoose";

declare global {
  var mongooseCache:
    | {
        conn: typeof mongoose | null;
        promise: Promise<typeof mongoose> | null;
      }
    | undefined;
}

const mongodbUri = process.env.MONGODB_URI;

if (!mongodbUri) {
  throw new Error("Please define the MONGODB_URI environment variable.");
}

const MONGODB_URI: string = mongodbUri;

const cached = global.mongooseCache ?? { conn: null, promise: null };
global.mongooseCache = cached;

export async function connectDB(): Promise<typeof mongoose> {
  if (cached.conn) {
    return cached.conn;
  }

  if (!cached.promise) {
    cached.promise = mongoose
      .connect(MONGODB_URI, {
        bufferCommands: false,
        serverSelectionTimeoutMS: 8000,
        connectTimeoutMS: 8000,
        socketTimeoutMS: 20000,
        maxPoolSize: 10,
        minPoolSize: 0,
        maxIdleTimeMS: 60000,
      })
      .then((mongooseInstance) => mongooseInstance)
      .catch((error: unknown) => {
        cached.promise = null;
        throw error;
      });
  }

  try {
    cached.conn = await cached.promise;
    return cached.conn;
  } catch (error) {
    console.error("DB Connection Error:", error); // sirf server pe dikhega
    throw new Error("Failed to connect to database."); // user ko generic
  }
}

export default connectDB;
