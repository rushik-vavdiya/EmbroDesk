import mongoose from "mongoose";
import { env } from "./env.js";

// Queries inside connection.transaction() pick up the session on their own.
mongoose.set("transactionAsyncLocalStorage", true);
mongoose.set("strictQuery", true);

// dbName keeps this project in its own database, even on a shared cluster.
export const connectDatabase = async (uri = env.MONGODB_URI, dbName = env.DB_NAME) => {
  await mongoose.connect(uri, { dbName });
  // Collections and indexes must exist before the first transaction uses them.
  // Existing collections skip createCollection, so a restart does not wait on empty work.
  const existing = new Set((await mongoose.connection.db.listCollections({}, { nameOnly: true }).toArray()).map((c) => c.name));
  await Promise.all(Object.values(mongoose.models).map(async (m) => {
    if (!existing.has(m.collection.collectionName)) await m.createCollection();
    await m.init();
  }));
  if (env.NODE_ENV !== "test") console.log(`MongoDB connected (database: ${dbName})`);
};
