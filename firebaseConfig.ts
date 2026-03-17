// Import the functions you need from the SDKs you need
import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyDS6M-u1DhEG_42YPXnQmAidFZqdDmMTDU",
  authDomain: "laundry-ed5e2.firebaseapp.com",
  databaseURL: "https://laundry-ed5e2-default-rtdb.firebaseio.com",
  projectId: "laundry-ed5e2",
  storageBucket: "laundry-ed5e2.firebasestorage.app",
  messagingSenderId: "408340453582",
  appId: "1:408340453582:web:2f987a1ba6da1afb44989f",
  measurementId: "G-14D442G51R"
};

// Initialize Firebase app, auth and firestore
const app = initializeApp(firebaseConfig);

// Try to initialize Auth with React Native AsyncStorage persistence when available.
// This uses a runtime require so the code works across different firebase SDK versions.
let auth: any;
try {
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  let authModule: any = null;
  try {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    authModule = require('firebase/auth');
  } catch (e) {
    try {
      // eslint-disable-next-line @typescript-eslint/no-var-requires
      authModule = require('firebase/auth/react-native');
    } catch (e2) {
      authModule = null;
    }
  }

  if (authModule) {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    let AsyncStorage: any = null;
    try {
      // Some builds export default
      // eslint-disable-next-line @typescript-eslint/no-var-requires
      const as = require('@react-native-async-storage/async-storage');
      AsyncStorage = as.default || as;
    } catch (e) {
      AsyncStorage = null;
    }

    if (authModule.initializeAuth && authModule.getReactNativePersistence && AsyncStorage) {
      auth = authModule.initializeAuth(app, { persistence: authModule.getReactNativePersistence(AsyncStorage) });
    } else if (authModule.initializeAuth) {
      auth = authModule.initializeAuth(app);
    } else if (authModule.getAuth) {
      auth = authModule.getAuth(app);
    }
  }
} catch (e) {
  // fallback to getAuth import used for web
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const { getAuth } = require('firebase/auth');
  auth = getAuth(app);
}

const db = getFirestore(app);

export { app, auth, db };
