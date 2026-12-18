/** PREVIEW ONLY — synthetic responses; do not use in production. */
import type { AdminReportCapabilities, AdminReportJobDetail, AdminReportJobSummary } from '../../src/types/marketplace';
import { createDefaultCommissionSettings } from '../../src/lib/commission';
import { createDefaultSiteCustomization } from '../../src/lib/site-customization';

const noop = async () => ({ ok: true });
const emptyPage = { items: [], total: 0, hasMore: false };

function jobSummary(id: string): AdminReportJobSummary {
  const now = new Date().toISOString();
  return {
    id,
    reportType: 'executive',
    format: 'pdf',
    status: 'ready',
    locale: 'ar',
    titleAr: 'تقرير تنفيذي (عينة)',
    titleEn: 'Executive sample',
    createdAt: now,
    updatedAt: now,
    expiresAt: null,
  };
}

export function getCsrfToken() { return 'preview-csrf-mock'; }

export const api = {
  adminAiAnalytics: async () => ({ snapshot: { metrics: [], periodLabelRiyadh: { start: '1', end: '2' }, unavailableMetrics: [] } }),
  adminAiBrief: async () => ({ brief: { version: 3, sectionsV2: [], sectionsAr: [], sectionsEn: [], titleAr: '', titleEn: '', generatedAtIso: '', riyadhDate: '', period: '7d', enrichedByProvider: false } }),
  adminAiListConversations: async () => ({ conversations: [{ id: 'c1', title: 'محادثة عينة', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), messageCount: 2 }] }),
  adminAiChat: async () => ({ reply: 'رد تجريبي من المعاينة.', provider: 'mock', usage: { dailyRemaining: 10, minuteRemaining: 5 }, structured: { version: 1, text: 'mock' }, conversationId: 'c1' }),
  adminAiGetConversation: async () => ({ conversation: { id: 'c1', title: 'عينة', createdAt: '', updatedAt: '', messageCount: 1, messages: [{ id: 'm1', role: 'user', content: 'مرحبا', createdAt: '' }] } }),
  adminAiDeleteConversation: async () => ({ deleted: true }),
  adminReportsCapabilities: async (): Promise<{ capabilities: AdminReportCapabilities }> => ({
    capabilities: { schemaVersion: '2.2', schedulingEnabled: false, maxActiveJobs: 30, formats: ['pdf', 'xlsx', 'csv'], reportTypes: [{ id: 'executive', titleAr: 'تنفيذي', titleEn: 'Executive', formats: ['pdf'] }] },
  }),
  adminReportsListJobs: async () => ({ jobs: [jobSummary('previewjob001')] }),
  adminReportsPreviewIntent: async () => ({ preview: { valid: true, issues: [], requiresConfirmation: true } }),
  adminReportsCreateJob: async (): Promise<{ job: AdminReportJobDetail }> => ({
    job: { ...jobSummary('previewjob002'), period: { preset: '7d' }, formatsAvailable: ['pdf'] },
  }),
  adminReportsDeleteJob: async () => ({ deleted: true }),
  adminReportsDownloadUrl: (id: string, format: string) => `#mock-download-${id}.${format}`,
  getAdminUsers: async () => ({ users: [{ id: 'u1', name: 'مربي عينة', phone: '0500000001', email: 'demo@mirbah.local', role: 'seller', status: 'active', createdAt: new Date().toISOString(), listingsCount: 2, verificationStatus: 'Verified' }], total: 1, hasMore: false }),
  getAdminSellers: async () => ({ sellers: [], total: 0, hasMore: false }),
  getAdminReports: async () => ({ reports: [{ id: 'r1', targetType: 'listing', reporterId: 'u2', reporterName: 'مبلّغ', listingId: 'l1', listingTitle: 'إعلان عينة', commentId: null, reason: 'spam', status: 'open', createdAt: new Date().toISOString() }], total: 1, hasMore: false }),
  getAdminComments: async () => ({ comments: [{ id: 'cm1', body: 'تعليق عينة', authorName: 'زائر', listingId: 'l1', listingTitle: 'إعلان', createdAt: new Date().toISOString(), reportCount: 0 }], total: 1 }),
  getAdminCommissions: async () => ({ records: [], summary: { pendingReview: 0, pendingPayment: 0, approved: 0, totalCommissionSar: 0 }, total: 0, hasMore: false }),
  getAdminInquiries: async () => ({ inquiries: [{ referenceId: 'inq1', name: 'عميل', email: 'a@b.local', subject: 'استفسار', status: 'new', createdAt: new Date().toISOString() }], total: 1, hasMore: false }),
  getAdminAuditLogs: async () => ({ auditLogs: [{ id: 'aud1', type: 'login', summary: 'تسجيل دخول', createdAt: new Date().toISOString(), actorId: 'admin', actorName: 'إداري' }], total: 1, hasMore: false }),
  createSubCategory: noop, updateSubCategory: noop, deleteSubCategory: noop, autoCategorizeListings: async () => ({ updated: 0 }),
  suspendUser: noop, reactivateUser: noop, changeUserRole: noop, reviewSellerVerification: noop, resolveReport: noop, deleteListingComment: noop,
  updateFaq: noop, createFaq: noop, deleteFaq: noop, adminUpdateListing: noop, adminDeleteListing: noop, updateAdminInquiry: noop,
  updateCommissionSettings: async () => ({ settings: createDefaultCommissionSettings() }),
  reviewCommissionRecord: noop, updateSiteCustomization: async () => ({ config: createDefaultSiteCustomization() }), resetSiteCustomization: async () => ({ config: createDefaultSiteCustomization() }),
  updateBreed: noop, deleteBreed: noop, updateIndicativePrice: noop, createIndicativePrice: noop, deleteIndicativePrice: noop,
};
