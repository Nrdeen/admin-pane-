import type { AdminOverviewStats, AdminSection, Breed, Category, Listing, Region, User } from '../../src/types/marketplace';
import { createDefaultCommissionSettings } from '../../src/lib/commission';
import type { CommissionAdminSummary, CommissionRecord } from '../../src/lib/commission';
import type { FAQ, IndicativePrice, SellerProfile, AdminReportItem, AdminUserSummary, AdminInquiryItem, AuditLog } from '../../src/types/marketplace';

export const PREVIEW_SECTIONS: AdminSection[] = ["overview","listings","catalog","users","verification","moderation","commissions","content","design","inquiries","audit","ai-command","intelligent-reports"];

const now = new Date().toISOString();

export const previewUser: User = {
  id: 'usr_preview_admin',
  phone: '0593000000',
  email: 'admin.preview@mirbah.local',
  name: 'مسؤول المعاينة',
  role: 'admin',
  status: 'active',
  createdAt: now,
};

export const previewOverview: AdminOverviewStats = {
  totalUsers: 1280,
  activeUsers: 1200,
  suspendedUsers: 12,
  totalSellers: 340,
  verifiedSellers: 210,
  pendingSellers: 18,
  totalListings: 890,
  publishedListings: 620,
  pendingListings: 45,
  soldListings: 120,
  openReports: 7,
  totalComments: 430,
};

export const previewListings: Listing[] = [
  {
    id: 'lst_preview_1',
    title: 'خروف نعيمي — عينة تصميم',
    description: 'وصف تجريبي للمعاينة فقط.',
    priceSar: 2500,
    categoryId: 'cat_sheep',
    breedId: 'br_naimi',
    regionId: 'riyadh',
    sex: 'ذكر',
    status: 'Pending',
    sellerId: 'usr_seller_1',
    sellerName: 'مربي عينة',
    createdAt: now,
    updatedAt: now,
    media: [],
    viewsCount: 12,
    isFeatured: false,
  } as Listing,
];

export const previewCategories: Category[] = [
  { id: 'cat_sheep', nameAr: 'أغنام', nameEn: 'Sheep', slug: 'sheep', sortOrder: 1, parentId: null },
];
export const previewBreeds: Breed[] = [
  { id: 'br_naimi', categoryId: 'cat_sheep', nameAr: 'نعيمي', nameEn: 'Naimi', slug: 'naimi' },
];
export const previewRegions: Region[] = [{ id: 'riyadh', nameAr: 'الرياض', nameEn: 'Riyadh' }];
export const previewSellers: SellerProfile[] = [];
export const previewUsers: AdminUserSummary[] = [];
export const previewReports: AdminReportItem[] = [];
export const previewInquiries: AdminInquiryItem[] = [];
export const previewCommissions: CommissionRecord[] = [];
export const previewCommissionSummary: CommissionAdminSummary = {
  pendingReview: 2,
  pendingPayment: 4,
  approved: 10,
  totalCommissionSar: 1500,
  settings: createDefaultCommissionSettings(),
};
export const previewAudit: AuditLog[] = [];
export const previewFaqs: FAQ[] = [{ id: 'f1', questionAr: 'سؤال؟', answerAr: 'جواب.', questionEn: 'Q?', answerEn: 'A.', sortOrder: 1 }];
export const previewPrices: IndicativePrice[] = [];
