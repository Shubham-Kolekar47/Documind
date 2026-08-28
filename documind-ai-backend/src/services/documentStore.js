import crypto from "crypto";
import { getDB } from "../database.js";


// =========================================
// SAVE DOCUMENT
// =========================================

export async function saveDocument({
  userId,
  filename,
  mimetype,
  size,
  text,
  pages,
  chunks
}) {

  const documentId =
    crypto.randomUUID();


  const document = {

    _id: documentId,

    id: documentId,

    userId,

    filename,

    mimetype,

    size,

    text,

    pages,

    chunks,

    createdAt:
      new Date()

  };


  const db =
    await getDB();


  const collection =
    db.collection("documents");


  await collection.insertOne(
    document
  );


  console.log(
    "Document saved to MongoDB:",
    filename
  );


  return document;
}


// =========================================
// GET DOCUMENT
// =========================================

export async function getDocument(
  documentId
) {

  const db =
    await getDB();


  const collection =
    db.collection("documents");


  return await collection.findOne({

    _id:
      documentId

  });

}


// =========================================
// GET ALL DOCUMENTS
// =========================================

export async function getAllDocuments() {

  const db =
    await getDB();


  const collection =
    db.collection("documents");


  return await collection

    .find({})

    .sort({
      createdAt: -1
    })

    .toArray();

}