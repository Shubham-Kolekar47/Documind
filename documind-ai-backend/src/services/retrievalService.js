import {
  getDocument
} from "./documentStore.js";


/*
=========================================
COMMON WORDS TO IGNORE
=========================================
*/

const STOP_WORDS = new Set([

  "what",
  "where",
  "when",
  "which",
  "who",
  "whom",
  "whose",
  "why",
  "how",

  "the",
  "this",
  "that",
  "these",
  "those",

  "is",
  "are",
  "was",
  "were",
  "be",
  "been",
  "being",

  "a",
  "an",

  "of",
  "to",
  "in",
  "on",
  "for",
  "from",
  "with",
  "by",
  "about",

  "and",
  "or",
  "but",

  "do",
  "does",
  "did",

  "can",
  "could",
  "would",
  "should",

  "it",
  "its"
]);


/*
=========================================
CLEAN QUESTION
=========================================
*/

function getKeywords(question) {

  return question

    .toLowerCase()

    .replace(
      /[^a-zA-Z0-9\s]/g,
      ""
    )

    .split(/\s+/)

    .filter(
      word =>
        word.length >= 3 &&
        !STOP_WORDS.has(word)
    );

}


/*
=========================================
CALCULATE SCORE
=========================================
*/

function calculateScore(
  text,
  keywords
) {

  const lowerText =
    text.toLowerCase();


  let score = 0;


  for (
    const keyword of keywords
  ) {

    if (
      lowerText.includes(keyword)
    ) {

      score++;

    }

  }


  return score;

}


/*
=========================================
RETRIEVE RELEVANT CHUNKS
=========================================
*/

export async function retrieveRelevantChunks(
  documentId,
  question,
  limit = 5
) {

  const document =
  await getDocument(
    documentId
  );


  if (!document) {

    throw new Error(
      "Document not found"
    );

  }


  /*
  ---------------------------------------
  GET QUESTION KEYWORDS
  ---------------------------------------
  */

  const keywords =
    getKeywords(
      question
    );


  console.log(
    "🔎 Question:",
    question
  );


  console.log(
    "🔑 Keywords:",
    keywords
  );


  /*
  ---------------------------------------
  SCORE EVERY CHUNK
  ---------------------------------------
  */

  const results =

    document.chunks

      .map(
        chunk => ({

          text:
            chunk.text,

          page:
            chunk.page,

          chunkIndex:
            chunk.chunkIndex,

          score:
            calculateScore(
              chunk.text,
              keywords
            )

        })
      )


      .sort(
        (a, b) =>
          b.score - a.score
      );


  /*
  ---------------------------------------
  IMPORTANT:
  ALWAYS RETURN TOP CHUNKS
  ---------------------------------------
  */

  const selected =
    results.slice(
      0,
      limit
    );


  console.log(
    "📚 Retrieved chunks:",
    selected.length
  );


  console.log(
    "📍 Pages:",
    selected.map(
      item => item.page
    )
  );


  return selected;

}