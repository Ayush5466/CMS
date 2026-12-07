using CMS.Domain.Common;
using CMS.Domain.Enums;

namespace CMS.Domain.Entities;

public class CmsPageVersion : AuditableEntity
{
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

    public CmsPage? Page { get; set; }
}
