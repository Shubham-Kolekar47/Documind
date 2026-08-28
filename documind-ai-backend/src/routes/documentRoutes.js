import express from "express";
import multer from "multer";

import {
  uploadDocument
} from "../controllers/documentController.js";

import {
  authenticateToken
} from "../middleware/authMiddleware.js";


const router =
  express.Router();


/*
=========================================
MULTER CONFIGURATION
=========================================
*/

const upload =
  multer({

    dest: "uploads/",

    limits: {

      fileSize:
        25 * 1024 * 1024

    },

    fileFilter:
      (req, file, callback) => {

        const allowedTypes = [

          "application/pdf",

          "application/vnd.openxmlformats-officedocument.wordprocessingml.document",

          "text/plain"

        ];


        if (
          allowedTypes.includes(
            file.mimetype
          )
        ) {

          callback(null, true);

        }

        else {

          callback(
            new Error(
              "Only PDF, DOCX and TXT files are allowed"
            )
          );

        }

      }

  });


/*
=========================================
UPLOAD DOCUMENT
=========================================
*/

router.post(
  "/upload",
  authenticateToken,
  upload.single("document"),
  uploadDocument
);


export default router;