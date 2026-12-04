import { signOut } from 'firebase/auth';
import { auth } from '../firebase';
import { getLocalUser, fetchUserProfile, clearAuthSession } from '../services/serverApi';

export interface ActiveUser {
  uid: string;
  username: string;
  email: string;
  phone?: string;
  photoURL?: string | null;
  coins?: number;
  stats?: {
    wins?: number;
    losses?: number;
    draws?: number;
    points?: number;
  };
}

/**
 * Resolve the signed-in user from VPS session storage/API, falling back to
 * legacy Firebase Auth if an older session is still cached.
 */
export async function getActiveUser(): Promise<ActiveUser | null> {
  let user = await getLocalUser();
  if (!user?.uid) {
    try {
      user = await fetchUserProfile();
    } catch {
      user = null;
    }
  }

  if (user?.uid) {
    return {
      uid: user.uid,
      username: user.username || 'لاعب',
      email: user.email || '',
      phone: user.phone || '',
      photoURL: user.photoURL || null,
      coins: user.coins ?? 0,
      stats: user.stats,
    };
  }

  const fbUser = auth.currentUser;
  if (fbUser?.uid) {
    return {
      uid: fbUser.uid,
      username: fbUser.displayName || 'لاعب',
      email: fbUser.email || '',
      photoURL: fbUser.photoURL || null,
    };
  }

  return null;
}

/** Clear both VPS and Firebase authentication sessions. */
export async function logoutAllSessions(): Promise<void> {
  await clearAuthSession();
  await signOut(auth).catch(() => {});
}
