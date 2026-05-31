import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  User,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithCredential,
} from "firebase/auth";
import { auth } from "./config";
import { Platform } from "react-native";
import { GoogleSignin } from "@react-native-google-signin/google-signin";

// Initialize Google Sign-in configuration
// In React Native, the webClientId must be specified to enable retrieving an ID Token
const webClientId = process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID;

if (Platform.OS !== "web") {
  GoogleSignin.configure({
    webClientId: webClientId || "", // Must be the OAuth Client ID of type Web from Google Cloud / Firebase console
    offlineAccess: true,
  });
}

export { auth };

export const registerUser = async (
  email: string,
  password: string
): Promise<User> => {
  const userCredential = await createUserWithEmailAndPassword(
    auth,
    email.trim().toLowerCase(),
    password
  );
  return userCredential.user;
};

export const loginUser = async (
  email: string,
  password: string
): Promise<User> => {
  const userCredential = await signInWithEmailAndPassword(
    auth,
    email.trim().toLowerCase(),
    password
  );
  return userCredential.user;
};

export const logoutUser = async (): Promise<void> => {
  await signOut(auth);
  if (Platform.OS !== "web") {
    try {
      await GoogleSignin.signOut();
    } catch (e) {
      console.log("Error signing out from Google Sign-in SDK", e);
    }
  }
};

export const loginWithGoogle = async (): Promise<User> => {
  if (Platform.OS !== "web") {
    try {
      console.log("[Google Auth] Starting Real Google Sign-in native flow...");
      
      // Ensure Google Play Services are available
      await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
      
      // Trigger native Google accounts sheet
      const signInResult = await GoogleSignin.signIn();
      
      // Extract the ID Token
      const idToken = signInResult.data?.idToken;
      if (!idToken) {
        throw new Error(
          "No ID Token returned from Google Sign-In SDK. Make sure you have set a valid EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID in your .env file."
        );
      }
      
      // Exchange Google ID Token for Firebase Credential
      const credential = GoogleAuthProvider.credential(idToken);
      
      // Sign in to Firebase with the credential
      const userCredential = await signInWithCredential(auth, credential);
      console.log("[Google Auth] Signed in successfully with Firebase via Google Sign-In!");
      
      return userCredential.user;
    } catch (error: any) {
      console.error("[Google Auth] Real Native Sign-In failed:", error);
      throw error;
    }
  } else {
    // Real Web Google Sign-In (Firebase Popup)
    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      return result.user;
    } catch (error) {
      throw error;
    }
  }
};
