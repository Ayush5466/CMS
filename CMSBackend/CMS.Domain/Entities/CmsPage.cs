using CMS.Domain.Common;
using CMS.Domain.Enums;

namespace CMS.Domain.Entities;

public class CmsPage : AuditableEntity
{
    public string PageName { get; set; } = string.Empty;
    public string Slug { get; set; } = string.Empty;
    public string PageTitle { get; set; } = string.Empty;
    public string? MetaTitle { get; set; }
    public string? MetaDescription { get; set; }
    public string? MetaKeywords { get; set; }
    public string? OgImageUrl { get; set; }
    public PageStatus Status { get; set; } = PageStatus.Draft;
    public bool IsPublished { get; set; } = false;
    public DateTime? PublishedAt { get; set; }
    public int CurrentVersionNumber { get; set; } = 1;
    public bool ShowHeader { get; set; } = true;
    public bool ShowFooter { get; set; } = true;

    public ICollection<CmsSection> Sections { get; set; } = new List<CmsSection>();
    public ICollection<CmsPageVersion> Versions { get; set; } = new List<CmsPageVersion>();
    public ICollection<CmsPagePublishHistory> PublishHistories { get; set; } = new List<CmsPagePublishHistory>();
}
