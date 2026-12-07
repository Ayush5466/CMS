export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  errors: string[];
  statusCode: number;
  timestamp: string;
  traceId?: string;
}

export interface PagedResult<T> {
  items: T[];
  totalCount: number;
  pageNumber: number;
  pageSize: number;
  totalPages: number;
  hasPreviousPage: boolean;
  hasNextPage: boolean;
}

export type PageStatus = 'Draft' | 'Published' | 'Archived';
export type MediaType = 'Image' | 'Video' | 'Document';
export type MenuLocation = 'Header' | 'Footer' | 'Sidebar' | 'Custom';
export type PublishAction = 'Published' | 'Unpublished' | 'Restored';
export type PreviewViewport = 'desktop' | 'tablet' | 'mobile';

export interface AuthUser {
  id: string;
  username: string;
  email: string;
  fullName: string;
  role: string;
  lastLoginAt?: string;
}

export interface LoginResponse {
  accessToken: string;
  expiresAt: string;
  user: AuthUser;
}

export interface SectionStyleConfig {
  backgroundType?: 'solid' | 'gradient' | 'image' | 'video';
  backgroundColor?: string;
  gradientFrom?: string;
  gradientTo?: string;
  gradientAngle?: number;
  backgroundImageUrl?: string;
  backgroundVideoUrl?: string;
  overlayColor?: string;
  overlayOpacity?: number;
  fontFamily?: string;
  fontSize?: string;
  textColor?: string;
  headingColor?: string;
  paddingTop?: string;
  paddingBottom?: string;
  paddingLeft?: string;
  paddingRight?: string;
  marginTop?: string;
  marginBottom?: string;
  maxWidth?: string;
  minHeight?: string;
  borderRadius?: string;
  boxShadow?: string;
  textAlign?: 'left' | 'center' | 'right';
}

export interface SectionAnimationConfig {
  entranceAnimation?: 'none' | 'fade-up' | 'fade-down' | 'fade-left' | 'fade-right' | 'zoom-in' | 'slide-up';
  hoverAnimation?: 'none' | 'lift' | 'glow' | 'scale';
  durationMs?: number;
  delayMs?: number;
}

export interface DeviceResponsiveSettings {
  columns?: number;
  hidden?: boolean;
  paddingScale?: number;
  fontSizeScale?: number;
}

export interface SectionResponsiveConfig {
  desktop?: DeviceResponsiveSettings;
  tablet?: DeviceResponsiveSettings;
  mobile?: DeviceResponsiveSettings;
}

export interface SectionDto {
  id: string;
  pageId: string;
  sectionTypeId?: string;
  templateId?: string;
  sectionType: string;
  sectionName: string;
  sectionOrder: number;
  sectionContentJson: string;
  sectionStyleJson: string;
  animationJson: string;
  responsiveJson: string;
  isVisible: boolean;
  isActive: boolean;
  createdAt: string;
  updatedAt?: string;
}

export interface SectionTypeDto {
  id: string;
  typeKey: string;
  displayName: string;
  description?: string;
  category: string;
  icon?: string;
  defaultContentJson: string;
  defaultStyleJson: string;
  defaultAnimationJson: string;
  defaultResponsiveJson: string;
  schemaJson: string;
  sortOrder: number;
}

export interface SectionTemplateDto {
  id: string;
  sectionTypeId: string;
  sectionTypeKey: string;
  name: string;
  description?: string;
  category: string;
  thumbnailUrl?: string;
  contentJson: string;
  styleJson: string;
  animationJson: string;
  responsiveJson: string;
  isSystemTemplate: boolean;
  isActive: boolean;
  createdAt: string;
  updatedAt?: string;
  usageCount?: number;
}

export interface CreateSectionTemplateRequest {
  sectionTypeKey: string;
  name: string;
  description?: string;
  category: string;
  thumbnailUrl?: string;
  contentJson: string;
  styleJson: string;
  animationJson: string;
  responsiveJson: string;
  isActive: boolean;
}

export type UpdateSectionTemplateRequest = CreateSectionTemplateRequest;

export interface PageSummaryDto {
  id: string;
  pageName: string;
  slug: string;
  pageTitle: string;
  status: PageStatus;
  isPublished: boolean;
  publishedAt?: string;
  currentVersionNumber: number;
  sectionCount: number;
  isActive: boolean;
  createdAt: string;
  updatedAt?: string;
  createdBy?: string;
  updatedBy?: string;
}

export interface PageDetailDto extends PageSummaryDto {
  metaTitle?: string;
  metaDescription?: string;
  metaKeywords?: string;
  ogImageUrl?: string;
  showHeader: boolean;
  showFooter: boolean;
  sections: SectionDto[];
}

export interface MediaDto {
  id: string;
  fileName: string;
  storedFileName: string;
  fileExtension: string;
  mimeType: string;
  fileSizeBytes: number;
  mediaType: MediaType;
  storageProvider: string;
  publicUrl: string;
  altText?: string;
  title?: string;
  tags?: string;
  createdAt: string;
  createdBy?: string;
  isInUse: boolean;
}

export interface MenuItemDto {
  id: string;
  menuId: string;
  parentId?: string | null;
  label: string;
  url?: string | null;
  pageSlug?: string | null;
  target: '_self' | '_blank';
  icon?: string | null;
  description?: string | null;
  columnGroup?: string | null;
  isMegaMenu: boolean;
  sortOrder: number;
  isActive: boolean;
  children: MenuItemDto[];
}

export interface MenuDto {
  id: string;
  name: string;
  code: string;
  location: MenuLocation;
  description?: string;
  isActive: boolean;
  items: MenuItemDto[];
}

export interface GlobalSettingDto {
  id: string;
  websiteName: string;
  tagline?: string;
  logoMediaId?: string;
  logoUrl?: string;
  faviconMediaId?: string;
  faviconUrl?: string;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  defaultFont: string;
  topAnnouncementText?: string;
  headerSettingsJson: string;
  footerSettingsJson: string;
  socialLinksJson: string;
  contactInfoJson: string;
  defaultSeoJson: string;
  updatedAt?: string;
}

export interface PageVersionDto {
  id: string;
  pageId: string;
  versionNumber: number;
  pageName: string;
  slug: string;
  pageTitle: string;
  metaTitle?: string;
  metaDescription?: string;
  metaKeywords?: string;
  status: PageStatus;
  sectionsSnapshotJson: string;
  changeNote?: string;
  createdAt: string;
  createdBy?: string;
}

export interface SectionDiffDto {
  sectionName: string;
  sectionType: string;
  changeType: 'Added' | 'Removed' | 'Modified' | 'Unchanged';
  sourceSummary?: string;
  targetSummary?: string;
}

export interface PageVersionComparisonDto {
  sourceVersion: PageVersionDto;
  targetVersion: PageVersionDto;
  metadataDifferences: string[];
  sourceSectionCount: number;
  targetSectionCount: number;
  sectionDiffs: SectionDiffDto[];
}

export interface PagePublishHistoryDto {
  id: string;
  pageId: string;
  pageName?: string;
  slug?: string;
  versionNumber: number;
  action: PublishAction;
  performedBy: string;
  actionAt: string;
  notes?: string;
  snapshotSummaryJson: string;
}

export interface PublicSectionDto {
  id: string;
  sectionType: string;
  sectionName: string;
  sectionOrder: number;
  sectionContentJson: string;
  sectionStyleJson: string;
  animationJson: string;
  responsiveJson: string;
}

export interface PublicPageResponseDto {
  id: string;
  pageName: string;
  slug: string;
  pageTitle: string;
  seo: {
    metaTitle?: string;
    metaDescription?: string;
    metaKeywords?: string;
    ogImageUrl?: string;
  };
  publishedAt?: string;
  showHeader: boolean;
  showFooter: boolean;
  sections: PublicSectionDto[];
  menus: MenuDto[];
  globalSettings?: GlobalSettingDto;
}

export interface PublicSiteBootstrapDto {
  globalSettings?: GlobalSettingDto;
  menus: MenuDto[];
  publishedPages: { pageName: string; slug: string; pageTitle: string }[];
}

export interface DashboardSummaryDto {
  totalPages: number;
  publishedPages: number;
  draftPages: number;
  totalSections: number;
  totalTemplates: number;
  totalMediaFiles: number;
  totalMenus: number;
  recentPages: PageSummaryDto[];
  recentPublishActivities: PagePublishHistoryDto[];
}
