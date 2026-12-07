using CMS.Domain.Common;

namespace CMS.Domain.Entities;

public class CmsSection : AuditableEntity
{
    public Guid PageId { get; set; }
    public Guid? SectionTypeId { get; set; }
    public Guid? TemplateId { get; set; }

    public string SectionType { get; set; } = string.Empty;
    public string SectionName { get; set; } = string.Empty;
    public int SectionOrder { get; set; }
    public string SectionContentJson { get; set; } = "{}";
    public string SectionStyleJson { get; set; } = "{}";
    public string AnimationJson { get; set; } = "{}";
    public string ResponsiveJson { get; set; } = "{}";
    public bool IsVisible { get; set; } = true;

    public CmsPage? Page { get; set; }
    public CmsSectionType? SectionTypeEntity { get; set; }
    public CmsSectionTemplate? Template { get; set; }
}
