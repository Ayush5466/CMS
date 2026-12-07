using CMS.Application.Interfaces.Repositories;
using CMS.Domain.Entities;
using CMS.Domain.Enums;
using CMS.Infrastructure.Persistence;
using CMS.Shared.Common;
using Microsoft.EntityFrameworkCore;

namespace CMS.Infrastructure.Repositories;

public class PageRepository : GenericRepository<CmsPage>, IPageRepository
{
    public PageRepository(CmsDbContext context) : base(context) { }

    public async Task<CmsPage?> GetByIdWithSectionsAsync(Guid id, CancellationToken cancellationToken = default)
        => await DbSet
            .Include(p => p.Sections.Where(s => !s.IsDeleted).OrderBy(s => s.SectionOrder))
            .FirstOrDefaultAsync(p => p.Id == id, cancellationToken);

    public async Task<CmsPage?> GetBySlugAsync(string slug, bool publishedOnly = false, CancellationToken cancellationToken = default)
    {
        var query = DbSet
            .Include(p => p.Sections.Where(s => !s.IsDeleted).OrderBy(s => s.SectionOrder))
            .Where(p => p.Slug == slug);

        if (publishedOnly)
        {
            query = query.Where(p => p.IsPublished && p.Status == PageStatus.Published && p.IsActive);
        }

        return await query.FirstOrDefaultAsync(cancellationToken);
    }

    public async Task<bool> IsSlugAvailableAsync(string slug, Guid? excludePageId = null, CancellationToken cancellationToken = default)
        => !await DbSet.AnyAsync(p => p.Slug == slug && (!excludePageId.HasValue || p.Id != excludePageId.Value), cancellationToken);

    public async Task<PagedResult<CmsPage>> GetPagedAsync(PaginationRequest request, PageStatus? status = null, CancellationToken cancellationToken = default)
    {
        var query = DbSet.AsNoTracking()
            .Include(p => p.Sections.Where(s => !s.IsDeleted))
            .AsQueryable();

        if (status.HasValue)
            query = query.Where(p => p.Status == status.Value);

        if (!string.IsNullOrWhiteSpace(request.SearchTerm))
        {
            var term = request.SearchTerm.Trim().ToLower();
            query = query.Where(p =>
                p.PageName.ToLower().Contains(term) ||
                p.Slug.ToLower().Contains(term) ||
                p.PageTitle.ToLower().Contains(term));
        }

        var total = await query.CountAsync(cancellationToken);

        query = (request.SortBy?.ToLowerInvariant()) switch
        {
            "pagename" => request.SortDescending ? query.OrderByDescending(p => p.PageName) : query.OrderBy(p => p.PageName),
            "slug" => request.SortDescending ? query.OrderByDescending(p => p.Slug) : query.OrderBy(p => p.Slug),
            "status" => request.SortDescending ? query.OrderByDescending(p => p.Status) : query.OrderBy(p => p.Status),
            "publishedat" => request.SortDescending ? query.OrderByDescending(p => p.PublishedAt) : query.OrderBy(p => p.PublishedAt),
            _ => request.SortDescending
                ? query.OrderByDescending(p => p.UpdatedAt ?? p.CreatedAt)
                : query.OrderBy(p => p.UpdatedAt ?? p.CreatedAt)
        };

        var items = await query
            .Skip((request.PageNumber - 1) * request.PageSize)
            .Take(request.PageSize)
            .ToListAsync(cancellationToken);

        return new PagedResult<CmsPage>(items, total, request.PageNumber, request.PageSize);
    }
}

public class SectionRepository : GenericRepository<CmsSection>, ISectionRepository
{
    public SectionRepository(CmsDbContext context) : base(context) { }

    public async Task<IReadOnlyList<CmsSection>> GetByPageIdOrderedAsync(Guid pageId, bool visibleOnly = false, CancellationToken cancellationToken = default)
    {
        var query = DbSet.Where(s => s.PageId == pageId);
        if (visibleOnly)
            query = query.Where(s => s.IsVisible && s.IsActive);

        return await query.OrderBy(s => s.SectionOrder).ToListAsync(cancellationToken);
    }

    public async Task<int> GetMaxOrderAsync(Guid pageId, CancellationToken cancellationToken = default)
    {
        var max = await DbSet.Where(s => s.PageId == pageId).MaxAsync(s => (int?)s.SectionOrder, cancellationToken);
        return max ?? 0;
    }
}

public class SectionTypeRepository : GenericRepository<CmsSectionType>, ISectionTypeRepository
{
    public SectionTypeRepository(CmsDbContext context) : base(context) { }

    public async Task<CmsSectionType?> GetByTypeKeyAsync(string typeKey, CancellationToken cancellationToken = default)
        => await DbSet.FirstOrDefaultAsync(st => st.TypeKey == typeKey, cancellationToken);

    public async Task<IReadOnlyList<CmsSectionType>> GetAllOrderedAsync(CancellationToken cancellationToken = default)
        => await DbSet.AsNoTracking().Where(st => st.IsActive).OrderBy(st => st.SortOrder).ToListAsync(cancellationToken);
}

public class SectionTemplateRepository : GenericRepository<CmsSectionTemplate>, ISectionTemplateRepository
{
    public SectionTemplateRepository(CmsDbContext context) : base(context) { }

    public async Task<IReadOnlyList<CmsSectionTemplate>> GetBySectionTypeAsync(string? sectionTypeKey = null, string? category = null, CancellationToken cancellationToken = default)
    {
        var query = DbSet.AsNoTracking().AsQueryable();

        if (!string.IsNullOrWhiteSpace(sectionTypeKey))
        {
            var key = sectionTypeKey.Trim().ToLower();
            query = query.Where(t => t.SectionTypeKey.ToLower() == key);
        }

        if (!string.IsNullOrWhiteSpace(category))
        {
            var cat = category.Trim().ToLower();
            query = query.Where(t => t.Category.ToLower() == cat);
        }

        return await query.OrderByDescending(t => t.IsSystemTemplate).ThenBy(t => t.Name).ToListAsync(cancellationToken);
    }

    public async Task<Dictionary<Guid, int>> GetUsageCountsAsync(CancellationToken cancellationToken = default)
    {
        return await Context.CmsSections
            .AsNoTracking()
            .Where(s => s.TemplateId != null)
            .GroupBy(s => s.TemplateId!.Value)
            .Select(g => new { TemplateId = g.Key, Count = g.Count() })
            .ToDictionaryAsync(x => x.TemplateId, x => x.Count, cancellationToken);
    }

    public async Task<int> GetUsageCountAsync(Guid templateId, CancellationToken cancellationToken = default)
        => await Context.CmsSections.AsNoTracking().CountAsync(s => s.TemplateId == templateId, cancellationToken);
}

public class MediaRepository : GenericRepository<CmsMedia>, IMediaRepository
{
    public MediaRepository(CmsDbContext context) : base(context) { }

    public async Task<PagedResult<CmsMedia>> GetPagedAsync(PaginationRequest request, MediaType? mediaType = null, CancellationToken cancellationToken = default)
    {
        var query = DbSet.AsNoTracking().AsQueryable();

        if (mediaType.HasValue)
            query = query.Where(m => m.MediaType == mediaType.Value);

        if (!string.IsNullOrWhiteSpace(request.SearchTerm))
        {
            var term = request.SearchTerm.Trim().ToLower();
            query = query.Where(m =>
                m.FileName.ToLower().Contains(term) ||
                (m.Title != null && m.Title.ToLower().Contains(term)) ||
                (m.AltText != null && m.AltText.ToLower().Contains(term)) ||
                (m.Tags != null && m.Tags.ToLower().Contains(term)));
        }

        var total = await query.CountAsync(cancellationToken);
        var items = await query
            .OrderByDescending(m => m.CreatedAt)
            .Skip((request.PageNumber - 1) * request.PageSize)
            .Take(request.PageSize)
            .ToListAsync(cancellationToken);

        return new PagedResult<CmsMedia>(items, total, request.PageNumber, request.PageSize);
    }
}

public class MenuRepository : GenericRepository<CmsMenu>, IMenuRepository
{
    public MenuRepository(CmsDbContext context) : base(context) { }

    public async Task<CmsMenu?> GetByIdWithItemsAsync(Guid id, CancellationToken cancellationToken = default)
        => await DbSet
            .Include(m => m.Items.Where(i => !i.IsDeleted).OrderBy(i => i.SortOrder))
            .FirstOrDefaultAsync(m => m.Id == id, cancellationToken);

    public async Task<CmsMenu?> GetByCodeWithItemsAsync(string code, CancellationToken cancellationToken = default)
        => await DbSet
            .Include(m => m.Items.Where(i => !i.IsDeleted).OrderBy(i => i.SortOrder))
            .FirstOrDefaultAsync(m => m.Code == code, cancellationToken);

    public async Task<IReadOnlyList<CmsMenu>> GetAllWithItemsAsync(bool activeOnly = false, CancellationToken cancellationToken = default)
    {
        var query = DbSet.AsNoTracking()
            .Include(m => m.Items.Where(i => !i.IsDeleted && (!activeOnly || i.IsActive)).OrderBy(i => i.SortOrder))
            .AsQueryable();

        if (activeOnly)
            query = query.Where(m => m.IsActive);

        return await query.OrderBy(m => m.Location).ThenBy(m => m.Name).ToListAsync(cancellationToken);
    }

    public async Task<bool> IsCodeAvailableAsync(string code, Guid? excludeMenuId = null, CancellationToken cancellationToken = default)
        => !await DbSet.AnyAsync(m => m.Code == code && (!excludeMenuId.HasValue || m.Id != excludeMenuId.Value), cancellationToken);
}

public class MenuItemRepository : GenericRepository<CmsMenuItem>, IMenuItemRepository
{
    public MenuItemRepository(CmsDbContext context) : base(context) { }

    public async Task<IReadOnlyList<CmsMenuItem>> GetByMenuIdOrderedAsync(Guid menuId, CancellationToken cancellationToken = default)
        => await DbSet.Where(i => i.MenuId == menuId).OrderBy(i => i.SortOrder).ToListAsync(cancellationToken);
}

public class GlobalSettingRepository : GenericRepository<CmsGlobalSetting>, IGlobalSettingRepository
{
    public GlobalSettingRepository(CmsDbContext context) : base(context) { }

    public async Task<CmsGlobalSetting?> GetPrimarySettingAsync(CancellationToken cancellationToken = default)
        => await DbSet.OrderBy(s => s.CreatedAt).FirstOrDefaultAsync(cancellationToken);
}

public class PageVersionRepository : GenericRepository<CmsPageVersion>, IPageVersionRepository
{
    public PageVersionRepository(CmsDbContext context) : base(context) { }

    public async Task<IReadOnlyList<CmsPageVersion>> GetByPageIdOrderedAsync(Guid pageId, CancellationToken cancellationToken = default)
        => await DbSet.AsNoTracking()
            .Where(v => v.PageId == pageId)
            .OrderByDescending(v => v.VersionNumber)
            .ToListAsync(cancellationToken);

    public async Task<CmsPageVersion?> GetByPageAndVersionAsync(Guid pageId, int versionNumber, CancellationToken cancellationToken = default)
        => await DbSet.FirstOrDefaultAsync(v => v.PageId == pageId && v.VersionNumber == versionNumber, cancellationToken);
}

public class PagePublishHistoryRepository : GenericRepository<CmsPagePublishHistory>, IPagePublishHistoryRepository
{
    public PagePublishHistoryRepository(CmsDbContext context) : base(context) { }

    public async Task<IReadOnlyList<CmsPagePublishHistory>> GetByPageIdOrderedAsync(Guid pageId, CancellationToken cancellationToken = default)
        => await DbSet.AsNoTracking()
            .Include(h => h.Page)
            .Where(h => h.PageId == pageId)
            .OrderByDescending(h => h.ActionAt)
            .ToListAsync(cancellationToken);

    public async Task<IReadOnlyList<CmsPagePublishHistory>> GetRecentAsync(int count = 15, CancellationToken cancellationToken = default)
        => await DbSet.AsNoTracking()
            .Include(h => h.Page)
            .OrderByDescending(h => h.ActionAt)
            .Take(count)
            .ToListAsync(cancellationToken);
}

public class UserRepository : GenericRepository<CmsUser>, IUserRepository
{
    public UserRepository(CmsDbContext context) : base(context) { }

    public async Task<CmsUser?> GetByUsernameOrEmailAsync(string identifier, CancellationToken cancellationToken = default)
    {
        var normalized = identifier.Trim().ToLowerInvariant();
        return await DbSet.FirstOrDefaultAsync(
            u => u.Username.ToLower() == normalized || u.Email.ToLower() == normalized,
            cancellationToken);
    }
}
