import {
  retrieveRelevantChunks
} from "../services/retrievalService.js";

import {
  generateAnswer
} from "../services/aiService.js";

import {
  getDocument
} from "../services/documentStore.js";

import {
  saveChat
} from "../services/chatStore.js";


export async function askQuestion(
  req,
  res
) {

  try {

    const {
      documentId,
      question
    } = req.body;


    /*
    =====================================
    VALIDATION
    =====================================
    */

    if (!documentId) {

      return res.status(400).json({

        success: false,

        message:
          "Document ID is required"

      });

    }


    if (!question) {

      return res.status(400).json({

        success: false,

        message:
          "Question is required"

      });

    }


    /*
    =====================================
    GET DOCUMENT
    =====================================
    */

    const document =
      getDocument(
        documentId
      );


    if (!document) {

      return res.status(404).json({

        success: false,

        message:
          "Document not found"

      });

    }


    /*
    =====================================
    RETRIEVE
    =====================================
    */

    const relevantChunks =
  await retrieveRelevantChunks(

    documentId,

    question,

    5

  );


    if (
      relevantChunks.length === 0
    ) {

      return res.json({

        success: true,

        answer:
          "I couldn't find this information in the uploaded document.",

        sources: []

      });

    }


    /*
    =====================================
    BUILD AI CONTEXT
    =====================================
    */

    const context =
      relevantChunks

        .map(
          (item, index) => {

            const pageText =
              item.page
                ? `Page ${item.page}`
                : "Page unavailable";


            return `SOURCE ${index + 1}
${pageText}

${item.text}`;

          }
        )

        .join("\n\n");


    /*
    =====================================
    ASK AI
    =====================================
    */
console.log("\n==============================");
console.log("📄 CONTEXT SENT TO AI");
console.log("==============================");
console.log(context);
console.log("==============================\n");

    const answer =
      await generateAnswer(

        question,

        context

      );


    /*
    =====================================
    CREATE CITATIONS
    =====================================
    */

    const citationMap =
      new Map();


    for (
      const item of relevantChunks
    ) {

      const key =
        `${document.filename}-${item.page}`;


      if (
        !citationMap.has(key)
      ) {

        citationMap.set(
          key,
          {

            filename:
              document.filename,

            page:
              item.page,

            chunk:
              item.chunkIndex

          }
        );

      }

    }


    const sources =
      Array.from(
        citationMap.values()
      );

      await saveChat({

  documentId,

  question,

  answer,

  sources

});


    /*
    =====================================
    RESPONSE
    =====================================
    */

    return res.json({

      success: true,

      question,

      answer,

      sources

    });

  }

  catch (error) {

    console.error(
      "❌ Chat error:",
      error
    );


    return res.status(500).json({

      success: false,

      message:
        "Failed to generate answer",

      error:
        error.message

    });

  }

}