using CMS.Domain.Common;

namespace CMS.Domain.Entities;

public class CmsSectionType : AuditableEntity
{
    public string TypeKey { get; set; } = string.Empty;
    public string DisplayName { get; set; } = string.Empty;
    public string? Description { get; set; }
    public string Category { get; set; } = "General";
    public string? Icon { get; set; }
    public string DefaultContentJson { get; set; } = "{}";
    public string DefaultStyleJson { get; set; } = "{}";
    public string DefaultAnimationJson { get; set; } = "{}";
    public string DefaultResponsiveJson { get; set; } = "{}";
    public string SchemaJson { get; set; } = "{}";
    public int SortOrder { get; set; }

    public ICollection<CmsSection> Sections { get; set; } = new List<CmsSection>();
    public ICollection<CmsSectionTemplate> Templates { get; set; } = new List<CmsSectionTemplate>();
}
