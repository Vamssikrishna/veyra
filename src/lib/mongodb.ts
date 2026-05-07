import { MongoClient, type Db } from "mongodb";

const dbName = process.env.MONGODB_DB ?? "veyra";

declare global {
  // eslint-disable-next-line no-var
  var mongoClientPromise: Promise<MongoClient> | undefined;
}

/** Trim whitespace / accidental zero-width chars from pasted Atlas URIs */
function trimMongoUri(raw: string): string {
  return raw.trim().replace(/\u200b/g, "");
}

/**
 * Atlas works best with retryWrites + majority concern. Append only if missing
 * (avoids breaking URIs that already define options).
 */
function ensureAtlasQueryParams(uri: string): string {
  if (!uri.startsWith("mongodb+srv://")) return uri;
  if (/[?&]retryWrites\s*=/.test(uri)) return uri;
  const joiner = uri.includes("?") ? "&" : "?";
  return `${uri}${joiner}retryWrites=true&w=majority`;
}

function getMongoUri(): string {
  const raw = process.env.MONGODB_URI;
  if (!raw) {
    throw new Error("Missing MONGODB_URI environment variable.");
  }
  const trimmed = trimMongoUri(raw);
  if (!trimmed.startsWith("mongodb://") && !trimmed.startsWith("mongodb+srv://")) {
    throw new Error(
      "MONGODB_URI must start with mongodb:// or mongodb+srv:// (check for typos or quotes).",
    );
  }
  return ensureAtlasQueryParams(trimmed);
}

function getMongoClient(): Promise<MongoClient> {
  const uri = getMongoUri();

  if (process.env.NODE_ENV !== "production" && global.mongoClientPromise) {
    return global.mongoClientPromise;
  }

  const client = new MongoClient(uri, {
    serverSelectionTimeoutMS: 15_000,
    socketTimeoutMS: 45_000,
    maxPoolSize: 10,
  });

  const clientPromise = client.connect();

  if (process.env.NODE_ENV !== "production") {
    global.mongoClientPromise = clientPromise;
  }

  return clientPromise;
}

export async function getMongoDb(): Promise<Db> {
  const mongoClient = await getMongoClient();
  return mongoClient.db(dbName);
}
