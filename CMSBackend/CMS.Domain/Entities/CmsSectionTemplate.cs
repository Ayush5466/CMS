using CMS.Domain.Common;

namespace CMS.Domain.Entities;

public class CmsSectionTemplate : AuditableEntity
{
    public Guid SectionTypeId { get; set; }
    public string SectionTypeKey { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string? Description { get; set; }
    public string Category { get; set; } = "General";
    public string? ThumbnailUrl { get; set; }
    public string ContentJson { get; set; } = "{}";
    public string StyleJson { get; set; } = "{}";
    public string AnimationJson { get; set; } = "{}";
    public string ResponsiveJson { get; set; } = "{}";
    public bool IsSystemTemplate { get; set; } = false;

    public CmsSectionType? SectionType { get; set; }
    public ICollection<CmsSection> Sections { get; set; } = new List<CmsSection>();
}
