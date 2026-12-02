import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  User,
} from 'firebase/auth';
import {
  doc,
  getDoc,
  getDocFromServer,
  getFirestore,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';

export const BOOTSTRAP_ADMIN_EMAIL = 'nguyenthanhhung1985pc@gmail.com';
const ADMIN_EMAIL_HASH_SALT = 'toan10-kntt-admin-invite-v1:';

export function normalizeAdminEmail(raw: string): string {
  return String(raw || '').trim().toLowerCase();
}

export async function hashAdminEmail(rawEmail: string): Promise<string> {
  const normalized = normalizeAdminEmail(rawEmail);
  const data = new TextEncoder().encode(`${ADMIN_EMAIL_HASH_SALT}${normalized}`);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: Array<{
      providerId?: string | null;
      email?: string | null;
    }>;
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}
testConnection();

export async function signInAdminWithGoogle(): Promise<User> {
  const cred = await signInWithPopup(auth, googleProvider);
  return cred.user;
}

export async function signOutAdmin(): Promise<void> {
  await signOut(auth);
}

export interface AdminRoleStatus {
  isAdmin: boolean;
  isBootstrap: boolean;
  roleLabel: string;
  displayName?: string;
}

export async function checkIsAdminUser(user: User | null): Promise<AdminRoleStatus> {
  if (!user || !user.emailVerified) {
    return { isAdmin: false, isBootstrap: false, roleLabel: '' };
  }

  const normalizedEmail = normalizeAdminEmail(user.email || '');
  if (normalizedEmail === BOOTSTRAP_ADMIN_EMAIL) {
    return {
      isAdmin: true,
      isBootstrap: true,
      roleLabel: 'Quản trị viên chính',
      displayName: user.displayName || 'Quản trị viên chính',
    };
  }

  try {
    const adminRef = doc(db, 'admins', user.uid);
    const snap = await getDoc(adminRef);
    if (snap.exists()) {
      const data = snap.data();
      return {
        isAdmin: true,
        isBootstrap: false,
        roleLabel: 'Bạn quản trị (Đồng quản trị)',
        displayName: String(data?.displayName || user.displayName || normalizedEmail),
      };
    }
  } catch {
    // Fall through to invite lookup
  }

  if (!normalizedEmail) {
    return { isAdmin: false, isBootstrap: false, roleLabel: '' };
  }

  try {
    const emailHash = await hashAdminEmail(normalizedEmail);
    const inviteRef = doc(db, 'admin_invites', emailHash);
    const inviteSnap = await getDoc(inviteRef);
    if (!inviteSnap.exists()) {
      return { isAdmin: false, isBootstrap: false, roleLabel: '' };
    }
    const inv = inviteSnap.data();
    if (inv?.isActive !== true) {
      return { isAdmin: false, isBootstrap: false, roleLabel: '' };
    }

    const displayName =
      String(inv.displayName || user.displayName || normalizedEmail).trim().slice(0, 120) ||
      'Bạn quản trị';
    const note = String(inv.note || '').trim().slice(0, 200);
    const addedBy = String(inv.addedBy || '').trim().slice(0, 128);

    await setDoc(doc(db, 'admins', user.uid), {
      uid: user.uid,
      email: normalizedEmail.slice(0, 200),
      displayName,
      addedBy,
      role: 'co_admin',
      inviteId: emailHash,
      ...(note ? { note } : {}),
      createdAt: serverTimestamp(),
    });

    try {
      await updateDoc(inviteRef, {
        activatedUid: user.uid,
        updatedAt: serverTimestamp(),
      });
    } catch {
      // Non-fatal if invite activation timestamp/uid update hits a race
    }

    return {
      isAdmin: true,
      isBootstrap: false,
      roleLabel: 'Bạn quản trị (Đồng quản trị)',
      displayName,
    };
  } catch {
    return { isAdmin: false, isBootstrap: false, roleLabel: '' };
  }
}
