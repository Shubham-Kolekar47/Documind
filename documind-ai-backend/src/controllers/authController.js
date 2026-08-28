import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

import {
  createUser,
  findUserByEmail
} from "../services/userStore.js";


/*
=========================================
REGISTER
=========================================
*/

export async function register(
  req,
  res
) {

  try {

    const {
      name,
      email,
      password
    } = req.body;


    /*
    VALIDATION
    */

    if (
      !name ||
      !email ||
      !password
    ) {

      return res.status(400).json({

        success: false,

        message:
          "Name, email and password are required"

      });

    }


    if (password.length < 6) {

      return res.status(400).json({

        success: false,

        message:
          "Password must be at least 6 characters"

      });

    }


    const normalizedEmail =
      email
        .trim()
        .toLowerCase();


    /*
    CHECK EXISTING USER
    */

    const existingUser =
      await findUserByEmail(
        normalizedEmail
      );


    if (existingUser) {

      return res.status(409).json({

        success: false,

        message:
          "User already exists"

      });

    }


    /*
    HASH PASSWORD
    */

    const passwordHash =
      await bcrypt.hash(
        password,
        10
      );


    /*
    CREATE USER
    */

    const user =
      await createUser({

        name:
          name.trim(),

        email:
          normalizedEmail,

        passwordHash

      });


    /*
    CREATE JWT
    */

    const token =
      jwt.sign(

        {
          userId:
            user._id,

          email:
            user.email

        },

        process.env.JWT_SECRET,

        {
          expiresIn:
            "7d"
        }

      );


    return res.status(201).json({

      success: true,

      message:
        "Registration successful",

      token,

      user: {

        id:
          user._id,

        name:
          user.name,

        email:
          user.email

      }

    });

  }

  catch (error) {

    console.error(
      "❌ Registration error:",
      error
    );


    return res.status(500).json({

      success: false,

      message:
        "Registration failed",

      error:
        error.message

    });

  }

}


/*
=========================================
LOGIN
=========================================
*/

export async function login(
  req,
  res
) {

  try {

    const {
      email,
      password
    } = req.body;


    if (
      !email ||
      !password
    ) {

      return res.status(400).json({

        success: false,

        message:
          "Email and password are required"

      });

    }


    const normalizedEmail =
      email
        .trim()
        .toLowerCase();


    /*
    FIND USER
    */

    const user =
      await findUserByEmail(
        normalizedEmail
      );


    if (!user) {

      return res.status(401).json({

        success: false,

        message:
          "Invalid email or password"

      });

    }


    /*
    CHECK PASSWORD
    */

    const passwordValid =
      await bcrypt.compare(

        password,

        user.passwordHash

      );


    if (!passwordValid) {

      return res.status(401).json({

        success: false,

        message:
          "Invalid email or password"

      });

    }


    /*
    CREATE JWT
    */

    const token =
      jwt.sign(

        {
          userId:
            user._id,

          email:
            user.email

        },

        process.env.JWT_SECRET,

        {
          expiresIn:
            "7d"
        }

      );


    return res.json({

      success: true,

      message:
        "Login successful",

      token,

      user: {

        id:
          user._id,

        name:
          user.name,

        email:
          user.email

      }

    });

  }

  catch (error) {

    console.error(
      "❌ Login error:",
      error
    );


    return res.status(500).json({

      success: false,

      message:
        "Login failed",

      error:
        error.message

    });

  }

}