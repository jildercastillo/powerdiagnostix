import { initializeApp, getApps } from 'firebase/app';
import { getAuth, signInWithPopup, GoogleAuthProvider, onAuthStateChanged, User } from 'firebase/auth';
import firebaseConfig from '../../firebase-applet-config.json';

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];
export const auth = getAuth(app);

const provider = new GoogleAuthProvider();
provider.addScope('https://www.googleapis.com/auth/spreadsheets');
provider.addScope('https://www.googleapis.com/auth/drive.file');

let cachedAccessToken: string | null = localStorage.getItem('powerdiagnostix_google_access_token');

export const getAccessToken = (): string | null => {
  return cachedAccessToken;
};

export const setAccessToken = (token: string | null) => {
  cachedAccessToken = token;
  if (token) {
    localStorage.setItem('powerdiagnostix_google_access_token', token);
  } else {
    localStorage.removeItem('powerdiagnostix_google_access_token');
  }
};

export const signInWithGoogle = async (): Promise<{ user: User; accessToken: string }> => {
  const result = await signInWithPopup(auth, provider);
  const credential = GoogleAuthProvider.credentialFromResult(result);
  if (!credential?.accessToken) {
    throw new Error('No se pudo obtener el token de acceso de Google.');
  }
  setAccessToken(credential.accessToken);
  return { user: result.user, accessToken: credential.accessToken };
};

export const initAuthListener = (onUserChanged: (user: User | null) => void) => {
  return onAuthStateChanged(auth, (user) => {
    if (!user) {
      setAccessToken(null);
    }
    onUserChanged(user);
  });
};
