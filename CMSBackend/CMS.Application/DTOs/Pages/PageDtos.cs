using CMS.Application.DTOs.Sections;
using CMS.Domain.Enums;

namespace CMS.Application.DTOs.Pages;

public class PageSummaryDto
{
    public Guid Id { get; set; }
    public string PageName { get; set; } = string.Empty;
    public string Slug { get; set; } = string.Empty;
    public string PageTitle { get; set; } = string.Empty;
    public PageStatus Status { get; set; }
    public bool IsPublished { get; set; }
    public DateTime? PublishedAt { get; set; }
    public int CurrentVersionNumber { get; set; }
    public int SectionCount { get; set; }
    public bool IsActive { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime? UpdatedAt { get; set; }
    public string? CreatedBy { get; set; }
    public string? UpdatedBy { get; set; }
}

public class PageDetailDto : PageSummaryDto
{
    public string? MetaTitle { get; set; }
    public string? MetaDescription { get; set; }
    public string? MetaKeywords { get; set; }
    public string? OgImageUrl { get; set; }
    public bool ShowHeader { get; set; }
    public bool ShowFooter { get; set; }
    public IReadOnlyList<SectionDto> Sections { get; set; } = Array.Empty<SectionDto>();
}

public class CreatePageRequest
{
    public string PageName { get; set; } = string.Empty;
    public string Slug { get; set; } = string.Empty;
    public string PageTitle { get; set; } = string.Empty;
    public string? MetaTitle { get; set; }
    public string? MetaDescription { get; set; }
    public string? MetaKeywords { get; set; }
    public string? OgImageUrl { get; set; }
    public bool ShowHeader { get; set; } = true;
    public bool ShowFooter { get; set; } = true;
}

public class UpdatePageRequest
{
    public string PageName { get; set; } = string.Empty;
    public string Slug { get; set; } = string.Empty;
    public string PageTitle { get; set; } = string.Empty;
    public string? MetaTitle { get; set; }
    public string? MetaDescription { get; set; }
    public string? MetaKeywords { get; set; }
    public string? OgImageUrl { get; set; }
    public bool ShowHeader { get; set; } = true;
    public bool ShowFooter { get; set; } = true;
    public bool IsActive { get; set; } = true;
}

public class SaveDraftRequest
{
    public string? PageName { get; set; }
    public string? Slug { get; set; }
    public string? PageTitle { get; set; }
    public string? MetaTitle { get; set; }
    public string? MetaDescription { get; set; }
    public string? MetaKeywords { get; set; }
    public string? OgImageUrl { get; set; }
    public bool? ShowHeader { get; set; }
    public bool? ShowFooter { get; set; }
    public string? ChangeNote { get; set; }
    public List<SectionUpsertItem>? Sections { get; set; }
}

public class PublishPageRequest
{
    public string? Notes { get; set; }
}

public class SlugAvailabilityDto
{
    public string Slug { get; set; } = string.Empty;
    public string NormalizedSlug { get; set; } = string.Empty;
    public bool IsAvailable { get; set; }
}
