import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import type {
  ArticleRecord,
  AuditLogRecord,
  ContactMessageRecord,
  JobOpeningRecord,
  RfpRequestRecord,
  ServiceItem,
  SiteSettings,
  StaffRole,
  UserProfile,
} from '../types/domain';
import { auth, db } from './config';
import { handleFirestoreError, OperationType } from './errors';

export const BOOTSTRAP_OWNER_EMAIL = 'ah7me3d2007@gmail.com';

function cleanUndefined<T extends Record<string, unknown>>(obj: T): T {
  const out: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(obj)) {
    if (value !== undefined) {
      out[key] = value;
    }
  }
  return out as T;
}

export async function fetchSiteSettings(): Promise<SiteSettings | null> {
  try {
    const snap = await getDoc(doc(db, 'site_settings', 'primary'));
    return snap.exists() ? (snap.data() as SiteSettings) : null;
  } catch (error) {
    // Public visitors may read primary when rules permit; log structured context silently if unreachable
    console.warn('Could not load remote site_settings:', error instanceof Error ? error.message : String(error));
    return null;
  }
}

export async function saveSiteSettings(settings: SiteSettings): Promise<void> {
  const path = 'site_settings/primary';
  try {
    const payload = cleanUndefined({
      ...settings,
      updatedAt: new Date().toISOString(),
    });
    await setDoc(doc(db, 'site_settings', 'primary'), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function fetchPublishedServiceOverrides(): Promise<ServiceItem[]> {
  try {
    const q = query(
      collection(db, 'services'),
      where('status', '==', 'published'),
      limit(200)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as ServiceItem);
  } catch (error) {
    console.warn('Could not load published service overrides:', error instanceof Error ? error.message : String(error));
    return [];
  }
}

export async function fetchAllServiceOverrides(): Promise<ServiceItem[]> {
  const path = 'services';
  try {
    const q = query(collection(db, path), limit(250));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as ServiceItem);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveServiceOverride(service: ServiceItem): Promise<void> {
  const path = `services/${service.id}`;
  try {
    const payload = cleanUndefined({
      ...service,
      updatedBy: auth.currentUser?.uid || 'unknown',
      updatedAt: new Date().toISOString(),
    });
    await setDoc(doc(db, 'services', service.id), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteServiceOverride(serviceId: string): Promise<void> {
  const path = `services/${serviceId}`;
  try {
    await deleteDoc(doc(db, 'services', serviceId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function submitRfpRequest(record: RfpRequestRecord): Promise<string> {
  const docId = record.idempotencyKey;
  const path = `rfp_requests/${docId}`;
  try {
    const payload = cleanUndefined({
      referenceId: record.referenceId,
      idempotencyKey: record.idempotencyKey,
      status: 'new',
      firstName: record.firstName,
      lastName: record.lastName,
      businessEmail: record.businessEmail,
      phoneNumber: record.phoneNumber || '',
      country: record.country,
      companyName: record.companyName,
      jobTitle: record.jobTitle || '',
      industry: record.industry || '',
      existingClient: Boolean(record.existingClient),
      serviceId: record.serviceId,
      serviceTitle: record.serviceTitle,
      projectDescription: record.projectDescription,
      businessRequirements: record.businessRequirements || '',
      preferredContactMethod: record.preferredContactMethod,
      expectedTimeline: record.expectedTimeline || '',
      attachments: record.attachments || [],
      privacyAccepted: true,
      locale: record.locale,
      createdAt: record.createdAt,
      updatedAt: record.updatedAt,
    });
    await setDoc(doc(db, 'rfp_requests', docId), payload);
    return docId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchRfpRequests(): Promise<RfpRequestRecord[]> {
  const path = 'rfp_requests';
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as RfpRequestRecord) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function updateRfpStatus(id: string, status: RfpRequestRecord['status']): Promise<void> {
  const path = `rfp_requests/${id}`;
  try {
    await updateDoc(doc(db, 'rfp_requests', id), {
      status,
      updatedAt: new Date().toISOString(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function submitContactMessage(record: ContactMessageRecord): Promise<string> {
  const docId = record.referenceId.toLowerCase();
  const path = `contact_messages/${docId}`;
  try {
    const payload = cleanUndefined({
      referenceId: record.referenceId,
      status: 'new',
      fullName: record.fullName,
      email: record.email,
      company: record.company || '',
      phone: record.phone || '',
      serviceTopic: record.serviceTopic || '',
      message: record.message,
      privacyAccepted: true,
      locale: record.locale,
      createdAt: record.createdAt,
    });
    await setDoc(doc(db, 'contact_messages', docId), payload);
    return docId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchContactMessages(): Promise<ContactMessageRecord[]> {
  const path = 'contact_messages';
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as ContactMessageRecord) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function updateContactStatus(
  id: string,
  status: ContactMessageRecord['status']
): Promise<void> {
  const path = `contact_messages/${id}`;
  try {
    await updateDoc(doc(db, 'contact_messages', id), { status });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function fetchPublishedArticles(): Promise<ArticleRecord[]> {
  try {
    const q = query(
      collection(db, 'articles'),
      where('status', '==', 'published'),
      limit(50)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as ArticleRecord) }));
  } catch (error) {
    console.warn('Could not load published articles:', error instanceof Error ? error.message : String(error));
    return [];
  }
}

export async function fetchAllArticles(): Promise<ArticleRecord[]> {
  const path = 'articles';
  try {
    const q = query(collection(db, path), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as ArticleRecord) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveArticle(id: string, article: ArticleRecord): Promise<void> {
  const path = `articles/${id}`;
  try {
    const { id: _ignore, ...rest } = article;
    void _ignore;
    await setDoc(
      doc(db, 'articles', id),
      cleanUndefined({
        ...rest,
        updatedAt: new Date().toISOString(),
      })
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteArticle(id: string): Promise<void> {
  const path = `articles/${id}`;
  try {
    await deleteDoc(doc(db, 'articles', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function fetchPublishedJobOpenings(): Promise<JobOpeningRecord[]> {
  try {
    const q = query(
      collection(db, 'job_openings'),
      where('status', '==', 'published'),
      limit(50)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as JobOpeningRecord) }));
  } catch (error) {
    console.warn('Could not load published openings:', error instanceof Error ? error.message : String(error));
    return [];
  }
}

export async function fetchAllJobOpenings(): Promise<JobOpeningRecord[]> {
  const path = 'job_openings';
  try {
    const q = query(collection(db, path), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as JobOpeningRecord) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveJobOpening(id: string, opening: JobOpeningRecord): Promise<void> {
  const path = `job_openings/${id}`;
  try {
    const { id: _ignore, ...rest } = opening;
    void _ignore;
    await setDoc(
      doc(db, 'job_openings', id),
      cleanUndefined({
        ...rest,
        updatedAt: new Date().toISOString(),
      })
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function submitJobApplication(payload: {
  openingId: string;
  openingTitle: string;
  fullName: string;
  email: string;
  phone?: string;
  coverNote?: string;
  cvFileMeta?: string;
}): Promise<string> {
  const id = `app_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const path = `job_applications/${id}`;
  try {
    await setDoc(doc(db, 'job_applications', id), {
      openingId: payload.openingId,
      openingTitle: payload.openingTitle,
      fullName: payload.fullName,
      email: payload.email,
      phone: payload.phone || '',
      coverNote: payload.coverNote || '',
      cvFileMeta: payload.cvFileMeta || '',
      privacyAccepted: true,
      createdAt: new Date().toISOString(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function resolveUserRole(uid: string, email: string | null, emailVerified: boolean): Promise<StaffRole | null> {
  if (emailVerified && email === BOOTSTRAP_OWNER_EMAIL) {
    return 'owner';
  }
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    if (!snap.exists()) return null;
    const data = snap.data() as UserProfile;
    return data.active ? data.role : null;
  } catch {
    return null;
  }
}

export async function recordAuditLog(
  action: string,
  targetType: string,
  targetId: string,
  summary: string
): Promise<void> {
  const user = auth.currentUser;
  if (!user || !user.email) return;
  const id = `log_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  try {
    await setDoc(doc(db, 'audit_logs', id), {
      actorUid: user.uid,
      actorEmail: user.email,
      action: action.slice(0, 100),
      targetType: targetType.slice(0, 80),
      targetId: targetId.slice(0, 128),
      summary: summary.slice(0, 500),
      createdAt: new Date().toISOString(),
    });
  } catch (error) {
    console.warn('Audit log write skipped:', error instanceof Error ? error.message : String(error));
  }
}

export async function fetchAuditLogs(): Promise<AuditLogRecord[]> {
  const path = 'audit_logs';
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as AuditLogRecord) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchPublishedSiteContentBlocks(): Promise<Record<string, import('../types/domain').SiteContentBlock>> {
  try {
    const q = query(collection(db, 'site_content'), where('status', '==', 'published'), limit(50));
    const snap = await getDocs(q);
    const out: Record<string, import('../types/domain').SiteContentBlock> = {};
    snap.docs.forEach((d) => {
      out[d.id] = d.data() as import('../types/domain').SiteContentBlock;
    });
    return out;
  } catch (error) {
    console.warn('Could not load published site_content:', error instanceof Error ? error.message : String(error));
    return {};
  }
}

export async function createFirestoreNotificationJob(input: {
  referenceId: string;
  idempotencyKey: string;
  requestType: 'rfp' | 'contact' | 'consultation' | 'career' | 'inquiry';
  serviceTitle?: string;
  locale: 'en' | 'ar';
}): Promise<void> {
  const now = new Date().toISOString();
  try {
    await setDoc(doc(db, 'email_notifications', input.idempotencyKey), {
      referenceId: input.referenceId,
      idempotencyKey: input.idempotencyKey,
      requestType: input.requestType,
      serviceTitle: (input.serviceTitle || '').slice(0, 200),
      recipient: 'etc@etc-et.com',
      status: 'pending',
      attempts: 0,
      locale: input.locale,
      createdAt: now,
      updatedAt: now,
    });
  } catch (error) {
    // Non-fatal: primary client request is already safely persisted in Firestore
    console.warn('Could not mirror notification job to Firestore:', error instanceof Error ? error.message : String(error));
  }
}

export async function saveSiteContentBlockFirestore(
  block: import('../types/domain').SiteContentBlock
): Promise<void> {
  const path = `site_content/${block.key}`;
  try {
    await setDoc(
      doc(db, 'site_content', block.key),
      cleanUndefined({
        ...block,
        updatedBy: auth.currentUser?.uid || block.updatedBy || 'unknown',
        updatedAt: new Date().toISOString(),
      })
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

