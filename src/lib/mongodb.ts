import { MongoClient } from 'mongodb';

declare global {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  var __mongoClient: MongoClient | undefined;
}

const uri = process.env.MONGODB_URI;
if (!uri) {
  throw new Error('MONGODB_URI environment variable is required');
}

// Use a global variable so the client is reused across module reloads in development
export const mongoClientPromise = (async () => {
  if (global.__mongoClient) return global.__mongoClient;
  const client = new MongoClient(uri);
  await client.connect();
  global.__mongoClient = client;
  return client;
})();

export async function getDb(dbName = process.env.MONGODB_DB || 'notex') {
  const client = await mongoClientPromise;
  return client.db(dbName);
}
