import { MongoClient } from "mongodb";

const uri = process.env.MONGODB_URI;

const dbName =
  process.env.MONGODB_DB_NAME || "documind";

if (!uri) {
  throw new Error(
    "MONGODB_URI is missing from .env"
  );
}

const client = new MongoClient(uri);

let db;

export async function connectDB() {

  if (db) {
    return db;
  }

  await client.connect();

  db = client.db(dbName);

  console.log(
    "✅ MongoDB connected successfully"
  );

  return db;
}

export async function getDB() {

  if (!db) {
    await connectDB();
  }

  return db;
}