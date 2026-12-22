import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { doc, getDocFromServer, getFirestore } from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);

// CRITICAL: Explicit firestoreDatabaseId required for Enterprise/named database
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);

export const FIREBASE_META = {
  projectId: firebaseConfig.projectId,
  databaseId: firebaseConfig.firestoreDatabaseId,
};

export const STANDALONE_MODE =
  typeof import.meta !== 'undefined' &&
  import.meta.env?.VITE_STANDALONE_MODE === 'true';

let connectionTested = false;
export async function testFirestoreConnection(): Promise<boolean> {
  if (STANDALONE_MODE) return false;
  if (connectionTested) return true;
  connectionTested = true;
  try {
    await getDocFromServer(doc(db, 'site_settings', 'primary'));
    return true;
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Firestore connection issue: please check Firebase configuration.');
      return false;
    }
    // Missing document or permission error still confirms network reachability
    return true;
  }
}
