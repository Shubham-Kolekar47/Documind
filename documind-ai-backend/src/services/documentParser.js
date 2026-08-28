import fs from "fs";
import path from "path";
import pdfParse from "pdf-parse";
import mammoth from "mammoth";


/*
=========================================
EXTRACT PDF PAGES
=========================================
*/

async function extractPDFPages(filePath) {

  const buffer =
    fs.readFileSync(filePath);


  /*
  Extract PDF using pdf-parse v1
  */

  const result =
    await pdfParse(buffer);


  const fullText =
    result.text || "";


  console.log(
    "📄 PDF pages:",
    result.numpages
  );


  console.log(
    "📝 Extracted text length:",
    fullText.length
  );


  console.log(
    "🔍 Text preview:"
  );

  console.log(
    fullText.substring(0, 500)
  );


  /*
  =======================================
  IMPORTANT
  =======================================

  pdf-parse v1 gives us the complete text,
  but not reliable page-separated text.

  For now we divide the document into
  approximately equal page sections.

  This keeps our citation system working.
  */


  const totalPages =
    result.numpages || 1;


  const pages = [];


  /*
  Try to detect page separators.

  Some PDFs contain form-feed characters
  between pages.
  */

  const pageTexts =
    fullText.split("\f");


  /*
  If page separators were found
  */

  if (
    pageTexts.length > 1
  ) {

    pageTexts.forEach(
      (text, index) => {

        const cleanedText =
          text
            .replace(/\s+/g, " ")
            .trim();


        if (
          cleanedText.length > 0
        ) {

          pages.push({

            page:
              index + 1,

            text:
              cleanedText

          });

        }

      }
    );

  }


  /*
  =======================================
  FALLBACK
  =======================================

  If the PDF does not contain page
  separators, divide the text into
  approximately equal sections.
  */

  else {

    const charactersPerPage =
      Math.ceil(
        fullText.length /
        totalPages
      );


    for (
      let pageNumber = 1;
      pageNumber <= totalPages;
      pageNumber++
    ) {

      const start =
        (
          pageNumber - 1
        ) *
        charactersPerPage;


      const end =
        pageNumber *
        charactersPerPage;


      const pageText =
        fullText
          .substring(
            start,
            end
          )
          .replace(/\s+/g, " ")
          .trim();


      if (
        pageText.length > 0
      ) {

        pages.push({

          page:
            pageNumber,

          text:
            pageText

        });

      }

    }

  }


  console.log(
    `✅ Extracted ${pages.length} pages with text`
  );


  /*
  Show previews
  */

  pages.forEach(
    page => {

      console.log(
        `📖 Page ${page.page}:`,
        page.text.substring(
          0,
          150
        )
      );

    }
  );


  return pages;

}


/*
=========================================
EXTRACT DOCUMENT TEXT
=========================================
*/

export async function extractText(
  filePath,
  mimetype
) {

  const extension =
    path
      .extname(filePath)
      .toLowerCase();


  /*
  ---------------------------------------
  PDF
  ---------------------------------------
  */

  if (
    mimetype ===
      "application/pdf"
    ||
    extension === ".pdf"
  ) {

    const pages =
      await extractPDFPages(
        filePath
      );


    return {

      type: "pdf",

      pages

    };

  }


  /*
  ---------------------------------------
  DOCX
  ---------------------------------------
  */

  if (
    mimetype ===
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    ||
    extension === ".docx"
  ) {

    const result =
      await mammoth.extractRawText({
        path: filePath
      });


    return {

      type: "docx",

      pages: [

        {

          page: 1,

          text:
            result.value

        }

      ]

    };

  }


  /*
  ---------------------------------------
  TXT
  ---------------------------------------
  */

  if (
    mimetype === "text/plain"
    ||
    extension === ".txt"
  ) {

    const text =
      fs.readFileSync(
        filePath,
        "utf-8"
      );


    return {

      type: "txt",

      pages: [

        {

          page: 1,

          text

        }

      ]

    };

  }


  throw new Error(
    "Unsupported document format"
  );

}


/*
=========================================
CREATE PAGE-AWARE CHUNKS
=========================================
*/

export function createChunks(
  pages,
  chunkSize = 1200
) {

  const chunks = [];


  for (
    const page of pages
  ) {

    const cleanedText =
      page.text
        .replace(/\s+/g, " ")
        .trim();


    if (
      !cleanedText
    ) {

      continue;

    }


    for (
      let i = 0;
      i < cleanedText.length;
      i += chunkSize
    ) {

      const chunk =
        cleanedText.substring(
          i,
          i + chunkSize
        );


      chunks.push({

        text:
          chunk,

        page:
          page.page,

        chunkIndex:
          chunks.length

      });

    }

  }


  console.log(
    `✂️ Created ${chunks.length} chunks`
  );


  return chunks;

}