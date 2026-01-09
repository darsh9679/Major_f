"use server";

import { auth, db } from "@/firebase/admin";
import { cookies } from "next/headers";

// Session duration (1 week)
const SESSION_DURATION = 60 * 60 * 24 * 7;

// Set session cookie
export async function setSessionCookie(idToken: string) {
  const cookieStore = await cookies();

  // Create session cookie
  const sessionCookie = await auth.createSessionCookie(idToken, {
    expiresIn: SESSION_DURATION * 1000, // milliseconds
  });

  // Set cookie in the browser
  cookieStore.set("session", sessionCookie, {
    maxAge: SESSION_DURATION,
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    sameSite: "lax",
  });
}

export async function signUp(params: SignUpParams) {
  const { uid, name, email } = params;

  try {
    // check if user exists in db
    const userRecord = await db.collection("users").doc(uid).get();
    if (userRecord.exists)
      return {
        success: false,
        message: "User already exists. Please sign in.",
      };

    // save user to db
    await db.collection("users").doc(uid).set({
      name,
      email,
      // profileURL,
      // resumeURL,
    });

    return {
      success: true,
      message: "Account created successfully. Please sign in.",
    };
  } catch (error: any) {
    console.error("Error creating user:", error);

    // Handle Firebase specific errors
    if (error.code === "auth/email-already-exists") {
      return {
        success: false,
        message: "This email is already in use",
      };
    }

    return {
      success: false,
      message: "Failed to create account. Please try again.",
    };
  }
}

export async function signIn(params: SignInParams) {
  const { email, idToken } = params;

  try {
    // Verify user exists in Firebase Auth
    const userRecord = await auth.getUserByEmail(email);
    
    // Check if user exists in our database
    const dbUser = await db.collection("users").doc(userRecord.uid).get();
    if (!dbUser.exists) {
      return {
        success: false,
        message: "User account not found in database. Please sign up.",
      };
    }

    await setSessionCookie(idToken);
    
    return {
      success: true,
      message: "Signed in successfully.",
    };
  } catch (error: any) {
    console.log("Error signing in:", error);

    // Handle specific Firebase Auth errors
    if (error?.code === "auth/user-not-found") {
      return {
        success: false,
        message: "User does not exist. Please create an account.",
      };
    }

    return {
      success: false,
      message: "Failed to log into account. Please try again.",
    };
  }
}

// Sign out user by clearing the session cookie
export async function signOut() {
  const cookieStore = await cookies();

  cookieStore.delete("session");
}

// Get current user from session cookie
export async function getCurrentUser(): Promise<User | null> {
  try {
    const cookieStore = await cookies();
    const sessionCookie = cookieStore.get("session")?.value;
    
    if (!sessionCookie) {
      console.log("getCurrentUser: No session cookie found");
      return null;
    }

    console.log("getCurrentUser: Session cookie found, verifying...");
    const decodedClaims = await auth.verifySessionCookie(sessionCookie, true);
    console.log("getCurrentUser: Session verified, UID:", decodedClaims.uid);

    // get user info from db
    const userRecord = await db
      .collection("users")
      .doc(decodedClaims.uid)
      .get();
      
    if (!userRecord.exists) {
      console.log("getCurrentUser: User not found in database");
      return null;
    }

    console.log("getCurrentUser: User found in database");
    return {
      ...userRecord.data(),
      id: userRecord.id,
    } as User;
  } catch (error: any) {
    // Log error for debugging but don't expose to client
    console.error("Error getting current user:", error?.code || error?.message || error);
    
    // Invalid, expired, or missing session - return null
    return null;
  }
}

// Check if user is authenticated
export async function isAuthenticated() {
  try {
    const user = await getCurrentUser();
    const isAuth = !!user;
    console.log("isAuthenticated check:", isAuth, user ? `User: ${user.email}` : "No user");
    return isAuth;
  } catch (error) {
    console.error("Error in isAuthenticated:", error);
    return false;
  }
}
