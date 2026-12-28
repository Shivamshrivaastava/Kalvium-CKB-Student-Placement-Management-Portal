
import admin from "../config/firebaseAdmin.js";

export const authenticate = async (req, res, next) => {
  try {
    const authorization = req.headers.authorization;

    if (!authorization?.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Authentication token is missing.",
        data: null,
      });
    }

    const idToken = authorization.slice(7).trim();

    if (!idToken) {
      return res.status(401).json({
        success: false,
        message: "Authentication token is missing.",
        data: null,
      });
    }

    const decodedToken = await admin.auth().verifyIdToken(idToken);

    if (decodedToken.aud !== process.env.FIREBASE_PROJECT_ID) {
      return res.status(401).json({
        success: false,
        message: "Authentication token belongs to another project.",
        data: null,
      });
    }

    if (decodedToken.iss !==
      `https://securetoken.google.com/${process.env.FIREBASE_PROJECT_ID}`) {
      return res.status(401).json({
        success: false,
        message: "Invalid authentication token issuer.",
        data: null,
      });
    }

    req.user = decodedToken;

    next();
  } catch (error) {
    console.error("Firebase authentication error:", {
      code: error.code,
      message: error.message,
    });

    return res.status(401).json({
      success: false,
      message: "Invalid or expired authentication token.",
      data: null,
    });
  }
};
