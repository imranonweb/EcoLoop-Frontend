import { MongoClient, type Db } from "mongodb";

const uri = process.env.MONGODB_URI;
const dbName = process.env.MONGODB_DB_NAME || "ecoloop";

const globalForMongo = globalThis as unknown as {
  _ecoLoopMongoClient?: MongoClient;
};

function getClient(): MongoClient {
  if (!uri) {
    throw new Error("MONGODB_URI is not configured in client environment");
  }

  if (!globalForMongo._ecoLoopMongoClient) {
    globalForMongo._ecoLoopMongoClient = new MongoClient(uri, {
      serverSelectionTimeoutMS: 10000,
      connectTimeoutMS: 10000,
    });
  }

  return globalForMongo._ecoLoopMongoClient;
}

export function getMongoClient(): MongoClient {
  return getClient();
}

export function getMongoDb(): Db {
  return getClient().db(dbName);
}
