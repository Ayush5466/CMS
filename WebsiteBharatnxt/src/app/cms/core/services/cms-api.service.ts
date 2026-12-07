import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpEvent, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import {
  ApiResponse,
  CreateSectionTemplateRequest,
  DashboardSummaryDto,
  GlobalSettingDto,
  MediaDto,
  MediaType,
  MenuDto,
  MenuItemDto,
  MenuLocation,
  PageDetailDto,
  PagePublishHistoryDto,
  PageStatus,
  PageSummaryDto,
  PageVersionComparisonDto,
  PageVersionDto,
  PagedResult,
  PublicPageResponseDto,
  PublicSiteBootstrapDto,
  SectionDto,
  SectionTemplateDto,
  SectionTypeDto,
  UpdateSectionTemplateRequest
} from '../models/cms.models';

@Injectable({ providedIn: 'root' })
export class CmsApiService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = environment.apiBaseUrl;

  // Dashboard
  getDashboardSummary(): Observable<ApiResponse<DashboardSummaryDto>> {
    return this.http.get<ApiResponse<DashboardSummaryDto>>(`${this.baseUrl}/dashboard/summary`);
  }

  // Public APIs
  getPublicPage(slug: string): Observable<ApiResponse<PublicPageResponseDto>> {
    return this.http.get<ApiResponse<PublicPageResponseDto>>(`${this.baseUrl}/public/pages/${encodeURIComponent(slug)}`);
  }

  getPublicBootstrap(): Observable<ApiResponse<PublicSiteBootstrapDto>> {
    return this.http.get<ApiResponse<PublicSiteBootstrapDto>>(`${this.baseUrl}/public/bootstrap`);
  }

  // Pages
  getPages(params: { pageNumber?: number; pageSize?: number; searchTerm?: string; status?: PageStatus | '' }): Observable<ApiResponse<PagedResult<PageSummaryDto>>> {
    let httpParams = new HttpParams();
    if (params.pageNumber) httpParams = httpParams.set('pageNumber', params.pageNumber);
    if (params.pageSize) httpParams = httpParams.set('pageSize', params.pageSize);
    if (params.searchTerm) httpParams = httpParams.set('searchTerm', params.searchTerm);
    if (params.status) httpParams = httpParams.set('status', params.status);
    return this.http.get<ApiResponse<PagedResult<PageSummaryDto>>>(`${this.baseUrl}/pages`, { params: httpParams });
  }

  getPageById(id: string): Observable<ApiResponse<PageDetailDto>> {
    return this.http.get<ApiResponse<PageDetailDto>>(`${this.baseUrl}/pages/${id}`);
  }

  checkSlug(slug: string, excludePageId?: string): Observable<ApiResponse<{ slug: string; normalizedSlug: string; isAvailable: boolean }>> {
    let params = new HttpParams().set('slug', slug);
    if (excludePageId) params = params.set('excludePageId', excludePageId);
    return this.http.get<ApiResponse<{ slug: string; normalizedSlug: string; isAvailable: boolean }>>(`${this.baseUrl}/pages/check-slug`, { params });
  }

  createPage(payload: {
    pageName: string;
    slug: string;
    pageTitle: string;
    metaTitle?: string;
    metaDescription?: string;
    metaKeywords?: string;
    showHeader?: boolean;
    showFooter?: boolean;
  }): Observable<ApiResponse<PageDetailDto>> {
    return this.http.post<ApiResponse<PageDetailDto>>(`${this.baseUrl}/pages`, payload);
  }

  updatePage(id: string, payload: Partial<PageDetailDto>): Observable<ApiResponse<PageDetailDto>> {
    return this.http.put<ApiResponse<PageDetailDto>>(`${this.baseUrl}/pages/${id}`, payload);
  }

  deletePage(id: string): Observable<ApiResponse<unknown>> {
    return this.http.delete<ApiResponse<unknown>>(`${this.baseUrl}/pages/${id}`);
  }

  saveDraft(id: string, payload: unknown): Observable<ApiResponse<PageDetailDto>> {
    return this.http.post<ApiResponse<PageDetailDto>>(`${this.baseUrl}/pages/${id}/draft`, payload);
  }

  publishPage(id: string, notes?: string): Observable<ApiResponse<PageDetailDto>> {
    return this.http.post<ApiResponse<PageDetailDto>>(`${this.baseUrl}/pages/${id}/publish`, { notes });
  }

  unpublishPage(id: string, notes?: string): Observable<ApiResponse<PageDetailDto>> {
    return this.http.post<ApiResponse<PageDetailDto>>(`${this.baseUrl}/pages/${id}/unpublish`, { notes });
  }

  duplicatePage(id: string): Observable<ApiResponse<PageDetailDto>> {
    return this.http.post<ApiResponse<PageDetailDto>>(`${this.baseUrl}/pages/${id}/duplicate`, {});
  }

  // Sections
  getSectionTypes(): Observable<ApiResponse<SectionTypeDto[]>> {
    return this.http.get<ApiResponse<SectionTypeDto[]>>(`${this.baseUrl}/sections/types`);
  }

  getSectionsByPage(pageId: string): Observable<ApiResponse<SectionDto[]>> {
    return this.http.get<ApiResponse<SectionDto[]>>(`${this.baseUrl}/sections/by-page/${pageId}`);
  }

  addSection(payload: {
    pageId: string;
    templateId?: string;
    sectionType: string;
    sectionName: string;
    sectionOrder?: number;
    sectionContentJson?: string;
    sectionStyleJson?: string;
    animationJson?: string;
    responsiveJson?: string;
    isVisible?: boolean;
  }): Observable<ApiResponse<SectionDto>> {
    return this.http.post<ApiResponse<SectionDto>>(`${this.baseUrl}/sections`, payload);
  }

  updateSection(id: string, payload: {
    sectionName: string;
    sectionOrder?: number;
    sectionContentJson: string;
    sectionStyleJson: string;
    animationJson: string;
    responsiveJson: string;
    isVisible: boolean;
  }): Observable<ApiResponse<SectionDto>> {
    return this.http.put<ApiResponse<SectionDto>>(`${this.baseUrl}/sections/${id}`, payload);
  }

  deleteSection(id: string): Observable<ApiResponse<unknown>> {
    return this.http.delete<ApiResponse<unknown>>(`${this.baseUrl}/sections/${id}`);
  }

  duplicateSection(id: string): Observable<ApiResponse<SectionDto>> {
    return this.http.post<ApiResponse<SectionDto>>(`${this.baseUrl}/sections/${id}/duplicate`, {});
  }

  reorderSections(pageId: string, items: { sectionId: string; sectionOrder: number }[]): Observable<ApiResponse<SectionDto[]>> {
    return this.http.put<ApiResponse<SectionDto[]>>(`${this.baseUrl}/sections/reorder`, { pageId, items });
  }

  toggleSectionVisibility(id: string, isVisible: boolean): Observable<ApiResponse<SectionDto>> {
    return this.http.patch<ApiResponse<SectionDto>>(`${this.baseUrl}/sections/${id}/visibility`, { isVisible });
  }

  // Templates
  getTemplates(sectionType?: string, category?: string): Observable<ApiResponse<SectionTemplateDto[]>> {
    let params = new HttpParams();
    if (sectionType) params = params.set('sectionType', sectionType);
    if (category) params = params.set('category', category);
    return this.http.get<ApiResponse<SectionTemplateDto[]>>(`${this.baseUrl}/section-templates`, { params });
  }

  getTemplateById(id: string): Observable<ApiResponse<SectionTemplateDto>> {
    return this.http.get<ApiResponse<SectionTemplateDto>>(`${this.baseUrl}/section-templates/${id}`);
  }

  createTemplate(payload: CreateSectionTemplateRequest): Observable<ApiResponse<SectionTemplateDto>> {
    return this.http.post<ApiResponse<SectionTemplateDto>>(`${this.baseUrl}/section-templates`, payload);
  }

  updateTemplate(id: string, payload: UpdateSectionTemplateRequest): Observable<ApiResponse<SectionTemplateDto>> {
    return this.http.put<ApiResponse<SectionTemplateDto>>(`${this.baseUrl}/section-templates/${id}`, payload);
  }

  saveSectionAsTemplate(payload: { sectionId: string; name: string; description?: string; category: string }): Observable<ApiResponse<SectionTemplateDto>> {
    return this.http.post<ApiResponse<SectionTemplateDto>>(`${this.baseUrl}/section-templates/save-from-section`, payload);
  }

  deleteTemplate(id: string): Observable<ApiResponse<unknown>> {
    return this.http.delete<ApiResponse<unknown>>(`${this.baseUrl}/section-templates/${id}`);
  }

  // Media
  getMediaLibrary(params: { pageNumber?: number; pageSize?: number; searchTerm?: string; mediaType?: MediaType | '' }): Observable<ApiResponse<PagedResult<MediaDto>>> {
    let httpParams = new HttpParams();
    if (params.pageNumber) httpParams = httpParams.set('pageNumber', params.pageNumber);
    if (params.pageSize) httpParams = httpParams.set('pageSize', params.pageSize);
    if (params.searchTerm) httpParams = httpParams.set('searchTerm', params.searchTerm);
    if (params.mediaType) httpParams = httpParams.set('mediaType', params.mediaType);
    return this.http.get<ApiResponse<PagedResult<MediaDto>>>(`${this.baseUrl}/media`, { params: httpParams });
  }

  uploadMedia(file: File, meta?: { altText?: string; title?: string; tags?: string }): Observable<ApiResponse<MediaDto>> {
    const formData = new FormData();
    formData.append('file', file);
    if (meta?.altText) formData.append('altText', meta.altText);
    if (meta?.title) formData.append('title', meta.title);
    if (meta?.tags) formData.append('tags', meta.tags);
    return this.http.post<ApiResponse<MediaDto>>(`${this.baseUrl}/media/upload`, formData);
  }

  uploadMediaWithProgress(file: File, meta?: { altText?: string; title?: string; tags?: string }): Observable<HttpEvent<ApiResponse<MediaDto>>> {
    const formData = new FormData();
    formData.append('file', file);
    if (meta?.altText) formData.append('altText', meta.altText);
    if (meta?.title) formData.append('title', meta.title);
    if (meta?.tags) formData.append('tags', meta.tags);
    return this.http.post<ApiResponse<MediaDto>>(`${this.baseUrl}/media/upload`, formData, {
      reportProgress: true,
      observe: 'events'
    });
  }

  deleteMedia(id: string): Observable<ApiResponse<unknown>> {
    return this.http.delete<ApiResponse<unknown>>(`${this.baseUrl}/media/${id}`);
  }

  // Menus
  getMenus(): Observable<ApiResponse<MenuDto[]>> {
    return this.http.get<ApiResponse<MenuDto[]>>(`${this.baseUrl}/menus`);
  }

  createMenu(payload: { name: string; code: string; location: MenuLocation; description?: string }): Observable<ApiResponse<MenuDto>> {
    return this.http.post<ApiResponse<MenuDto>>(`${this.baseUrl}/menus`, payload);
  }

  updateMenu(id: string, payload: { name: string; code: string; location: MenuLocation; description?: string; isActive: boolean }): Observable<ApiResponse<MenuDto>> {
    return this.http.put<ApiResponse<MenuDto>>(`${this.baseUrl}/menus/${id}`, payload);
  }

  deleteMenu(id: string): Observable<ApiResponse<unknown>> {
    return this.http.delete<ApiResponse<unknown>>(`${this.baseUrl}/menus/${id}`);
  }

  addMenuItem(payload: Partial<MenuItemDto> & { menuId: string; label: string }): Observable<ApiResponse<MenuItemDto>> {
    return this.http.post<ApiResponse<MenuItemDto>>(`${this.baseUrl}/menus/items`, payload);
  }

  updateMenuItem(itemId: string, payload: Partial<MenuItemDto> & { label: string }): Observable<ApiResponse<MenuItemDto>> {
    return this.http.put<ApiResponse<MenuItemDto>>(`${this.baseUrl}/menus/items/${itemId}`, payload);
  }

  deleteMenuItem(itemId: string): Observable<ApiResponse<unknown>> {
    return this.http.delete<ApiResponse<unknown>>(`${this.baseUrl}/menus/items/${itemId}`);
  }

  reorderMenuItems(menuId: string, items: { menuItemId: string; parentId?: string | null; sortOrder: number }[]): Observable<ApiResponse<MenuDto>> {
    return this.http.put<ApiResponse<MenuDto>>(`${this.baseUrl}/menus/items/reorder`, { menuId, items });
  }

  // Global Settings
  getGlobalSettings(): Observable<ApiResponse<GlobalSettingDto>> {
    return this.http.get<ApiResponse<GlobalSettingDto>>(`${this.baseUrl}/settings`);
  }

  updateGlobalSettings(payload: Partial<GlobalSettingDto>): Observable<ApiResponse<GlobalSettingDto>> {
    return this.http.put<ApiResponse<GlobalSettingDto>>(`${this.baseUrl}/settings`, payload);
  }

  // Versions & History
  getPageVersions(pageId: string): Observable<ApiResponse<PageVersionDto[]>> {
    return this.http.get<ApiResponse<PageVersionDto[]>>(`${this.baseUrl}/pages/${pageId}/versions`);
  }

  createPageVersion(pageId: string, changeNote?: string): Observable<ApiResponse<PageVersionDto>> {
    return this.http.post<ApiResponse<PageVersionDto>>(`${this.baseUrl}/pages/${pageId}/versions`, { changeNote });
  }

  restorePageVersion(pageId: string, versionNumber: number): Observable<ApiResponse<PageDetailDto>> {
    return this.http.post<ApiResponse<PageDetailDto>>(`${this.baseUrl}/pages/${pageId}/versions/${versionNumber}/restore`, {});
  }

  comparePageVersions(pageId: string, sourceVersion: number, targetVersion: number): Observable<ApiResponse<PageVersionComparisonDto>> {
    const params = new HttpParams()
      .set('sourceVersion', sourceVersion)
      .set('targetVersion', targetVersion);
    return this.http.get<ApiResponse<PageVersionComparisonDto>>(`${this.baseUrl}/pages/${pageId}/versions/compare`, { params });
  }

  getPublishHistory(pageId: string): Observable<ApiResponse<PagePublishHistoryDto[]>> {
    return this.http.get<ApiResponse<PagePublishHistoryDto[]>>(`${this.baseUrl}/pages/${pageId}/publish-history`);
  }
}
