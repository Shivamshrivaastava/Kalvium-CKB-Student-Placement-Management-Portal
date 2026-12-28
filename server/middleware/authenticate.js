
import admin from "../config/firebaseAdmin.js";
import { getAdmin } from "../config/firebaseAdmin.js";

/**
 * Verify Firebase ID token and load staff permissions.
 */
export const authenticate = async (req, res, next) => {
  try {
    const authorization = req.headers.authorization || "";

    if (!authorization.startsWith("Bearer ")) {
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

    // Verify Firebase ID token
    const decodedToken = await admin.auth().verifyIdToken(idToken);

    const projectId = process.env.FIREBASE_PROJECT_ID;

    if (
      decodedToken.aud !== projectId ||
      decodedToken.iss !==
        `https://securetoken.google.com/${projectId}`
    ) {
      return res.status(401).json({
        success: false,
        message: "Authentication token belongs to another Firebase project.",
        data: null,
      });
    }

    const email = String(decodedToken.email || "")
      .trim()
      .toLowerCase();

    if (!email || decodedToken.email_verified !== true) {
      return res.status(403).json({
        success: false,
        message: "A verified Google account is required.",
        data: null,
      });
    }

    // Fetch approved staff profile from Firestore
    const { db } = getAdmin();

    const staffSnapshot = await db
      .collection("staff")
      .doc(email)
      .get();

    if (!staffSnapshot.exists) {
      return res.status(403).json({
        success: false,
        message: "Your account is not approved for the staff portal.",
        data: null,
      });
    }

    const staff = staffSnapshot.data();

    if (staff.isActive !== true) {
      return res.status(403).json({
        success: false,
        message: "Your staff portal access is inactive.",
        data: null,
      });
    }

    // Always use server-side staff permissions.
    // Never trust permissions supplied by the frontend.
    req.user = {
      ...decodedToken,
      uid: decodedToken.uid,
      email,
      name: staff.name || decodedToken.name || email,
      role: staff.role || "Academic Mentor",
      permittedSquads: Array.isArray(staff.permittedSquads)
        ? staff.permittedSquads.map(String)
        : [],
      fullAccess: staff.fullAccess === true,
      canEditPlacement: staff.canEditPlacement === true,
      canEditMentor: staff.canEditMentor === true,
      canImportBeltTests: staff.canImportBeltTests === true,
      isActive: true,
    };

    return next();

  } catch (error) {
    console.error("Firebase authentication failed:", {
      code: error.code || "UNKNOWN",
      message: error.message,
    });

    const invalidTokenCodes = [
      "auth/argument-error",
      "auth/id-token-expired",
      "auth/id-token-revoked",
      "auth/invalid-id-token",
      "auth/invalid-argument",
    ];

    if (invalidTokenCodes.includes(error.code)) {
      return res.status(401).json({
        success: false,
        message: "Invalid or expired authentication token. Please sign in again.",
        data: null,
      });
    }

    return next(error);
  }
};

/**
 * Administrator authorization
 */
export const requireAdmin = (req, res, next) => {
  if (req.user?.fullAccess === true) {
    return next();
  }

  return res.status(403).json({
    success: false,
    message: "Administrator access is required.",
    data: null,
  });
};

/**
 * Placement edit authorization
 */
export const requirePlacement = (req, res, next) => {
  if (
    req.user?.fullAccess === true ||
    req.user?.canEditPlacement === true
  ) {
    return next();
  }

  return res.status(403).json({
    success: false,
    message: "Placement edit permission is required.",
    data: null,
  });
};
