using System.Text.Json;
using CMS.Application.DTOs.Pages;
using CMS.Application.DTOs.Versions;
using CMS.Application.Interfaces.Repositories;
using CMS.Application.Interfaces.Services;
using CMS.Application.Mappers;
using CMS.Domain.Entities;
using CMS.Domain.Enums;
using CMS.Shared.Constants;
using CMS.Shared.Exceptions;

namespace CMS.Application.Services;

public class PageVersionService : IPageVersionService
{
    private readonly IUnitOfWork _unitOfWork;
    private readonly ICacheService _cacheService;
    private readonly ICurrentUserService _currentUser;

    public PageVersionService(
        IUnitOfWork unitOfWork,
        ICacheService cacheService,
        ICurrentUserService currentUser)
    {
        _unitOfWork = unitOfWork;
        _cacheService = cacheService;
        _currentUser = currentUser;
    }

    public async Task<IReadOnlyList<PageVersionDto>> GetVersionHistoryAsync(Guid pageId, CancellationToken cancellationToken = default)
    {
        var exists = await _unitOfWork.Pages.AnyAsync(p => p.Id == pageId, cancellationToken);
        if (!exists)
            throw new NotFoundException("Page", pageId);

        var versions = await _unitOfWork.PageVersions.GetByPageIdOrderedAsync(pageId, cancellationToken);
        return versions.Select(v => v.ToDto()).ToList();
    }

    public async Task<PageVersionDto> CreateVersionSnapshotAsync(Guid pageId, string? changeNote = null, CancellationToken cancellationToken = default)
    {
        var page = await _unitOfWork.Pages.GetByIdWithSectionsAsync(pageId, cancellationToken)
            ?? throw new NotFoundException("Page", pageId);

        page.CurrentVersionNumber += 1;
        page.UpdatedBy = _currentUser.Username;
        _unitOfWork.Pages.Update(page);

        var sections = page.Sections.Where(s => !s.IsDeleted).OrderBy(s => s.SectionOrder).ToList();
        var snapshotJson = JsonSerializer.Serialize(sections.Select(s => new SectionSnapshotItem
        {
            SectionType = s.SectionType,
            SectionName = s.SectionName,
            SectionOrder = s.SectionOrder,
            SectionContentJson = s.SectionContentJson,
            SectionStyleJson = s.SectionStyleJson,
            AnimationJson = s.AnimationJson,
            ResponsiveJson = s.ResponsiveJson,
            IsVisible = s.IsVisible
        }));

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
            SectionsSnapshotJson = snapshotJson,
            ChangeNote = string.IsNullOrWhiteSpace(changeNote) ? "Manual version snapshot" : changeNote.Trim(),
            CreatedBy = _currentUser.Username
        };

        await _unitOfWork.PageVersions.AddAsync(version, cancellationToken);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return version.ToDto();
    }

    public async Task<PageDetailDto> RestoreVersionAsync(Guid pageId, int versionNumber, CancellationToken cancellationToken = default)
    {
        var page = await _unitOfWork.Pages.GetByIdWithSectionsAsync(pageId, cancellationToken)
            ?? throw new NotFoundException("Page", pageId);

        var version = await _unitOfWork.PageVersions.GetByPageAndVersionAsync(pageId, versionNumber, cancellationToken)
            ?? throw new NotFoundException($"Version {versionNumber} for page '{page.PageName}' was not found.");

        var snapshotSections = JsonSerializer.Deserialize<List<SectionSnapshotItem>>(version.SectionsSnapshotJson)
            ?? new List<SectionSnapshotItem>();

        var sectionTypes = (await _unitOfWork.SectionTypes.GetAllOrderedAsync(cancellationToken))
            .ToDictionary(st => st.TypeKey.ToLowerInvariant());

        // Soft delete current sections
        foreach (var existing in page.Sections.Where(s => !s.IsDeleted))
        {
            _unitOfWork.Sections.SoftDelete(existing, _currentUser.Username);
        }

        // Recreate sections from snapshot
        var restoredSections = new List<CmsSection>();
        foreach (var snap in snapshotSections.OrderBy(s => s.SectionOrder))
        {
            var typeKey = snap.SectionType.ToLowerInvariant();
            sectionTypes.TryGetValue(typeKey, out var st);

            var sec = new CmsSection
            {
                PageId = page.Id,
                SectionTypeId = st?.Id,
                SectionType = typeKey,
                SectionName = snap.SectionName,
                SectionOrder = snap.SectionOrder,
                SectionContentJson = snap.SectionContentJson,
                SectionStyleJson = snap.SectionStyleJson,
                AnimationJson = snap.AnimationJson,
                ResponsiveJson = snap.ResponsiveJson,
                IsVisible = snap.IsVisible,
                CreatedBy = _currentUser.Username
            };
            restoredSections.Add(sec);
        }

        await _unitOfWork.Sections.AddRangeAsync(restoredSections, cancellationToken);

        page.PageName = version.PageName;
        page.PageTitle = version.PageTitle;
        page.MetaTitle = version.MetaTitle;
        page.MetaDescription = version.MetaDescription;
        page.MetaKeywords = version.MetaKeywords;
        page.CurrentVersionNumber += 1;
        page.UpdatedBy = _currentUser.Username;
        _unitOfWork.Pages.Update(page);

        var newVersion = new CmsPageVersion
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
            SectionsSnapshotJson = version.SectionsSnapshotJson,
            ChangeNote = $"Restored from v{versionNumber}",
            CreatedBy = _currentUser.Username
        };
        await _unitOfWork.PageVersions.AddAsync(newVersion, cancellationToken);

        var history = new CmsPagePublishHistory
        {
            PageId = page.Id,
            VersionNumber = page.CurrentVersionNumber,
            Action = PublishAction.Restored,
            PerformedBy = _currentUser.Username,
            ActionAt = DateTime.UtcNow,
            Notes = $"Restored content from version v{versionNumber}.",
            SnapshotSummaryJson = JsonSerializer.Serialize(new { RestoredFromVersion = versionNumber, SectionCount = restoredSections.Count }),
            CreatedBy = _currentUser.Username
        };
        await _unitOfWork.PublishHistories.AddAsync(history, cancellationToken);

        await _unitOfWork.SaveChangesAsync(cancellationToken);
        await _cacheService.RemoveAsync(CmsConstants.CacheKeys.PublicPage(page.Slug), cancellationToken);

        return page.ToDetailDto();
    }

    public async Task<PageVersionComparisonDto> CompareVersionsAsync(
        Guid pageId,
        int sourceVersionNumber,
        int targetVersionNumber,
        CancellationToken cancellationToken = default)
    {
        var source = await _unitOfWork.PageVersions.GetByPageAndVersionAsync(pageId, sourceVersionNumber, cancellationToken)
            ?? throw new NotFoundException($"Source version {sourceVersionNumber} was not found.");

        var target = await _unitOfWork.PageVersions.GetByPageAndVersionAsync(pageId, targetVersionNumber, cancellationToken)
            ?? throw new NotFoundException($"Target version {targetVersionNumber} was not found.");

        var diffs = new List<string>();
        if (source.PageName != target.PageName) diffs.Add($"PageName: '{source.PageName}' -> '{target.PageName}'");
        if (source.Slug != target.Slug) diffs.Add($"Slug: '{source.Slug}' -> '{target.Slug}'");
        if (source.PageTitle != target.PageTitle) diffs.Add($"PageTitle: '{source.PageTitle}' -> '{target.PageTitle}'");
        if (source.MetaTitle != target.MetaTitle) diffs.Add($"MetaTitle changed");
        if (source.MetaDescription != target.MetaDescription) diffs.Add($"MetaDescription changed");
        if (source.MetaKeywords != target.MetaKeywords) diffs.Add($"MetaKeywords changed");

        var sourceSections = JsonSerializer.Deserialize<List<SectionSnapshotItem>>(source.SectionsSnapshotJson) ?? new();
        var targetSections = JsonSerializer.Deserialize<List<SectionSnapshotItem>>(target.SectionsSnapshotJson) ?? new();

        var sectionDiffs = new List<SectionDiffDto>();
        var maxCount = Math.Max(sourceSections.Count, targetSections.Count);
        for (var i = 0; i < maxCount; i++)
        {
            var s = i < sourceSections.Count ? sourceSections[i] : null;
            var t = i < targetSections.Count ? targetSections[i] : null;

            if (s is null && t is not null)
            {
                sectionDiffs.Add(new SectionDiffDto
                {
                    SectionName = t.SectionName,
                    SectionType = t.SectionType,
                    ChangeType = "Added",
                    TargetSummary = $"Order {t.SectionOrder}, Visible: {t.IsVisible}"
                });
            }
            else if (s is not null && t is null)
            {
                sectionDiffs.Add(new SectionDiffDto
                {
                    SectionName = s.SectionName,
                    SectionType = s.SectionType,
                    ChangeType = "Removed",
                    SourceSummary = $"Order {s.SectionOrder}, Visible: {s.IsVisible}"
                });
            }
            else if (s is not null && t is not null)
            {
                var changed = s.SectionType != t.SectionType
                    || s.SectionName != t.SectionName
                    || s.SectionContentJson != t.SectionContentJson
                    || s.SectionStyleJson != t.SectionStyleJson
                    || s.AnimationJson != t.AnimationJson
                    || s.ResponsiveJson != t.ResponsiveJson
                    || s.IsVisible != t.IsVisible;

                sectionDiffs.Add(new SectionDiffDto
                {
                    SectionName = t.SectionName,
                    SectionType = t.SectionType,
                    ChangeType = changed ? "Modified" : "Unchanged",
                    SourceSummary = $"{s.SectionName} ({s.SectionType})",
                    TargetSummary = $"{t.SectionName} ({t.SectionType})"
                });
            }
        }

        return new PageVersionComparisonDto
        {
            SourceVersion = source.ToDto(),
            TargetVersion = target.ToDto(),
            MetadataDifferences = diffs,
            SourceSectionCount = sourceSections.Count,
            TargetSectionCount = targetSections.Count,
            SectionDiffs = sectionDiffs
        };
    }

    public async Task<IReadOnlyList<PagePublishHistoryDto>> GetPublishHistoryAsync(Guid pageId, CancellationToken cancellationToken = default)
    {
        var exists = await _unitOfWork.Pages.AnyAsync(p => p.Id == pageId, cancellationToken);
        if (!exists)
            throw new NotFoundException("Page", pageId);

        var history = await _unitOfWork.PublishHistories.GetByPageIdOrderedAsync(pageId, cancellationToken);
        return history.Select(h => h.ToDto()).ToList();
    }

    private sealed class SectionSnapshotItem
    {
        public string SectionType { get; set; } = string.Empty;
        public string SectionName { get; set; } = string.Empty;
        public int SectionOrder { get; set; }
        public string SectionContentJson { get; set; } = "{}";
        public string SectionStyleJson { get; set; } = "{}";
        public string AnimationJson { get; set; } = "{}";
        public string ResponsiveJson { get; set; } = "{}";
        public bool IsVisible { get; set; }
    }
}
