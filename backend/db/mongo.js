import { MongoClient } from "mongodb";
import { config } from "../config/index.js";

const client = new MongoClient(config.mongodbUri);

let usersCollection;

export async function connectToDatabase() {
  await client.connect();
  usersCollection = client.db(config.dbName).collection(config.usersCollectionName);
  await usersCollection.createIndex({ email: 1 }, { unique: true });
}

export function getUsersCollection() {
  if (!usersCollection) {
    throw new Error("Database connection has not been initialized.");
  }

  return usersCollection;
}
