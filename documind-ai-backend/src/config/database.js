import "dotenv/config";
import { MongoClient } from "mongodb";

const uri = process.env.MONGODB_URI;

if (!uri) {
  throw new Error(
    "MONGODB_URI is not defined in .env"
  );
}

const client = new MongoClient(uri, {
  tls: true,
  serverSelectionTimeoutMS: 10000,
  connectTimeoutMS: 10000
});

let database = null;

export async function connectDatabase() {
  try {

    await client.connect();

    // Test the connection
    await client.db("admin").command({
      ping: 1
    });

    database = client.db(
      process.env.MONGODB_DB_NAME || "documind"
    );

    console.log(
      "✅ MongoDB connected successfully"
    );

    return database;

  } catch (error) {

    console.error(
      "❌ MongoDB connection failed:",
      error
    );

    throw error;
  }
}

export function getDatabase() {

  if (!database) {
    throw new Error(
      "MongoDB database is not connected"
    );
  }

  return database;
}