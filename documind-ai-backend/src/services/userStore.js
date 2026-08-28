import crypto from "crypto";
import { getDB } from "../database.js";


/*
=========================================
GET USERS COLLECTION
=========================================
*/

async function getUsersCollection() {

  const db =
    await getDB();

  return db.collection("users");

}


/*
=========================================
CREATE USER
=========================================
*/

export async function createUser({

  name,

  email,

  passwordHash

}) {

  const collection =
    await getUsersCollection();


  const existingUser =
    await collection.findOne({
      email
    });


  if (existingUser) {

    throw new Error(
      "User already exists"
    );

  }


  const user = {

    _id:
      crypto.randomUUID(),

    name,

    email,

    passwordHash,

    createdAt:
      new Date()

  };


  await collection.insertOne(
    user
  );


  return user;

}


/*
=========================================
FIND USER BY EMAIL
=========================================
*/

export async function findUserByEmail(
  email
) {

  const collection =
    await getUsersCollection();


  return await collection.findOne({
    email
  });

}


/*
=========================================
FIND USER BY ID
=========================================
*/

export async function findUserById(
  userId
) {

  const collection =
    await getUsersCollection();


  return await collection.findOne({
    _id: userId
  });

}