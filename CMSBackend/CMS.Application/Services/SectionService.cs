using CMS.Application.Common;
using CMS.Application.DTOs.Sections;
using CMS.Application.Interfaces.Repositories;
using CMS.Application.Interfaces.Services;
using CMS.Application.Mappers;
using CMS.Domain.Entities;
using CMS.Shared.Constants;
using CMS.Shared.Exceptions;

namespace CMS.Application.Services;

public class SectionService : ISectionService
{
    private readonly IUnitOfWork _unitOfWork;
    private readonly ICacheService _cacheService;
    private readonly IHtmlSanitizerService _sanitizer;
    private readonly ICurrentUserService _currentUser;

    public SectionService(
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

    public async Task<IReadOnlyList<SectionTypeDto>> GetSectionTypesAsync(CancellationToken cancellationToken = default)
    {
        var cached = await _cacheService.GetAsync<List<SectionTypeDto>>(CmsConstants.CacheKeys.SectionTypes, cancellationToken);
        if (cached is not null)
            return cached;

        var types = await _unitOfWork.SectionTypes.GetAllOrderedAsync(cancellationToken);
        var dtos = types.Select(t => t.ToDto()).ToList();
        await _cacheService.SetAsync(CmsConstants.CacheKeys.SectionTypes, dtos, TimeSpan.FromHours(6), cancellationToken);
        return dtos;
    }

    public async Task<IReadOnlyList<SectionDto>> GetByPageIdAsync(Guid pageId, CancellationToken cancellationToken = default)
    {
        var pageExists = await _unitOfWork.Pages.AnyAsync(p => p.Id == pageId, cancellationToken);
        if (!pageExists)
            throw new NotFoundException("Page", pageId);

        var sections = await _unitOfWork.Sections.GetByPageIdOrderedAsync(pageId, visibleOnly: false, cancellationToken);
        return sections.Select(s => s.ToDto()).ToList();
    }

    public async Task<SectionDto> AddSectionAsync(CreateSectionRequest request, CancellationToken cancellationToken = default)
    {
        var page = await _unitOfWork.Pages.GetByIdAsync(request.PageId, cancellationToken)
            ?? throw new NotFoundException("Page", request.PageId);

        var typeKey = request.SectionType.Trim().ToLowerInvariant();
        var sectionType = await _unitOfWork.SectionTypes.GetByTypeKeyAsync(typeKey, cancellationToken);

        CmsSectionTemplate? template = null;
        if (request.TemplateId.HasValue)
        {
            template = await _unitOfWork.SectionTemplates.GetByIdAsync(request.TemplateId.Value, cancellationToken)
                ?? throw new NotFoundException("SectionTemplate", request.TemplateId.Value);
        }

        var nextOrder = request.SectionOrder ?? (await _unitOfWork.Sections.GetMaxOrderAsync(request.PageId, cancellationToken) + 1);

        var contentJson = request.SectionContentJson
            ?? template?.ContentJson
            ?? sectionType?.DefaultContentJson
            ?? "{}";
        var styleJson = request.SectionStyleJson
            ?? template?.StyleJson
            ?? sectionType?.DefaultStyleJson
            ?? "{}";
        var animJson = request.AnimationJson
            ?? template?.AnimationJson
            ?? sectionType?.DefaultAnimationJson
            ?? "{}";
        var respJson = request.ResponsiveJson
            ?? template?.ResponsiveJson
            ?? sectionType?.DefaultResponsiveJson
            ?? "{}";

        var section = new CmsSection
        {
            PageId = page.Id,
            SectionTypeId = sectionType?.Id ?? template?.SectionTypeId,
            TemplateId = template?.Id,
            SectionType = typeKey,
            SectionName = request.SectionName.Trim(),
            SectionOrder = nextOrder,
            SectionContentJson = _sanitizer.SanitizeJsonRichTextFields(JsonHelper.NormalizeJsonObject(contentJson)),
            SectionStyleJson = JsonHelper.NormalizeJsonObject(styleJson),
            AnimationJson = JsonHelper.NormalizeJsonObject(animJson),
            ResponsiveJson = JsonHelper.NormalizeJsonObject(respJson),
            IsVisible = request.IsVisible,
            CreatedBy = _currentUser.Username
        };

        await _unitOfWork.Sections.AddAsync(section, cancellationToken);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        if (page.IsPublished)
            await _cacheService.RemoveAsync(CmsConstants.CacheKeys.PublicPage(page.Slug), cancellationToken);

        return section.ToDto();
    }

    public async Task<SectionDto> UpdateSectionAsync(Guid id, UpdateSectionRequest request, CancellationToken cancellationToken = default)
    {
        var section = await _unitOfWork.Sections.GetByIdAsync(id, cancellationToken)
            ?? throw new NotFoundException("Section", id);

        var page = await _unitOfWork.Pages.GetByIdAsync(section.PageId, cancellationToken);

        section.SectionName = request.SectionName.Trim();
        if (request.SectionOrder.HasValue)
            section.SectionOrder = request.SectionOrder.Value;

        section.SectionContentJson = _sanitizer.SanitizeJsonRichTextFields(JsonHelper.NormalizeJsonObject(request.SectionContentJson));
        section.SectionStyleJson = JsonHelper.NormalizeJsonObject(request.SectionStyleJson);
        section.AnimationJson = JsonHelper.NormalizeJsonObject(request.AnimationJson);
        section.ResponsiveJson = JsonHelper.NormalizeJsonObject(request.ResponsiveJson);
        section.IsVisible = request.IsVisible;
        section.UpdatedBy = _currentUser.Username;

        _unitOfWork.Sections.Update(section);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        if (page is { IsPublished: true })
            await _cacheService.RemoveAsync(CmsConstants.CacheKeys.PublicPage(page.Slug), cancellationToken);

        return section.ToDto();
    }

    public async Task DeleteSectionAsync(Guid id, CancellationToken cancellationToken = default)
    {
        var section = await _unitOfWork.Sections.GetByIdAsync(id, cancellationToken)
            ?? throw new NotFoundException("Section", id);

        var page = await _unitOfWork.Pages.GetByIdAsync(section.PageId, cancellationToken);

        _unitOfWork.Sections.SoftDelete(section, _currentUser.Username);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        await ReindexPageSectionsAsync(section.PageId, cancellationToken);

        if (page is { IsPublished: true })
            await _cacheService.RemoveAsync(CmsConstants.CacheKeys.PublicPage(page.Slug), cancellationToken);
    }

    public async Task<SectionDto> DuplicateSectionAsync(Guid id, CancellationToken cancellationToken = default)
    {
        var source = await _unitOfWork.Sections.GetByIdAsync(id, cancellationToken)
            ?? throw new NotFoundException("Section", id);

        var page = await _unitOfWork.Pages.GetByIdAsync(source.PageId, cancellationToken);
        var siblings = await _unitOfWork.Sections.GetByPageIdOrderedAsync(source.PageId, visibleOnly: false, cancellationToken);

        // Shift sections after source down by 1
        foreach (var sibling in siblings.Where(s => s.SectionOrder > source.SectionOrder))
        {
            sibling.SectionOrder += 1;
            _unitOfWork.Sections.Update(sibling);
        }

        var duplicate = new CmsSection
        {
            PageId = source.PageId,
            SectionTypeId = source.SectionTypeId,
            TemplateId = source.TemplateId,
            SectionType = source.SectionType,
            SectionName = $"{source.SectionName} (Copy)",
            SectionOrder = source.SectionOrder + 1,
            SectionContentJson = source.SectionContentJson,
            SectionStyleJson = source.SectionStyleJson,
            AnimationJson = source.AnimationJson,
            ResponsiveJson = source.ResponsiveJson,
            IsVisible = source.IsVisible,
            CreatedBy = _currentUser.Username
        };

        await _unitOfWork.Sections.AddAsync(duplicate, cancellationToken);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        if (page is { IsPublished: true })
            await _cacheService.RemoveAsync(CmsConstants.CacheKeys.PublicPage(page.Slug), cancellationToken);

        return duplicate.ToDto();
    }

    public async Task<IReadOnlyList<SectionDto>> ReorderSectionsAsync(ReorderSectionsRequest request, CancellationToken cancellationToken = default)
    {
        var page = await _unitOfWork.Pages.GetByIdAsync(request.PageId, cancellationToken)
            ?? throw new NotFoundException("Page", request.PageId);

        var sections = (await _unitOfWork.Sections.GetByPageIdOrderedAsync(request.PageId, visibleOnly: false, cancellationToken))
            .ToDictionary(s => s.Id);

        foreach (var item in request.Items)
        {
            if (sections.TryGetValue(item.SectionId, out var sec))
            {
                sec.SectionOrder = item.SectionOrder;
                sec.UpdatedBy = _currentUser.Username;
                _unitOfWork.Sections.Update(sec);
            }
        }

        await _unitOfWork.SaveChangesAsync(cancellationToken);

        if (page.IsPublished)
            await _cacheService.RemoveAsync(CmsConstants.CacheKeys.PublicPage(page.Slug), cancellationToken);

        var reordered = await _unitOfWork.Sections.GetByPageIdOrderedAsync(request.PageId, visibleOnly: false, cancellationToken);
        return reordered.Select(s => s.ToDto()).ToList();
    }

    public async Task<SectionDto> ToggleVisibilityAsync(Guid id, bool isVisible, CancellationToken cancellationToken = default)
    {
        var section = await _unitOfWork.Sections.GetByIdAsync(id, cancellationToken)
            ?? throw new NotFoundException("Section", id);

        var page = await _unitOfWork.Pages.GetByIdAsync(section.PageId, cancellationToken);

        section.IsVisible = isVisible;
        section.UpdatedBy = _currentUser.Username;
        _unitOfWork.Sections.Update(section);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        if (page is { IsPublished: true })
            await _cacheService.RemoveAsync(CmsConstants.CacheKeys.PublicPage(page.Slug), cancellationToken);

        return section.ToDto();
    }

    private async Task ReindexPageSectionsAsync(Guid pageId, CancellationToken cancellationToken)
    {
        var remaining = await _unitOfWork.Sections.GetByPageIdOrderedAsync(pageId, visibleOnly: false, cancellationToken);
        var order = 1;
        foreach (var sec in remaining)
        {
            if (sec.SectionOrder != order)
            {
                sec.SectionOrder = order;
                _unitOfWork.Sections.Update(sec);
            }
            order++;
        }
        await _unitOfWork.SaveChangesAsync(cancellationToken);
    }
}
