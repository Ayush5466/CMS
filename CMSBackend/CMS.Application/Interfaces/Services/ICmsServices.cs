using CMS.Application.DTOs.Auth;
using CMS.Application.DTOs.Dashboard;
using CMS.Application.DTOs.Media;
using CMS.Application.DTOs.Menus;
using CMS.Application.DTOs.Pages;
using CMS.Application.DTOs.Public;
using CMS.Application.DTOs.Sections;
using CMS.Application.DTOs.SectionTemplates;
using CMS.Application.DTOs.Settings;
using CMS.Application.DTOs.Versions;
using CMS.Domain.Enums;
using CMS.Shared.Common;

namespace CMS.Application.Interfaces.Services;

public interface IAuthService
{
    Task<LoginResponse> LoginAsync(LoginRequest request, CancellationToken cancellationToken = default);
    Task<AuthUserDto> GetCurrentUserAsync(Guid userId, CancellationToken cancellationToken = default);
}

public interface IPageService
{
    Task<PageDetailDto> CreateAsync(CreatePageRequest request, CancellationToken cancellationToken = default);
    Task<PageDetailDto> UpdateAsync(Guid id, UpdatePageRequest request, CancellationToken cancellationToken = default);
    Task DeleteAsync(Guid id, CancellationToken cancellationToken = default);
    Task<PageDetailDto> GetByIdAsync(Guid id, CancellationToken cancellationToken = default);
    Task<PageDetailDto> GetBySlugAsync(string slug, CancellationToken cancellationToken = default);
    Task<PagedResult<PageSummaryDto>> GetAllAsync(PaginationRequest request, PageStatus? status = null, CancellationToken cancellationToken = default);
    Task<SlugAvailabilityDto> CheckSlugAvailabilityAsync(string slug, Guid? excludePageId = null, CancellationToken cancellationToken = default);
    Task<PageDetailDto> SaveDraftAsync(Guid id, SaveDraftRequest request, CancellationToken cancellationToken = default);
    Task<PageDetailDto> PublishAsync(Guid id, PublishPageRequest? request = null, CancellationToken cancellationToken = default);
    Task<PageDetailDto> UnpublishAsync(Guid id, PublishPageRequest? request = null, CancellationToken cancellationToken = default);
    Task<PageDetailDto> DuplicateAsync(Guid id, CancellationToken cancellationToken = default);
}

public interface ISectionService
{
    Task<IReadOnlyList<SectionTypeDto>> GetSectionTypesAsync(CancellationToken cancellationToken = default);
    Task<IReadOnlyList<SectionDto>> GetByPageIdAsync(Guid pageId, CancellationToken cancellationToken = default);
    Task<SectionDto> AddSectionAsync(CreateSectionRequest request, CancellationToken cancellationToken = default);
    Task<SectionDto> UpdateSectionAsync(Guid id, UpdateSectionRequest request, CancellationToken cancellationToken = default);
    Task DeleteSectionAsync(Guid id, CancellationToken cancellationToken = default);
    Task<SectionDto> DuplicateSectionAsync(Guid id, CancellationToken cancellationToken = default);
    Task<IReadOnlyList<SectionDto>> ReorderSectionsAsync(ReorderSectionsRequest request, CancellationToken cancellationToken = default);
    Task<SectionDto> ToggleVisibilityAsync(Guid id, bool isVisible, CancellationToken cancellationToken = default);
}

public interface ISectionTemplateService
{
    Task<IReadOnlyList<SectionTemplateDto>> GetTemplatesAsync(string? sectionType = null, string? category = null, CancellationToken cancellationToken = default);
    Task<SectionTemplateDto> GetByIdAsync(Guid id, CancellationToken cancellationToken = default);
    Task<SectionTemplateDto> CreateAsync(CreateSectionTemplateRequest request, CancellationToken cancellationToken = default);
    Task<SectionTemplateDto> UpdateAsync(Guid id, UpdateSectionTemplateRequest request, CancellationToken cancellationToken = default);
    Task<SectionTemplateDto> SaveFromSectionAsync(SaveSectionAsTemplateRequest request, CancellationToken cancellationToken = default);
    Task DeleteAsync(Guid id, CancellationToken cancellationToken = default);
}

public interface IMediaService
{
    Task<MediaDto> UploadAsync(MediaUploadCommand command, CancellationToken cancellationToken = default);
    Task<PagedResult<MediaDto>> GetLibraryAsync(PaginationRequest request, MediaType? mediaType = null, CancellationToken cancellationToken = default);
    Task<MediaDto> GetByIdAsync(Guid id, CancellationToken cancellationToken = default);
    Task<MediaDto> UpdateMetadataAsync(Guid id, UpdateMediaMetadataRequest request, CancellationToken cancellationToken = default);
    Task DeleteAsync(Guid id, CancellationToken cancellationToken = default);
}

public interface IMenuService
{
    Task<IReadOnlyList<MenuDto>> GetAllMenusAsync(CancellationToken cancellationToken = default);
    Task<MenuDto> GetByIdAsync(Guid id, CancellationToken cancellationToken = default);
    Task<MenuDto> CreateMenuAsync(CreateMenuRequest request, CancellationToken cancellationToken = default);
    Task<MenuDto> UpdateMenuAsync(Guid id, UpdateMenuRequest request, CancellationToken cancellationToken = default);
    Task DeleteMenuAsync(Guid id, CancellationToken cancellationToken = default);
    Task<MenuItemDto> AddMenuItemAsync(CreateMenuItemRequest request, CancellationToken cancellationToken = default);
    Task<MenuItemDto> UpdateMenuItemAsync(Guid itemId, UpdateMenuItemRequest request, CancellationToken cancellationToken = default);
    Task DeleteMenuItemAsync(Guid itemId, CancellationToken cancellationToken = default);
    Task<MenuDto> ReorderMenuItemsAsync(ReorderMenuItemsRequest request, CancellationToken cancellationToken = default);
}

public interface IGlobalSettingService
{
    Task<GlobalSettingDto> GetAsync(CancellationToken cancellationToken = default);
    Task<GlobalSettingDto> UpdateAsync(UpdateGlobalSettingRequest request, CancellationToken cancellationToken = default);
}

public interface IPageVersionService
{
    Task<IReadOnlyList<PageVersionDto>> GetVersionHistoryAsync(Guid pageId, CancellationToken cancellationToken = default);
    Task<PageVersionDto> CreateVersionSnapshotAsync(Guid pageId, string? changeNote = null, CancellationToken cancellationToken = default);
    Task<PageDetailDto> RestoreVersionAsync(Guid pageId, int versionNumber, CancellationToken cancellationToken = default);
    Task<PageVersionComparisonDto> CompareVersionsAsync(Guid pageId, int sourceVersionNumber, int targetVersionNumber, CancellationToken cancellationToken = default);
    Task<IReadOnlyList<PagePublishHistoryDto>> GetPublishHistoryAsync(Guid pageId, CancellationToken cancellationToken = default);
}

public interface IPublicCmsService
{
    Task<PublicPageResponseDto> GetPublishedPageBySlugAsync(string slug, CancellationToken cancellationToken = default);
    Task<PublicSiteBootstrapDto> GetSiteBootstrapAsync(CancellationToken cancellationToken = default);
}

public interface IDashboardService
{
    Task<DashboardSummaryDto> GetSummaryAsync(CancellationToken cancellationToken = default);
}
