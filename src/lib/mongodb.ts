import { MongoClient, type Db } from "mongodb";

const dbName = process.env.MONGODB_DB_NAME?.trim() || "ecoloop";

interface MongoCache {
  client: MongoClient | null;
  connectPromise: Promise<MongoClient> | null;
  isClosed: boolean;
}

const globalForMongo = globalThis as unknown as {
  _ecoLoopMongoCache?: MongoCache;
};

function getCache(): MongoCache {
  if (!globalForMongo._ecoLoopMongoCache) {
    globalForMongo._ecoLoopMongoCache = {
      client: null,
      connectPromise: null,
      isClosed: false,
    };
  }
  return globalForMongo._ecoLoopMongoCache;
}

export async function connectMongo(): Promise<{
  client: MongoClient;
  db: Db;
  recreated: boolean;
}> {
  const uri = process.env.MONGODB_URI?.trim();
  if (!uri) {
    throw new Error("MONGODB_URI is not configured in client environment");
  }

  const cache = getCache();
  let recreated = false;

  // Discard stale/closed client so warm serverless containers can recover cleanly
  if (cache.client && cache.isClosed) {
    cache.client = null;
    cache.connectPromise = null;
    cache.isClosed = false;
    recreated = true;
  }

  if (!cache.client) {
    const client = new MongoClient(uri, {
      maxPoolSize: 5,
      minPoolSize: 0,
      maxIdleTimeMS: 10000,
      serverSelectionTimeoutMS: 15000,
      connectTimeoutMS: 15000,
      socketTimeoutMS: 30000,
      family: 4,
    });

    client.on("close", () => {
      if (cache.client === client) {
        cache.isClosed = true;
      }
    });

    client.on("topologyClosed", () => {
      if (cache.client === client) {
        cache.isClosed = true;
      }
    });

    cache.client = client;
    cache.isClosed = false;
    recreated = true;

    cache.connectPromise = client.connect().catch((error) => {
      if (cache.client === client) {
        cache.client = null;
        cache.connectPromise = null;
        cache.isClosed = true;
      }
      client.close().catch(() => {});
      throw error;
    });
  }

  const connectedClient = await (cache.connectPromise as Promise<MongoClient>);
  return {
    client: connectedClient,
    db: connectedClient.db(dbName),
    recreated,
  };
}

export async function getMongoDb(): Promise<Db> {
  const { db } = await connectMongo();
  return db;
}
