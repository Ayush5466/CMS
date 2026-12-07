using CMS.Domain.Enums;

namespace CMS.Application.DTOs.Versions;

public class PageVersionDto
{
    public Guid Id { get; set; }
    public Guid PageId { get; set; }
    public int VersionNumber { get; set; }
    public string PageName { get; set; } = string.Empty;
    public string Slug { get; set; } = string.Empty;
    public string PageTitle { get; set; } = string.Empty;
    public string? MetaTitle { get; set; }
    public string? MetaDescription { get; set; }
    public string? MetaKeywords { get; set; }
    public PageStatus Status { get; set; }
    public string SectionsSnapshotJson { get; set; } = "[]";
    public string? ChangeNote { get; set; }
    public DateTime CreatedAt { get; set; }
    public string? CreatedBy { get; set; }
}

public class CreatePageVersionRequest
{
    public string? ChangeNote { get; set; }
}

public class PageVersionComparisonDto
{
    public PageVersionDto SourceVersion { get; set; } = new();
    public PageVersionDto TargetVersion { get; set; } = new();
    public List<string> MetadataDifferences { get; set; } = new();
    public int SourceSectionCount { get; set; }
    public int TargetSectionCount { get; set; }
    public List<SectionDiffDto> SectionDiffs { get; set; } = new();
}

public class SectionDiffDto
{
    public string SectionName { get; set; } = string.Empty;
    public string SectionType { get; set; } = string.Empty;
    public string ChangeType { get; set; } = string.Empty; // Added, Removed, Modified, Unchanged
    public string? SourceSummary { get; set; }
    public string? TargetSummary { get; set; }
}

public class PagePublishHistoryDto
{
    public Guid Id { get; set; }
    public Guid PageId { get; set; }
    public string? PageName { get; set; }
    public string? Slug { get; set; }
    public int VersionNumber { get; set; }
    public PublishAction Action { get; set; }
    public string PerformedBy { get; set; } = string.Empty;
    public DateTime ActionAt { get; set; }
    public string? Notes { get; set; }
    public string SnapshotSummaryJson { get; set; } = "{}";
}
