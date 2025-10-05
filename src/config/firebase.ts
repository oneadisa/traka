import { initializeApp, getApps } from 'firebase/app';
import { initializeAuth, GoogleAuthProvider } from 'firebase/auth';
import { getMessaging, getToken, onMessage } from 'firebase/messaging';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';

// Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyAW49YkJvKE9yPBNZgKMh55rTWt0nHFgM8",
  authDomain: "expense-tracker-a74dd.firebaseapp.com",
  projectId: "expense-tracker-a74dd",
  storageBucket: "expense-tracker-a74dd.firebasestorage.app",
  messagingSenderId: "837882141909",
  appId: "1:837882141909:android:74acc659e5b3c26ec3965c",
  measurementId: "G-LFGJ8DR11H"
};

// Initialize Firebase
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];

// Initialize Firebase Auth
// Note: The warning about memory persistence is expected in Expo managed workflow
// For production builds, you can add persistence configuration
export const auth = initializeAuth(app);

// Google Auth Provider
export const googleProvider = new GoogleAuthProvider();

// Initialize Firebase Cloud Messaging (may not work in Expo Go)
export const messaging = (() => {
  try {
    return getMessaging(app);
  } catch (error) {
    console.warn('Firebase messaging not available in this environment:', error instanceof Error ? error.message : String(error));
    return null;
  }
})();

// Get FCM token
export const getFCMToken = async () => {
  try {
    // Check if messaging is available (not available in Expo Go)
    if (!messaging) {
      console.warn('Firebase messaging not available in this environment');
      return null;
    }

    const token = await getToken(messaging, {
      vapidKey: 'BMqEKcvO6upmt_EVM9_iCoaEYIfICrDeEztJHoq5LVkbprI_tArypsoC2N6F_Clp0_ScPTLXbiA-kyZ1S5T72BQ'
    });
    console.log('FCM Token:', token);
    return token;
  } catch (error) {
    console.warn('Error getting FCM token (expected in Expo Go):', error instanceof Error ? error.message : String(error));
    return null;
  }
};

// Configure Google Sign-In
export const configureGoogleSignIn = () => {
  const iosClientId = Constants.expoConfig?.extra?.googleSignIn?.iosClientId;
  const androidClientId = Constants.expoConfig?.extra?.googleSignIn?.androidClientId;
  
  return {
    iosClientId,
    androidClientId,
  };
};

export default app;


