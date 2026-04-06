import { getUsersCollection } from "../db/mongo.js";

export async function findUserByEmail(email) {
  return getUsersCollection().findOne({ email });
}

export async function createUser(user) {
  const result = await getUsersCollection().insertOne(user);
  return { ...user, _id: result.insertedId };
}

export function toSafeUser(user) {
  return {
    id: String(user._id),
    email: user.email,
    createdAt: user.createdAt,
  };
}
