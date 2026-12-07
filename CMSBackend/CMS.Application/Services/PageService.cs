using System.Text.Json;
using CMS.Application.Common;
using CMS.Application.DTOs.Pages;
using CMS.Application.Interfaces.Repositories;
using CMS.Application.Interfaces.Services;
using CMS.Application.Mappers;
using CMS.Domain.Entities;
using CMS.Domain.Enums;
using CMS.Shared.Common;
using CMS.Shared.Constants;
using CMS.Shared.Exceptions;

namespace CMS.Application.Services;

public class PageService : IPageService
{
    private readonly IUnitOfWork _unitOfWork;
    private readonly ICacheService _cacheService;
    private readonly IHtmlSanitizerService _sanitizer;
    private readonly ICurrentUserService _currentUser;

    public PageService(
        IUnitOfWork unitOfWork,
        ICacheService cacheService,
        IHtmlSanitizerService sanitizer,
        ICurrentUserService currentUser)
    {
        _unitOfWork = unitOfWork;
        _cacheService = cacheService;
        _sanitizer = sanitizer;
        _currentUser = currentUser;
    }

    public async Task<PageDetailDto> CreateAsync(CreatePageRequest request, CancellationToken cancellationToken = default)
    {
        var slug = SlugHelper.Normalize(request.Slug);
        if (string.IsNullOrEmpty(slug))
            throw new BadRequestException("A valid slug is required.");

        if (!await _unitOfWork.Pages.IsSlugAvailableAsync(slug, null, cancellationToken))
            throw new ConflictException($"Slug '{slug}' is already in use.");

        var page = new CmsPage
        {
            PageName = request.PageName.Trim(),
            Slug = slug,
            PageTitle = request.PageTitle.Trim(),
            MetaTitle = request.MetaTitle?.Trim(),
            MetaDescription = request.MetaDescription?.Trim(),
            MetaKeywords = request.MetaKeywords?.Trim(),
            OgImageUrl = request.OgImageUrl?.Trim(),
            ShowHeader = request.ShowHeader,
            ShowFooter = request.ShowFooter,
            Status = PageStatus.Draft,
            IsPublished = false,
            CurrentVersionNumber = 1,
            CreatedBy = _currentUser.Username
        };

        await _unitOfWork.Pages.AddAsync(page, cancellationToken);
        await CreateVersionEntityAsync(page, Array.Empty<CmsSection>(), "Initial page creation", cancellationToken);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return page.ToDetailDto();
    }

    public async Task<PageDetailDto> UpdateAsync(Guid id, UpdatePageRequest request, CancellationToken cancellationToken = default)
    {
        var page = await _unitOfWork.Pages.GetByIdWithSectionsAsync(id, cancellationToken)
            ?? throw new NotFoundException("Page", id);

        var oldSlug = page.Slug;
        var newSlug = SlugHelper.Normalize(request.Slug);
        if (string.IsNullOrEmpty(newSlug))
            throw new BadRequestException("A valid slug is required.");

        if (!await _unitOfWork.Pages.IsSlugAvailableAsync(newSlug, id, cancellationToken))
            throw new ConflictException($"Slug '{newSlug}' is already in use.");

        page.PageName = request.PageName.Trim();
        page.Slug = newSlug;
        page.PageTitle = request.PageTitle.Trim();
        page.MetaTitle = request.MetaTitle?.Trim();
        page.MetaDescription = request.MetaDescription?.Trim();
        page.MetaKeywords = request.MetaKeywords?.Trim();
        page.OgImageUrl = request.OgImageUrl?.Trim();
        page.ShowHeader = request.ShowHeader;
        page.ShowFooter = request.ShowFooter;
        page.IsActive = request.IsActive;
        page.UpdatedBy = _currentUser.Username;

        _unitOfWork.Pages.Update(page);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        await InvalidatePageCacheAsync(oldSlug, newSlug, cancellationToken);
        return page.ToDetailDto();
    }

    public async Task DeleteAsync(Guid id, CancellationToken cancellationToken = default)
    {
        var page = await _unitOfWork.Pages.GetByIdWithSectionsAsync(id, cancellationToken)
            ?? throw new NotFoundException("Page", id);

        var slug = page.Slug;
        foreach (var section in page.Sections.Where(s => !s.IsDeleted))
        {
            _unitOfWork.Sections.SoftDelete(section, _currentUser.Username);
        }

        _unitOfWork.Pages.SoftDelete(page, _currentUser.Username);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        await InvalidatePageCacheAsync(slug, null, cancellationToken);
    }

    public async Task<PageDetailDto> GetByIdAsync(Guid id, CancellationToken cancellationToken = default)
    {
        var page = await _unitOfWork.Pages.GetByIdWithSectionsAsync(id, cancellationToken)
            ?? throw new NotFoundException("Page", id);

        return page.ToDetailDto();
    }

    public async Task<PageDetailDto> GetBySlugAsync(string slug, CancellationToken cancellationToken = default)
    {
        var normalized = SlugHelper.Normalize(slug);
        var page = await _unitOfWork.Pages.GetBySlugAsync(normalized, publishedOnly: false, cancellationToken)
            ?? throw new NotFoundException($"Page with slug '{normalized}' was not found.");

        return page.ToDetailDto();
    }

    public async Task<PagedResult<PageSummaryDto>> GetAllAsync(PaginationRequest request, PageStatus? status = null, CancellationToken cancellationToken = default)
    {
        var paged = await _unitOfWork.Pages.GetPagedAsync(request, status, cancellationToken);
        var items = paged.Items.Select(p => p.ToSummaryDto()).ToList();
        return new PagedResult<PageSummaryDto>(items, paged.TotalCount, paged.PageNumber, paged.PageSize);
    }

    public async Task<SlugAvailabilityDto> CheckSlugAvailabilityAsync(string slug, Guid? excludePageId = null, CancellationToken cancellationToken = default)
    {
        var normalized = SlugHelper.Normalize(slug);
        var available = !string.IsNullOrEmpty(normalized)
            && await _unitOfWork.Pages.IsSlugAvailableAsync(normalized, excludePageId, cancellationToken);

        return new SlugAvailabilityDto
        {
            Slug = slug,
            NormalizedSlug = normalized,
            IsAvailable = available
        };
    }

    public async Task<PageDetailDto> SaveDraftAsync(Guid id, SaveDraftRequest request, CancellationToken cancellationToken = default)
    {
        var page = await _unitOfWork.Pages.GetByIdWithSectionsAsync(id, cancellationToken)
            ?? throw new NotFoundException("Page", id);

        var oldSlug = page.Slug;

        if (!string.IsNullOrWhiteSpace(request.PageName))
            page.PageName = request.PageName.Trim();

        if (!string.IsNullOrWhiteSpace(request.Slug))
        {
            var newSlug = SlugHelper.Normalize(request.Slug);
            if (!await _unitOfWork.Pages.IsSlugAvailableAsync(newSlug, id, cancellationToken))
                throw new ConflictException($"Slug '{newSlug}' is already in use.");
            page.Slug = newSlug;
        }

        if (!string.IsNullOrWhiteSpace(request.PageTitle))
            page.PageTitle = request.PageTitle.Trim();

        if (request.MetaTitle != null) page.MetaTitle = request.MetaTitle.Trim();
        if (request.MetaDescription != null) page.MetaDescription = request.MetaDescription.Trim();
        if (request.MetaKeywords != null) page.MetaKeywords = request.MetaKeywords.Trim();
        if (request.OgImageUrl != null) page.OgImageUrl = request.OgImageUrl.Trim();
        if (request.ShowHeader.HasValue) page.ShowHeader = request.ShowHeader.Value;
        if (request.ShowFooter.HasValue) page.ShowFooter = request.ShowFooter.Value;

        if (request.Sections != null)
        {
            var sectionTypes = (await _unitOfWork.SectionTypes.GetAllOrderedAsync(cancellationToken))
                .ToDictionary(st => st.TypeKey.ToLowerInvariant());

            var existingSections = page.Sections
                .Where(s => !s.IsDeleted)
                .DistinctBy(s => s.Id)
                .ToDictionary(s => s.Id);
            var incomingIds = request.Sections.Where(s => s.Id.HasValue).Select(s => s.Id!.Value).ToHashSet();

            // Soft-delete removed sections
            foreach (var existing in existingSections.Values.Where(s => !incomingIds.Contains(s.Id)))
            {
                _unitOfWork.Sections.SoftDelete(existing, _currentUser.Username);
            }

            for (var i = 0; i < request.Sections.Count; i++)
            {
                var item = request.Sections[i];
                var normalizedType = item.SectionType.Trim().ToLowerInvariant();
                sectionTypes.TryGetValue(normalizedType, out var stEntity);

                var sanitizedContent = _sanitizer.SanitizeJsonRichTextFields(JsonHelper.NormalizeJsonObject(item.SectionContentJson));
                var styleJson = JsonHelper.NormalizeJsonObject(item.SectionStyleJson);
                var animJson = JsonHelper.NormalizeJsonObject(item.AnimationJson);
                var respJson = JsonHelper.NormalizeJsonObject(item.ResponsiveJson);

                if (item.Id.HasValue && existingSections.TryGetValue(item.Id.Value, out var existingSection))
                {
                    existingSection.SectionType = normalizedType;
                    existingSection.SectionTypeId = stEntity?.Id ?? existingSection.SectionTypeId;
                    existingSection.TemplateId = item.TemplateId ?? existingSection.TemplateId;
                    existingSection.SectionName = item.SectionName.Trim();
                    existingSection.SectionOrder = i + 1;
                    existingSection.SectionContentJson = sanitizedContent;
                    existingSection.SectionStyleJson = styleJson;
                    existingSection.AnimationJson = animJson;
                    existingSection.ResponsiveJson = respJson;
                    existingSection.IsVisible = item.IsVisible;
                    existingSection.UpdatedBy = _currentUser.Username;
                    _unitOfWork.Sections.Update(existingSection);
                }
                else
                {
                    var newSection = new CmsSection
                    {
                        PageId = page.Id,
                        SectionTypeId = stEntity?.Id,
                        TemplateId = item.TemplateId,
                        SectionType = normalizedType,
                        SectionName = item.SectionName.Trim(),
                        SectionOrder = i + 1,
                        SectionContentJson = sanitizedContent,
                        SectionStyleJson = styleJson,
                        AnimationJson = animJson,
                        ResponsiveJson = respJson,
                        IsVisible = item.IsVisible,
                        CreatedBy = _currentUser.Username
                    };
                    await _unitOfWork.Sections.AddAsync(newSection, cancellationToken);
                    if (!page.Sections.Any(s => s.Id == newSection.Id))
                        page.Sections.Add(newSection);
                }
            }
        }

        if (!page.IsPublished)
            page.Status = PageStatus.Draft;

        page.CurrentVersionNumber += 1;
        page.UpdatedBy = _currentUser.Username;
        _unitOfWork.Pages.Update(page);

        var activeSections = page.Sections.Where(s => !s.IsDeleted).OrderBy(s => s.SectionOrder).ToList();
        await CreateVersionEntityAsync(page, activeSections, request.ChangeNote ?? "Draft saved", cancellationToken);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        await InvalidatePageCacheAsync(oldSlug, page.Slug, cancellationToken);
        return page.ToDetailDto();
    }

    public async Task<PageDetailDto> PublishAsync(Guid id, PublishPageRequest? request = null, CancellationToken cancellationToken = default)
    {
        var page = await _unitOfWork.Pages.GetByIdWithSectionsAsync(id, cancellationToken)
            ?? throw new NotFoundException("Page", id);

        page.Status = PageStatus.Published;
        page.IsPublished = true;
        page.PublishedAt = DateTime.UtcNow;
        page.CurrentVersionNumber += 1;
        page.UpdatedBy = _currentUser.Username;
        _unitOfWork.Pages.Update(page);

        var activeSections = page.Sections.Where(s => !s.IsDeleted).OrderBy(s => s.SectionOrder).ToList();
        await CreateVersionEntityAsync(page, activeSections, request?.Notes ?? "Published page", cancellationToken);

        var history = new CmsPagePublishHistory
        {
            PageId = page.Id,
            VersionNumber = page.CurrentVersionNumber,
            Action = PublishAction.Published,
            PerformedBy = _currentUser.Username,
            ActionAt = DateTime.UtcNow,
            Notes = request?.Notes ?? "Published live.",
            SnapshotSummaryJson = JsonSerializer.Serialize(new
            {
                page.PageName,
                page.Slug,
                SectionCount = activeSections.Count,
                VisibleSections = activeSections.Count(s => s.IsVisible)
            }),
            CreatedBy = _currentUser.Username
        };
        await _unitOfWork.PublishHistories.AddAsync(history, cancellationToken);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        await InvalidatePageCacheAsync(page.Slug, null, cancellationToken);
        return page.ToDetailDto();
    }

    public async Task<PageDetailDto> UnpublishAsync(Guid id, PublishPageRequest? request = null, CancellationToken cancellationToken = default)
    {
        var page = await _unitOfWork.Pages.GetByIdWithSectionsAsync(id, cancellationToken)
            ?? throw new NotFoundException("Page", id);

        page.Status = PageStatus.Draft;
        page.IsPublished = false;
        page.UpdatedBy = _currentUser.Username;
        _unitOfWork.Pages.Update(page);

        var history = new CmsPagePublishHistory
        {
            PageId = page.Id,
            VersionNumber = page.CurrentVersionNumber,
            Action = PublishAction.Unpublished,
            PerformedBy = _currentUser.Username,
            ActionAt = DateTime.UtcNow,
            Notes = request?.Notes ?? "Unpublished from live site.",
            SnapshotSummaryJson = JsonSerializer.Serialize(new { page.PageName, page.Slug }),
            CreatedBy = _currentUser.Username
        };
        await _unitOfWork.PublishHistories.AddAsync(history, cancellationToken);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        await InvalidatePageCacheAsync(page.Slug, null, cancellationToken);
        return page.ToDetailDto();
    }

    public async Task<PageDetailDto> DuplicateAsync(Guid id, CancellationToken cancellationToken = default)
    {
        var source = await _unitOfWork.Pages.GetByIdWithSectionsAsync(id, cancellationToken)
            ?? throw new NotFoundException("Page", id);

        var baseSlug = $"{source.Slug}-copy";
        var candidateSlug = baseSlug;
        var suffix = 2;
        while (!await _unitOfWork.Pages.IsSlugAvailableAsync(candidateSlug, null, cancellationToken))
        {
            candidateSlug = $"{baseSlug}-{suffix++}";
        }

        var copy = new CmsPage
        {
            PageName = $"{source.PageName} (Copy)",
            Slug = candidateSlug,
            PageTitle = $"{source.PageTitle} (Copy)",
            MetaTitle = source.MetaTitle,
            MetaDescription = source.MetaDescription,
            MetaKeywords = source.MetaKeywords,
            OgImageUrl = source.OgImageUrl,
            ShowHeader = source.ShowHeader,
            ShowFooter = source.ShowFooter,
            Status = PageStatus.Draft,
            IsPublished = false,
            CurrentVersionNumber = 1,
            CreatedBy = _currentUser.Username
        };

        await _unitOfWork.Pages.AddAsync(copy, cancellationToken);

        var copiedSections = new List<CmsSection>();
        foreach (var sec in source.Sections.Where(s => !s.IsDeleted).OrderBy(s => s.SectionOrder))
        {
            var newSec = new CmsSection
            {
                PageId = copy.Id,
                SectionTypeId = sec.SectionTypeId,
                TemplateId = sec.TemplateId,
                SectionType = sec.SectionType,
                SectionName = sec.SectionName,
                SectionOrder = sec.SectionOrder,
                SectionContentJson = sec.SectionContentJson,
                SectionStyleJson = sec.SectionStyleJson,
                AnimationJson = sec.AnimationJson,
                ResponsiveJson = sec.ResponsiveJson,
                IsVisible = sec.IsVisible,
                CreatedBy = _currentUser.Username
            };
            copiedSections.Add(newSec);
        }

        await _unitOfWork.Sections.AddRangeAsync(copiedSections, cancellationToken);
        await CreateVersionEntityAsync(copy, copiedSections, $"Duplicated from {source.Slug}", cancellationToken);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return copy.ToDetailDto();
    }

    private Task CreateVersionEntityAsync(
        CmsPage page,
        IReadOnlyList<CmsSection> sections,
        string? note,
        CancellationToken cancellationToken)
    {
        var snapshot = sections.Select(s => new
        {
            s.SectionType,
            s.SectionName,
            s.SectionOrder,
            s.SectionContentJson,
            s.SectionStyleJson,
            s.AnimationJson,
            s.ResponsiveJson,
            s.IsVisible
        });

        var version = new CmsPageVersion
        {
            PageId = page.Id,
            VersionNumber = page.CurrentVersionNumber,
            PageName = page.PageName,
            Slug = page.Slug,
            PageTitle = page.PageTitle,
            MetaTitle = page.MetaTitle,
            MetaDescription = page.MetaDescription,
            MetaKeywords = page.MetaKeywords,
            Status = page.Status,
            SectionsSnapshotJson = JsonSerializer.Serialize(snapshot),
            ChangeNote = note,
            CreatedBy = _currentUser.Username
        };

        return _unitOfWork.PageVersions.AddAsync(version, cancellationToken);
    }

    private async Task InvalidatePageCacheAsync(string oldSlug, string? newSlug, CancellationToken cancellationToken)
    {
        await _cacheService.RemoveAsync(CmsConstants.CacheKeys.PublicPage(oldSlug), cancellationToken);
        if (!string.IsNullOrWhiteSpace(newSlug) && !string.Equals(oldSlug, newSlug, StringComparison.OrdinalIgnoreCase))
        {
            await _cacheService.RemoveAsync(CmsConstants.CacheKeys.PublicPage(newSlug), cancellationToken);
        }
        await _cacheService.RemoveAsync(CmsConstants.CacheKeys.PublicAllMenus, cancellationToken);
    }
}
