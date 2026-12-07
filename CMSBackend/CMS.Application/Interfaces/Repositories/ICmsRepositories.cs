using CMS.Domain.Entities;
using CMS.Domain.Enums;
using CMS.Shared.Common;

namespace CMS.Application.Interfaces.Repositories;

public interface IPageRepository : IGenericRepository<CmsPage>
{
    Task<CmsPage?> GetByIdWithSectionsAsync(Guid id, CancellationToken cancellationToken = default);
    Task<CmsPage?> GetBySlugAsync(string slug, bool publishedOnly = false, CancellationToken cancellationToken = default);
    Task<bool> IsSlugAvailableAsync(string slug, Guid? excludePageId = null, CancellationToken cancellationToken = default);
    Task<PagedResult<CmsPage>> GetPagedAsync(PaginationRequest request, PageStatus? status = null, CancellationToken cancellationToken = default);
}

public interface ISectionRepository : IGenericRepository<CmsSection>
{
    Task<IReadOnlyList<CmsSection>> GetByPageIdOrderedAsync(Guid pageId, bool visibleOnly = false, CancellationToken cancellationToken = default);
    Task<int> GetMaxOrderAsync(Guid pageId, CancellationToken cancellationToken = default);
}

public interface ISectionTypeRepository : IGenericRepository<CmsSectionType>
{
    Task<CmsSectionType?> GetByTypeKeyAsync(string typeKey, CancellationToken cancellationToken = default);
    Task<IReadOnlyList<CmsSectionType>> GetAllOrderedAsync(CancellationToken cancellationToken = default);
}

public interface ISectionTemplateRepository : IGenericRepository<CmsSectionTemplate>
{
    Task<IReadOnlyList<CmsSectionTemplate>> GetBySectionTypeAsync(string? sectionTypeKey = null, string? category = null, CancellationToken cancellationToken = default);
    Task<Dictionary<Guid, int>> GetUsageCountsAsync(CancellationToken cancellationToken = default);
    Task<int> GetUsageCountAsync(Guid templateId, CancellationToken cancellationToken = default);
}

public interface IMediaRepository : IGenericRepository<CmsMedia>
{
    Task<PagedResult<CmsMedia>> GetPagedAsync(PaginationRequest request, MediaType? mediaType = null, CancellationToken cancellationToken = default);
}

public interface IMenuRepository : IGenericRepository<CmsMenu>
{
    Task<CmsMenu?> GetByIdWithItemsAsync(Guid id, CancellationToken cancellationToken = default);
    Task<CmsMenu?> GetByCodeWithItemsAsync(string code, CancellationToken cancellationToken = default);
    Task<IReadOnlyList<CmsMenu>> GetAllWithItemsAsync(bool activeOnly = false, CancellationToken cancellationToken = default);
    Task<bool> IsCodeAvailableAsync(string code, Guid? excludeMenuId = null, CancellationToken cancellationToken = default);
}

public interface IMenuItemRepository : IGenericRepository<CmsMenuItem>
{
    Task<IReadOnlyList<CmsMenuItem>> GetByMenuIdOrderedAsync(Guid menuId, CancellationToken cancellationToken = default);
}

public interface IGlobalSettingRepository : IGenericRepository<CmsGlobalSetting>
{
    Task<CmsGlobalSetting?> GetPrimarySettingAsync(CancellationToken cancellationToken = default);
}

public interface IPageVersionRepository : IGenericRepository<CmsPageVersion>
{
    Task<IReadOnlyList<CmsPageVersion>> GetByPageIdOrderedAsync(Guid pageId, CancellationToken cancellationToken = default);
    Task<CmsPageVersion?> GetByPageAndVersionAsync(Guid pageId, int versionNumber, CancellationToken cancellationToken = default);
}

public interface IPagePublishHistoryRepository : IGenericRepository<CmsPagePublishHistory>
{
    Task<IReadOnlyList<CmsPagePublishHistory>> GetByPageIdOrderedAsync(Guid pageId, CancellationToken cancellationToken = default);
    Task<IReadOnlyList<CmsPagePublishHistory>> GetRecentAsync(int count = 15, CancellationToken cancellationToken = default);
}

public interface IUserRepository : IGenericRepository<CmsUser>
{
    Task<CmsUser?> GetByUsernameOrEmailAsync(string identifier, CancellationToken cancellationToken = default);
}

public interface IUnitOfWork : IDisposable
{
    IPageRepository Pages { get; }
    ISectionRepository Sections { get; }
    ISectionTypeRepository SectionTypes { get; }
    ISectionTemplateRepository SectionTemplates { get; }
    IMediaRepository Media { get; }
    IMenuRepository Menus { get; }
    IMenuItemRepository MenuItems { get; }
    IGlobalSettingRepository GlobalSettings { get; }
    IPageVersionRepository PageVersions { get; }
    IPagePublishHistoryRepository PublishHistories { get; }
    IUserRepository Users { get; }

    Task<int> SaveChangesAsync(CancellationToken cancellationToken = default);
    Task BeginTransactionAsync(CancellationToken cancellationToken = default);
    Task CommitTransactionAsync(CancellationToken cancellationToken = default);
    Task RollbackTransactionAsync(CancellationToken cancellationToken = default);
}
