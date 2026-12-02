import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  db,
  handleFirestoreError,
  hashAdminEmail,
  normalizeAdminEmail,
  OperationType,
} from '../firebase';
import {
  AdminAccountRecord,
  AdminInviteRecord,
  AnnouncementRecord,
  AppSettingsRecord,
  ExamReportRecord,
  LessonConfigRecord,
  StudentPhoneRecord,
} from '../types/math';

const PHONE_HASH_SALT = 'toan10-kntt-phone-v1:';

export function normalizePhoneNumber(raw: string): string {
  const cleaned = String(raw || '').trim().replace(/[^\d+]/g, '');
  let digits = cleaned;
  if (digits.startsWith('+84')) {
    digits = `0${digits.slice(3)}`;
  } else if (digits.startsWith('84') && digits.length >= 11) {
    digits = `0${digits.slice(2)}`;
  }
  digits = digits.replace(/\D/g, '');
  if (!/^[0-9]{9,15}$/.test(digits)) {
    return '';
  }
  return digits;
}

export async function hashStudentPhone(normalizedPhone: string): Promise<string> {
  const data = new TextEncoder().encode(`${PHONE_HASH_SALT}${normalizedPhone}`);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function toIso(val: unknown): string | undefined {
  if (val instanceof Timestamp) return val.toDate().toISOString();
  if (typeof val === 'string') return val;
  return undefined;
}

function sanitizeId(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9_\-]/g, '_').slice(0, 120) || `id_${Date.now()}`;
}

export function subscribeLessonConfigs(
  onData: (map: Record<string, LessonConfigRecord>) => void,
  onError?: (err: Error) => void
): () => void {
  const path = 'lesson_configs';
  return onSnapshot(
    collection(db, path),
    (snap) => {
      const map: Record<string, LessonConfigRecord> = {};
      snap.forEach((d) => {
        const data = d.data();
        map[d.id] = {
          topicId: String(data.topicId || d.id),
          customVideoUrl: String(data.customVideoUrl || ''),
          teacherNote: String(data.teacherNote || ''),
          updatedBy: String(data.updatedBy || ''),
          updatedAt: toIso(data.updatedAt),
        };
      });
      onData(map);
    },
    (error) => {
      if (onError) onError(error);
      else handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export function subscribeActiveAnnouncements(
  onData: (list: AnnouncementRecord[]) => void,
  onError?: (err: Error) => void
): () => void {
  const path = 'announcements';
  const q = query(collection(db, path), where('isActive', '==', true));
  return onSnapshot(
    q,
    (snap) => {
      const items: AnnouncementRecord[] = [];
      snap.forEach((d) => {
        const data = d.data();
        items.push({
          id: String(data.id || d.id),
          title: String(data.title || ''),
          message: String(data.message || ''),
          targetClass: String(data.targetClass || ''),
          topicId: String(data.topicId || ''),
          isActive: Boolean(data.isActive),
          authorUid: String(data.authorUid || ''),
          createdAt: toIso(data.createdAt),
          updatedAt: toIso(data.updatedAt),
        });
      });
      items.sort((a, b) => (b.updatedAt || '').localeCompare(a.updatedAt || ''));
      onData(items);
    },
    (error) => {
      if (onError) onError(error);
      else handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export function subscribeAppSettings(
  onData: (settings: AppSettingsRecord | null) => void,
  onError?: (err: Error) => void
): () => void {
  const path = 'app_settings/global';
  return onSnapshot(
    doc(db, 'app_settings', 'global'),
    (snap) => {
      if (!snap.exists()) {
        onData(null);
        return;
      }
      const data = snap.data();
      onData({
        schoolName: String(data.schoolName || ''),
        welcomeBanner: String(data.welcomeBanner || ''),
        webhookUrl: String(data.webhookUrl || ''),
        requirePhoneLogin: data.requirePhoneLogin === undefined ? true : Boolean(data.requirePhoneLogin),
        updatedBy: String(data.updatedBy || ''),
        updatedAt: toIso(data.updatedAt),
      });
    },
    (error) => {
      if (onError) onError(error);
      else handleFirestoreError(error, OperationType.GET, path);
    }
  );
}

export async function verifyStudentPhoneAllowed(rawPhone: string): Promise<{
  allowed: boolean;
  normalizedPhone: string;
  phoneHash: string;
}> {
  const normalizedPhone = normalizePhoneNumber(rawPhone);
  if (!normalizedPhone) {
    return { allowed: false, normalizedPhone: '', phoneHash: '' };
  }
  const phoneHash = await hashStudentPhone(normalizedPhone);
  const path = `student_login_index/${phoneHash}`;
  try {
    const snap = await getDoc(doc(db, 'student_login_index', phoneHash));
    const allowed = snap.exists() && snap.data()?.isActive === true;
    return { allowed, normalizedPhone, phoneHash };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export function subscribeStudentPhoneIndex(
  phoneHash: string,
  onStatus: (allowed: boolean) => void,
  onError?: (err: Error) => void
): () => void {
  const path = `student_login_index/${phoneHash}`;
  return onSnapshot(
    doc(db, 'student_login_index', phoneHash),
    (snap) => {
      onStatus(snap.exists() && snap.data()?.isActive === true);
    },
    (error) => {
      if (onError) onError(error);
      else handleFirestoreError(error, OperationType.GET, path);
    }
  );
}

export async function submitExamReportToFirestore(input: {
  studentName: string;
  studentClass: string;
  topicId: string;
  topicTitle: string;
  grade: number;
  totalScore: number;
  partAScore: number;
  partBScore: number;
  partCScore: number;
  partDScore: number;
  wrongQuestions: string[];
}): Promise<void> {
  const id = sanitizeId(`rep_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`);
  const path = `exam_reports/${id}`;
  try {
    await setDoc(doc(db, 'exam_reports', id), {
      id,
      studentName: input.studentName.trim().slice(0, 100) || 'Học sinh',
      studentClass: input.studentClass.trim().slice(0, 40) || '10',
      topicId: input.topicId.trim().slice(0, 64) || '10-b1-1',
      topicTitle: input.topicTitle.trim().slice(0, 240) || 'Toán 10',
      grade: 10,
      totalScore: Math.min(10, Math.max(0, Number(input.totalScore || 0))),
      partAScore: Math.min(3, Math.max(0, Number(input.partAScore || 0))),
      partBScore: Math.min(2, Math.max(0, Number(input.partBScore || 0))),
      partCScore: Math.min(2, Math.max(0, Number(input.partCScore || 0))),
      partDScore: Math.min(3, Math.max(0, Number(input.partDScore || 0))),
      wrongQuestions: input.wrongQuestions.slice(0, 21).map((w) => String(w).slice(0, 80)),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

// --- ADMIN OPERATIONS ---

export function subscribeAllAnnouncementsAdmin(
  onData: (list: AnnouncementRecord[]) => void,
  onError?: (err: Error) => void
): () => void {
  const path = 'announcements';
  const q = query(collection(db, path), orderBy('updatedAt', 'desc'));
  return onSnapshot(
    q,
    (snap) => {
      const items: AnnouncementRecord[] = [];
      snap.forEach((d) => {
        const data = d.data();
        items.push({
          id: String(data.id || d.id),
          title: String(data.title || ''),
          message: String(data.message || ''),
          targetClass: String(data.targetClass || ''),
          topicId: String(data.topicId || ''),
          isActive: Boolean(data.isActive),
          authorUid: String(data.authorUid || ''),
          createdAt: toIso(data.createdAt),
          updatedAt: toIso(data.updatedAt),
        });
      });
      onData(items);
    },
    (error) => {
      if (onError) onError(error);
      else handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export function subscribeExamReportsAdmin(
  onData: (list: ExamReportRecord[]) => void,
  onError?: (err: Error) => void
): () => void {
  const path = 'exam_reports';
  const q = query(collection(db, path), orderBy('createdAt', 'desc'));
  return onSnapshot(
    q,
    (snap) => {
      const items: ExamReportRecord[] = [];
      snap.forEach((d) => {
        const data = d.data();
        items.push({
          id: String(data.id || d.id),
          studentName: String(data.studentName || ''),
          studentClass: String(data.studentClass || ''),
          topicId: String(data.topicId || ''),
          topicTitle: String(data.topicTitle || ''),
          grade: Number(data.grade || 10),
          totalScore: Number(data.totalScore || 0),
          partAScore: Number(data.partAScore || 0),
          partBScore: Number(data.partBScore || 0),
          partCScore: Number(data.partCScore || 0),
          partDScore: Number(data.partDScore || 0),
          wrongQuestions: Array.isArray(data.wrongQuestions) ? data.wrongQuestions.map(String) : [],
          createdAt: toIso(data.createdAt),
        });
      });
      onData(items);
    },
    (error) => {
      if (onError) onError(error);
      else handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export function subscribeAdminAccounts(
  onData: (list: AdminAccountRecord[]) => void,
  onError?: (err: Error) => void
): () => void {
  const path = 'admins';
  return onSnapshot(
    collection(db, path),
    (snap) => {
      const items: AdminAccountRecord[] = [];
      snap.forEach((d) => {
        const data = d.data();
        items.push({
          uid: String(data.uid || d.id),
          email: String(data.email || ''),
          displayName: String(data.displayName || ''),
          addedBy: String(data.addedBy || ''),
          role: data.role === 'admin' ? 'admin' : 'co_admin',
          inviteId: data.inviteId ? String(data.inviteId) : undefined,
          note: data.note ? String(data.note) : undefined,
          createdAt: toIso(data.createdAt),
        });
      });
      onData(items);
    },
    (error) => {
      if (onError) onError(error);
      else handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export function subscribeAdminInvites(
  onData: (list: AdminInviteRecord[]) => void,
  onError?: (err: Error) => void
): () => void {
  const path = 'admin_invites';
  const q = query(collection(db, path), orderBy('updatedAt', 'desc'));
  return onSnapshot(
    q,
    (snap) => {
      const items: AdminInviteRecord[] = [];
      snap.forEach((d) => {
        const data = d.data();
        items.push({
          emailHash: String(data.emailHash || d.id),
          email: String(data.email || ''),
          displayName: String(data.displayName || ''),
          note: String(data.note || ''),
          isActive: Boolean(data.isActive),
          addedBy: String(data.addedBy || ''),
          activatedUid: String(data.activatedUid || ''),
          createdAt: toIso(data.createdAt),
          updatedAt: toIso(data.updatedAt),
        });
      });
      onData(items);
    },
    (error) => {
      if (onError) onError(error);
      else handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function upsertLessonConfig(
  topicId: string,
  customVideoUrl: string,
  teacherNote: string,
  uid: string
): Promise<void> {
  const cleanId = sanitizeId(topicId);
  const path = `lesson_configs/${cleanId}`;
  const docRef = doc(db, 'lesson_configs', cleanId);
  const payload = {
    customVideoUrl: customVideoUrl.trim().slice(0, 400),
    teacherNote: teacherNote.trim().slice(0, 1000),
    updatedBy: uid.slice(0, 128),
    updatedAt: serverTimestamp(),
  };

  try {
    const existing = await getDoc(docRef);
    if (existing.exists()) {
      await updateDoc(docRef, payload);
    } else {
      await setDoc(docRef, {
        topicId: cleanId,
        ...payload,
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteLessonConfig(topicId: string): Promise<void> {
  const cleanId = sanitizeId(topicId);
  const path = `lesson_configs/${cleanId}`;
  try {
    await deleteDoc(doc(db, 'lesson_configs', cleanId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveAnnouncement(
  input: {
    id?: string;
    title: string;
    message: string;
    targetClass: string;
    topicId: string;
    isActive: boolean;
  },
  uid: string
): Promise<void> {
  const id = sanitizeId(input.id || `ann_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`);
  const path = `announcements/${id}`;
  const docRef = doc(db, 'announcements', id);

  try {
    if (input.id) {
      await updateDoc(docRef, {
        title: input.title.trim().slice(0, 160),
        message: input.message.trim().slice(0, 1200),
        targetClass: input.targetClass.trim().slice(0, 40),
        topicId: input.topicId.trim().slice(0, 64),
        isActive: Boolean(input.isActive),
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(docRef, {
        id,
        title: input.title.trim().slice(0, 160),
        message: input.message.trim().slice(0, 1200),
        targetClass: input.targetClass.trim().slice(0, 40),
        topicId: input.topicId.trim().slice(0, 64),
        isActive: Boolean(input.isActive),
        authorUid: uid.slice(0, 128),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function toggleAnnouncementActive(id: string, isActive: boolean): Promise<void> {
  const cleanId = sanitizeId(id);
  const path = `announcements/${cleanId}`;
  try {
    await updateDoc(doc(db, 'announcements', cleanId), {
      isActive,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteAnnouncement(id: string): Promise<void> {
  const cleanId = sanitizeId(id);
  const path = `announcements/${cleanId}`;
  try {
    await deleteDoc(doc(db, 'announcements', cleanId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveAppSettings(
  input: {
    schoolName: string;
    welcomeBanner: string;
    webhookUrl: string;
    requirePhoneLogin?: boolean;
  },
  uid: string
): Promise<void> {
  const path = 'app_settings/global';
  const docRef = doc(db, 'app_settings', 'global');
  const payload = {
    schoolName: input.schoolName.trim().slice(0, 160) || 'Toán 10 · Kết Nối Tri Thức',
    welcomeBanner: input.welcomeBanner.trim().slice(0, 500),
    webhookUrl: input.webhookUrl.trim().slice(0, 400),
    requirePhoneLogin: Boolean(input.requirePhoneLogin),
    updatedBy: uid.slice(0, 128),
    updatedAt: serverTimestamp(),
  };

  try {
    const existing = await getDoc(docRef);
    if (existing.exists()) {
      await updateDoc(docRef, payload);
    } else {
      await setDoc(docRef, payload);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function setRequirePhoneLoginSetting(
  enabled: boolean,
  currentSettings: AppSettingsRecord | null,
  uid: string
): Promise<void> {
  await saveAppSettings(
    {
      schoolName: currentSettings?.schoolName || 'Toán 10 · Kết Nối Tri Thức',
      welcomeBanner: currentSettings?.welcomeBanner || '',
      webhookUrl: currentSettings?.webhookUrl || '',
      requirePhoneLogin: enabled,
    },
    uid
  );
}

export function subscribeStudentPhonesAdmin(
  onData: (list: StudentPhoneRecord[]) => void,
  onError?: (err: Error) => void
): () => void {
  const path = 'student_phones';
  const q = query(collection(db, path), orderBy('updatedAt', 'desc'));
  return onSnapshot(
    q,
    (snap) => {
      const items: StudentPhoneRecord[] = [];
      snap.forEach((d) => {
        const data = d.data();
        items.push({
          phone: String(data.phone || d.id),
          phoneHash: String(data.phoneHash || ''),
          studentName: String(data.studentName || ''),
          className: String(data.className || ''),
          note: String(data.note || ''),
          isActive: Boolean(data.isActive),
          updatedBy: String(data.updatedBy || ''),
          createdAt: toIso(data.createdAt),
          updatedAt: toIso(data.updatedAt),
        });
      });
      onData(items);
    },
    (error) => {
      if (onError) onError(error);
      else handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function getStudentPhoneRecord(rawPhone: string): Promise<StudentPhoneRecord | null> {
  const normalizedPhone = normalizePhoneNumber(rawPhone);
  if (!normalizedPhone) return null;
  const path = `student_phones/${normalizedPhone}`;
  try {
    const snap = await getDoc(doc(db, 'student_phones', normalizedPhone));
    if (!snap.exists()) return null;
    const data = snap.data();
    return {
      phone: String(data.phone || snap.id),
      phoneHash: String(data.phoneHash || ''),
      studentName: String(data.studentName || ''),
      className: String(data.className || ''),
      note: String(data.note || ''),
      isActive: Boolean(data.isActive),
      updatedBy: String(data.updatedBy || ''),
      createdAt: toIso(data.createdAt),
      updatedAt: toIso(data.updatedAt),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function upsertStudentPhone(
  input: {
    phone: string;
    studentName: string;
    className: string;
    note: string;
    isActive: boolean;
  },
  uid: string
): Promise<void> {
  const normalizedPhone = normalizePhoneNumber(input.phone);
  if (!normalizedPhone) {
    throw new Error('Số điện thoại không hợp lệ (cần 9–15 chữ số).');
  }
  const phoneHash = await hashStudentPhone(normalizedPhone);
  const path = `student_phones/${normalizedPhone}`;
  const phoneRef = doc(db, 'student_phones', normalizedPhone);
  const indexRef = doc(db, 'student_login_index', phoneHash);

  try {
    const existing = await getDoc(phoneRef);
    const batch = writeBatch(db);
    const cleanUid = uid.slice(0, 128);
    const cleanName = input.studentName.trim().slice(0, 100) || 'Học sinh';
    const cleanClass = input.className.trim().slice(0, 40);
    const cleanNote = input.note.trim().slice(0, 200);
    const isActive = Boolean(input.isActive);

    if (existing.exists()) {
      batch.update(phoneRef, {
        phoneHash,
        studentName: cleanName,
        className: cleanClass,
        note: cleanNote,
        isActive,
        updatedBy: cleanUid,
        updatedAt: serverTimestamp(),
      });
    } else {
      batch.set(phoneRef, {
        phone: normalizedPhone,
        phoneHash,
        studentName: cleanName,
        className: cleanClass,
        note: cleanNote,
        isActive,
        updatedBy: cleanUid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    batch.set(indexRef, {
      phoneHash,
      isActive,
      updatedBy: cleanUid,
      updatedAt: serverTimestamp(),
    });

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function batchUpsertStudentPhones(
  entries: Array<{
    phone: string;
    studentName: string;
    className: string;
    note?: string;
    isActive?: boolean;
  }>,
  uid: string
): Promise<{ importedCount: number }> {
  const uniqueMap = new Map<
    string,
    { phone: string; studentName: string; className: string; note: string; isActive: boolean }
  >();
  entries.forEach((item) => {
    const normalized = normalizePhoneNumber(item.phone);
    if (!normalized) return;
    uniqueMap.set(normalized, {
      phone: normalized,
      studentName: item.studentName.trim().slice(0, 100) || 'Học sinh',
      className: item.className.trim().slice(0, 40),
      note: (item.note || '').trim().slice(0, 200),
      isActive: item.isActive ?? true,
    });
  });

  const list = Array.from(uniqueMap.values());
  if (list.length === 0) {
    return { importedCount: 0 };
  }

  const cleanUid = uid.slice(0, 128);
  const CHUNK_SIZE = 200; // 200 entries * 2 docs = 400 writes <= 500 Firestore batch limit

  try {
    for (let i = 0; i < list.length; i += CHUNK_SIZE) {
      const chunk = list.slice(i, i + CHUNK_SIZE);
      const prepared = await Promise.all(
        chunk.map(async (item) => {
          const phoneRef = doc(db, 'student_phones', item.phone);
          const [phoneHash, existingSnap] = await Promise.all([
            hashStudentPhone(item.phone),
            getDoc(phoneRef),
          ]);
          return { item, phoneRef, phoneHash, exists: existingSnap.exists() };
        })
      );

      const batch = writeBatch(db);
      prepared.forEach(({ item, phoneRef, phoneHash, exists }) => {
        const indexRef = doc(db, 'student_login_index', phoneHash);
        if (exists) {
          batch.update(phoneRef, {
            phoneHash,
            studentName: item.studentName,
            className: item.className,
            note: item.note,
            isActive: item.isActive,
            updatedBy: cleanUid,
            updatedAt: serverTimestamp(),
          });
        } else {
          batch.set(phoneRef, {
            phone: item.phone,
            phoneHash,
            studentName: item.studentName,
            className: item.className,
            note: item.note,
            isActive: item.isActive,
            updatedBy: cleanUid,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
        batch.set(indexRef, {
          phoneHash,
          isActive: item.isActive,
          updatedBy: cleanUid,
          updatedAt: serverTimestamp(),
        });
      });

      await batch.commit();
    }

    return { importedCount: list.length };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'student_phones');
  }
}

export async function toggleStudentPhoneActive(
  record: StudentPhoneRecord,
  nextActive: boolean,
  uid: string
): Promise<void> {
  const normalizedPhone = normalizePhoneNumber(record.phone);
  if (!normalizedPhone) return;
  const phoneHash = record.phoneHash || (await hashStudentPhone(normalizedPhone));
  const path = `student_phones/${normalizedPhone}`;
  try {
    const batch = writeBatch(db);
    const cleanUid = uid.slice(0, 128);
    batch.update(doc(db, 'student_phones', normalizedPhone), {
      isActive: nextActive,
      updatedBy: cleanUid,
      updatedAt: serverTimestamp(),
    });
    batch.set(doc(db, 'student_login_index', phoneHash), {
      phoneHash,
      isActive: nextActive,
      updatedBy: cleanUid,
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteStudentPhone(record: StudentPhoneRecord): Promise<void> {
  const normalizedPhone = normalizePhoneNumber(record.phone);
  if (!normalizedPhone) return;
  const phoneHash = record.phoneHash || (await hashStudentPhone(normalizedPhone));
  const path = `student_phones/${normalizedPhone}`;
  try {
    const batch = writeBatch(db);
    batch.delete(doc(db, 'student_phones', normalizedPhone));
    batch.delete(doc(db, 'student_login_index', phoneHash));
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function addAdminAccount(
  uid: string,
  email: string,
  displayName: string,
  addedByUid: string
): Promise<void> {
  const cleanUid = sanitizeId(uid);
  const path = `admins/${cleanUid}`;
  try {
    await setDoc(doc(db, 'admins', cleanUid), {
      uid: cleanUid,
      email: normalizeAdminEmail(email).slice(0, 200),
      displayName: displayName.trim().slice(0, 120) || 'Bạn quản trị',
      addedBy: addedByUid.slice(0, 128),
      role: 'co_admin',
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function upsertAdminInvite(
  input: {
    email: string;
    displayName: string;
    note?: string;
    isActive?: boolean;
  },
  addedByUid: string
): Promise<void> {
  const normalizedEmail = normalizeAdminEmail(input.email);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
    throw new Error('Địa chỉ Gmail / Email không hợp lệ.');
  }
  const emailHash = await hashAdminEmail(normalizedEmail);
  const path = `admin_invites/${emailHash}`;
  const inviteRef = doc(db, 'admin_invites', emailHash);
  const cleanName = input.displayName.trim().slice(0, 120) || normalizedEmail;
  const cleanNote = (input.note || '').trim().slice(0, 200);
  const isActive = input.isActive ?? true;
  const cleanUid = addedByUid.slice(0, 128);

  try {
    const existing = await getDoc(inviteRef);
    const batch = writeBatch(db);
    if (existing.exists()) {
      const existingUid = String(existing.data()?.activatedUid || '').trim();
      batch.update(inviteRef, {
        displayName: cleanName,
        note: cleanNote,
        isActive,
        activatedUid: isActive ? existingUid : '',
        updatedAt: serverTimestamp(),
      });
      if (!isActive && existingUid) {
        batch.delete(doc(db, 'admins', sanitizeId(existingUid)));
      }
    } else {
      batch.set(inviteRef, {
        emailHash,
        email: normalizedEmail.slice(0, 200),
        displayName: cleanName,
        note: cleanNote,
        isActive,
        addedBy: cleanUid,
        activatedUid: '',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function toggleAdminInviteActive(
  invite: AdminInviteRecord,
  nextActive: boolean
): Promise<void> {
  const path = `admin_invites/${invite.emailHash}`;
  try {
    const batch = writeBatch(db);
    batch.update(doc(db, 'admin_invites', invite.emailHash), {
      isActive: nextActive,
      activatedUid: nextActive ? invite.activatedUid : '',
      updatedAt: serverTimestamp(),
    });
    if (!nextActive && invite.activatedUid) {
      batch.delete(doc(db, 'admins', sanitizeId(invite.activatedUid)));
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteAdminInvite(invite: AdminInviteRecord): Promise<void> {
  const path = `admin_invites/${invite.emailHash}`;
  try {
    const batch = writeBatch(db);
    batch.delete(doc(db, 'admin_invites', invite.emailHash));
    if (invite.activatedUid) {
      batch.delete(doc(db, 'admins', sanitizeId(invite.activatedUid)));
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function deleteAdminAccount(uid: string): Promise<void> {
  const cleanUid = sanitizeId(uid);
  const path = `admins/${cleanUid}`;
  try {
    await deleteDoc(doc(db, 'admins', cleanUid));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function deleteExamReport(id: string): Promise<void> {
  const cleanId = sanitizeId(id);
  const path = `exam_reports/${cleanId}`;
  try {
    await deleteDoc(doc(db, 'exam_reports', cleanId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
