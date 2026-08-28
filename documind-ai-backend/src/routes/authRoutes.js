import express from "express";

import {
  register,
  login
} from "../controllers/authController.js";

import {
  authenticateToken
} from "../middleware/authMiddleware.js";


const router =
  express.Router();


/*
REGISTER
*/

router.post(
  "/register",
  register
);


/*
LOGIN
*/

router.post(
  "/login",
  login
);

/*
=========================================
CHECK LOGGED-IN USER
=========================================
*/

router.get(
  "/me",
  authenticateToken,
  (req, res) => {

    res.json({

      success: true,

      message:
        "Authentication successful",

      user:
        req.user

    });

  }
);


export default router;