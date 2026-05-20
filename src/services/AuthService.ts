import { 
  auth, 
  signInWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged, 
} from '@/firebase/auth';
import type { User } from '@/firebase/auth';
import { doc, getDoc } from '@/firebase/firestore';
import { db } from '@/firebase/config';

export const AuthService = {
  login: (email: string, password: string) => signInWithEmailAndPassword(auth, email, password),
  logout: () => signOut(auth),
  onAuthChanged: (callback: (user: User | null) => void) => onAuthStateChanged(auth, callback),
  getCurrentUser: () => auth.currentUser,
  fetchUserRole: async (uid: string): Promise<string | null> => {
    const snap = await getDoc(doc(db, 'users', uid));
    return snap.exists() ? snap.data().role : null;
  }
};