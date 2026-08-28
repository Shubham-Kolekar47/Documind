import crypto from "crypto";

import { getDB } from "../database.js";


/*
=========================================
SAVE CHAT
=========================================
*/

export async function saveChat({

  documentId,

  question,

  answer,

  sources

}) {

  const db =
    await getDB();


  const collection =
    db.collection("chats");


  const chat = {

    _id:
      crypto.randomUUID(),

    documentId,

    question,

    answer,

    sources:
      sources || [],

    createdAt:
      new Date()

  };


  await collection.insertOne(
    chat
  );


  console.log(
    "💬 Chat saved to MongoDB"
  );


  return chat;

}


/*
=========================================
GET CHAT HISTORY FOR A DOCUMENT
=========================================
*/

export async function getChatHistory(
  documentId
) {

  const db =
    await getDB();


  const collection =
    db.collection("chats");


  return await collection
    .find({
      documentId
    })
    .sort({
      createdAt: 1
    })
    .toArray();

}