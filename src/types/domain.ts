export type Locale = 'en' | 'ar';

export type StaffRole =
  | 'owner'
  | 'administrator'
  | 'content_editor'
  | 'request_manager'
  | 'viewer';

export type ServiceStatus = 'draft' | 'pending_review' | 'published' | 'archived';

export type ServiceSourceType = 'documented' | 'proposed';

export type DivisionId =
  | 'tax-services'
  | 'international-tax'
  | 'transfer-pricing'
  | 'accounting-bookkeeping'
  | 'financial-reporting'
  | 'audit-assurance'
  | 'company-formation'
  | 'corporate-legal'
  | 'financial-advisory'
  | 'outsourced-cfo'
  | 'business-valuation'
  | 'feasibility-studies'
  | 'management-cost-accounting'
  | 'social-insurance'
  | 'contractors-social-insurance'
  | 'workforce-personnel'
  | 'business-outsourcing'
  | 'business-compliance';

export interface BilingualText {
  en: string;
  ar: string;
}

export interface DivisionSubcategory {
  id: string;
  name: BilingualText;
  description: BilingualText;
}

export interface DivisionFaq {
  question: BilingualText;
  answer: BilingualText;
}

export type DivisionGroup =
  | 'tax_compliance'
  | 'accounting_audit'
  | 'advisory_finance'
  | 'corporate_legal'
  | 'insurance_workforce';

export interface ServiceDivision {
  id: DivisionId;
  slug: DivisionId;
  index: string;
  group: DivisionGroup;
  name: BilingualText;
  shortName: BilingualText;
  tagline: BilingualText;
  description: BilingualText;
  imageUrl?: string;
  accent: 'navy' | 'corporate' | 'electric' | 'royal';
  homepageFeatured: boolean;
  regulatedDivision?: boolean;
  sourceType: ServiceSourceType;
  disclaimer?: BilingualText;
  frameworks?: string[];
  subcategories?: DivisionSubcategory[];
  faqs?: DivisionFaq[];
}

export interface ServiceItem {
  id: string;
  slug: string;
  divisionId: DivisionId;
  subcategoryId?: string;
  sourceType: ServiceSourceType;
  status: ServiceStatus;
  regulated: boolean;
  featured: boolean;
  displayOrder: number;
  imageUrl?: string;
  titleEn: string;
  titleAr: string;
  summaryEn: string;
  summaryAr: string;
  introEn: string;
  introAr: string;
  challengesEn: string[];
  challengesAr: string[];
  approachEn: string;
  approachAr: string;
  scopeEn: string[];
  scopeAr: string[];
  benefitsEn: string[];
  benefitsAr: string[];
  relatedServiceIds: string[];
  seoTitleEn?: string;
  seoTitleAr?: string;
  seoDescriptionEn?: string;
  seoDescriptionAr?: string;
  updatedBy?: string;
  updatedAt: string;
}

export interface IndustryItem {
  id: string;
  slug: string;
  index: string;
  name: BilingualText;
  summary: BilingualText;
  overview: BilingualText;
  challenges: { en: string[]; ar: string[] };
  servicesFocus: { en: string[]; ar: string[] };
  relevantDivisionIds: DivisionId[];
}

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  role: StaffRole;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AttachmentMeta {
  fileId: string;
  originalName: string;
  mimeType: string;
  size: number;
  storedAt: string;
}

export type RfpStatus = 'new' | 'in_review' | 'proposal_sent' | 'closed';

export interface RfpRequestRecord {
  id?: string;
  referenceId: string;
  idempotencyKey: string;
  status: RfpStatus;
  firstName: string;
  lastName: string;
  businessEmail: string;
  phoneNumber?: string;
  country: string;
  companyName: string;
  jobTitle?: string;
  industry?: string;
  existingClient: boolean;
  serviceId: string;
  serviceTitle: string;
  projectDescription: string;
  businessRequirements?: string;
  preferredContactMethod: 'email' | 'phone' | 'meeting';
  expectedTimeline?: string;
  attachments?: AttachmentMeta[];
  privacyAccepted: boolean;
  locale: Locale;
  createdAt: string;
  updatedAt: string;
}

export type ContactStatus = 'new' | 'responded' | 'archived';

export interface ContactMessageRecord {
  id?: string;
  referenceId: string;
  status: ContactStatus;
  fullName: string;
  email: string;
  company?: string;
  phone?: string;
  serviceTopic?: string;
  message: string;
  privacyAccepted: boolean;
  locale: Locale;
  createdAt: string;
}

export type TaxKnowledgeCategory =
  | 'egyptian_tax_updates'
  | 'corporate_income_tax'
  | 'value_added_tax'
  | 'electronic_invoicing'
  | 'electronic_receipts'
  | 'international_taxation'
  | 'transfer_pricing'
  | 'double_taxation_treaties'
  | 'tax_compliance'
  | 'tax_audits_disputes'
  | 'payroll_withholding'
  | 'tax_planning'
  | 'tax_legislation'
  | 'financial_accounting_insights';

export type LegacyArticleCategory =
  | 'tax_updates'
  | 'business_advisory'
  | 'regulatory_developments'
  | 'financial_insights';

export type ArticleCategory = TaxKnowledgeCategory | LegacyArticleCategory;

export type ArticleStatus =
  | 'draft'
  | 'source_verification_required'
  | 'pending_review'
  | 'approved'
  | 'published'
  | 'archived';

export type ArticleContentType = 'official_update' | 'etc_analysis';

export interface ArticleSourceRef {
  name: string;
  url: string;
  publicationDate?: string;
}

export interface ArticleRecord {
  id?: string;
  slug: string;
  category: ArticleCategory;
  status: ArticleStatus;
  contentType?: ArticleContentType;
  featured: boolean;
  pinnedToHome?: boolean;
  titleEn: string;
  titleAr: string;
  excerptEn?: string;
  excerptAr?: string;
  bodyEn?: string;
  bodyAr?: string;
  implicationsEn?: string;
  implicationsAr?: string;
  complianceNotesEn?: string;
  complianceNotesAr?: string;
  legislationRefEn?: string;
  legislationRefAr?: string;
  sourceName?: string;
  sourceUrl?: string;
  sourcePublicationDate?: string;
  effectiveDate?: string;
  additionalSources?: ArticleSourceRef[];
  authorName?: string;
  imageUrl?: string;
  relatedServices?: string[];
  relatedArticles?: string[];
  readingTimeMin?: number;
  needsAmendmentReview?: boolean;
  reviewFlagReason?: string;
  lastVerifiedAt?: string;
  publishedAt?: string;
  updatedAt: string;
}

export interface SiteContentVersion {
  versionId: string;
  savedAt: string;
  savedBy: string;
  valueEn: string;
  valueAr: string;
  imageUrl?: string;
}

export type SiteContentKey =
  | 'hero_kicker'
  | 'hero_headline'
  | 'hero_subheadline'
  | 'hero_image'
  | 'announcement_banner'
  | 'home_intro_title'
  | 'home_intro_body'
  | 'about_overview'
  | 'about_vision'
  | 'about_mission'
  | 'footer_description';

export interface SiteContentBlock {
  key: SiteContentKey;
  status: 'draft' | 'published';
  valueEn: string;
  valueAr: string;
  draftEn?: string;
  draftAr?: string;
  imageUrl?: string;
  draftImageUrl?: string;
  enabled?: boolean;
  updatedAt: string;
  updatedBy?: string;
  versions?: SiteContentVersion[];
}

export type InternalAccountRole = 'WEBSITE_OWNER';

export interface OwnerSession {
  username: string;
  displayName?: string;
  role: 'owner';
  accountRole: InternalAccountRole;
  authProvider: 'owner_password';
  mfaEnabled: boolean;
  token: string;
  expiresAt: string;
}

export interface InternalAccountSummary {
  username: string;
  displayName: string;
  role: InternalAccountRole | 'REVOKED_SECONDARY';
  configured: boolean;
  active: boolean;
  mfaEnabled: boolean;
  source: 'env' | 'claimed' | 'revoked' | 'unconfigured';
  updatedAt?: string;
  revokedAt?: string;
}

export type UnifiedRequestStatus =
  | 'new'
  | 'in_review'
  | 'proposal_sent'
  | 'responded'
  | 'completed'
  | 'closed';

export interface ClientRequestNote {
  id: string;
  author: string;
  text: string;
  createdAt: string;
}

export interface ClientRequestReply {
  id: string;
  idempotencyKey: string;
  to: string;
  subject: string;
  body: string;
  sentBy: string;
  status: EmailDeliveryStatus;
  providerMessageId?: string;
  lastError?: string;
  createdAt: string;
  updatedAt: string;
  deliveredAt?: string;
}

export interface ClientRequestAttachment {
  fileId: string;
  originalName: string;
  size?: number;
  deliveryMode?: 'attached' | 'secure_link';
}

export interface ClientRequestHistoryEvent {
  id: string;
  event: 'submitted' | 'status_changed' | 'note_added' | 'reply_sent' | 'reply_failed';
  actor: string;
  summary: string;
  createdAt: string;
}

export interface ClientRequestRecord {
  id: string;
  referenceId: string;
  requestType: 'rfp' | 'contact' | 'consultation' | 'career' | 'inquiry';
  status: UnifiedRequestStatus;
  customerName: string;
  companyName?: string;
  customerEmail: string;
  phoneNumber?: string;
  serviceTitle?: string;
  projectDetails: string;
  locale: Locale;
  attachments: ClientRequestAttachment[];
  notes: ClientRequestNote[];
  replies: ClientRequestReply[];
  history?: ClientRequestHistoryEvent[];
  notificationStatus?: EmailDeliveryStatus;
  notificationMessageId?: string;
  notificationJobId?: string;
  notificationLastError?: string;
  notificationAdminAlert?: boolean;
  createdAt: string;
  updatedAt: string;
}

export type EmploymentType = 'full_time' | 'part_time' | 'contract' | 'internship';

export interface JobOpeningRecord {
  id?: string;
  status: 'draft' | 'published' | 'closed';
  titleEn: string;
  titleAr: string;
  departmentEn?: string;
  departmentAr?: string;
  locationEn?: string;
  locationAr?: string;
  employmentType: EmploymentType;
  descriptionEn?: string;
  descriptionAr?: string;
  updatedAt: string;
}

export interface SiteSettings {
  brandName: string;
  legalName: string;
  legalNameAr?: string;
  ownerNameEn?: string;
  ownerNameAr?: string;
  ownerTitleEn?: string;
  ownerTitleAr?: string;
  primaryPhone?: string;
  secondaryPhone?: string;
  officialEmail: string;
  secondaryEmail?: string;
  officialWebsite?: string;
  phone?: string;
  officeAddressEn?: string;
  officeAddressAr?: string;
  logoUrl?: string;
  facebookUrl?: string;
  linkedInUrl?: string;
  establishedYear?: string;
  updatedAt: string;
}

export type EmailDeliveryStatus = 'pending' | 'queued' | 'sent' | 'delivered' | 'failed';

export interface EmailNotificationJob {
  id: string;
  referenceId: string;
  idempotencyKey: string;
  requestType: 'rfp' | 'contact' | 'consultation' | 'career' | 'inquiry';
  customerName: string;
  companyName?: string;
  customerEmail: string;
  phoneNumber?: string;
  serviceTitle?: string;
  projectDetails: string;
  locale: Locale;
  recipient: string;
  status: EmailDeliveryStatus;
  attempts: number;
  maxAttempts: number;
  providerMessageId?: string;
  lastError?: string;
  nextRetryAt?: string;
  secureFileLinks?: Array<{
    originalName: string;
    url: string;
    fileId?: string;
    size?: number;
    deliveryMode?: 'attached' | 'secure_link';
  }>;
  createdAt: string;
  updatedAt: string;
  deliveredAt?: string;
  adminAlertTriggered?: boolean;
  adminAlertAt?: string;
}

export interface EmailConfigStatus {
  resendConfigured: boolean;
  senderConfigured: boolean;
  replyToConfigured: boolean;
  webhookSecretConfigured: boolean;
  notificationRecipient: string;
  missing: string[];
}

export interface AuditLogRecord {
  id?: string;
  actorUid: string;
  actorEmail: string;
  action: string;
  targetType: string;
  targetId: string;
  summary: string;
  createdAt: string;
}
