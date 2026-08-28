import fs from "fs";

import {
  extractText,
  createChunks
} from "../services/documentParser.js";

import {
  saveDocument
} from "../services/documentStore.js";


export async function uploadDocument(
  req,
  res
) {

  try {

    /*
    =====================================
    CHECK FILE
    =====================================
    */

    if (!req.file) {

      return res.status(400).json({

        success: false,

        message:
          "No document uploaded"

      });

    }


    const file =
      req.file;


    console.log(
      "📄 File received:",
      file.originalname
    );


    /*
    =====================================
    EXTRACT PAGE-AWARE TEXT
    =====================================
    */

    const extracted =
      await extractText(
        file.path,
        file.mimetype
      );


    console.log(
      `📖 Extracted ${extracted.pages.length} pages`
    );


    /*
    =====================================
    CREATE PAGE-AWARE CHUNKS
    =====================================
    */

    const chunks =
      createChunks(
        extracted.pages
      );


    console.log(
      `🧩 Created ${chunks.length} chunks`
    );


    /*
    =====================================
    STORE DOCUMENT
    =====================================
    */

    const document =
      await saveDocument({

        userId:
      req.user.userId,

        filename:
          file.originalname,

        mimetype:
          file.mimetype,

        size:
          file.size,

        text:
          extracted.pages
            .map(page => page.text)
            .join("\n"),

        pages:
          extracted.pages,

        chunks

      });


    /*
    =====================================
    DELETE TEMP FILE
    =====================================
    */

    fs.unlinkSync(
      file.path
    );


    /*
    =====================================
    RESPONSE
    =====================================
    */

    return res.json({

      success: true,

      message:
        "Document processed successfully",

      document: {

        id:
          document.id,

        filename:
          document.filename,

        mimetype:
          document.mimetype,

        size:
          document.size,

        pages:
          extracted.pages.length,

        characters:
          document.text.length,

        chunks:
          document.chunks.length

      }

    });

  }

  catch (error) {

    console.error(
      "❌ Document processing error:",
      error
    );


    return res.status(500).json({

      success: false,

      message:
        "Failed to process document",

      error:
        error.message

    });

  }

}