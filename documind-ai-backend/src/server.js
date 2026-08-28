import express from "express";
import cors from "cors";

import { connectDatabase } from "./config/database.js";

import dotenv from "dotenv";

import documentRoutes from "./routes/documentRoutes.js";
import chatRoutes from "./routes/chatRoutes.js";
import authRoutes from "./routes/authRoutes.js";

dotenv.config();

console.log(
  "OpenAI key loaded:",
  Boolean(process.env.OPENAI_API_KEY)
);

const app = express();

const PORT = process.env.PORT || 5000;


/* -----------------------------
   Middleware
----------------------------- */

app.use(
  cors({
    origin: "http://localhost:5173"
  })
);

app.use(express.json());

app.use(
  "/api/auth",
  authRoutes
);

app.use(express.urlencoded({
  extended: true
}));

app.use(
  "/api/documents",
  documentRoutes
);

app.use(
  "/api/chat",
  chatRoutes
);


/* -----------------------------
   Test Route
----------------------------- */

app.get("/", (req, res) => {

  res.json({
    success: true,
    message: "DocuMind AI backend is running 🚀"
  });

});


/* -----------------------------
   Start Server
----------------------------- */

connectDatabase()
  .then(() => {

    app.listen(PORT, () => {

      console.log(
        `🚀 DocuMind backend running on http://localhost:${PORT}`
      );

    });

  })
  .catch((error) => {

    console.error(
      "❌ Server could not start:",
      error.message
    );

  });