using CMS.Domain.Common;

namespace CMS.Domain.Entities;

public class CmsMenuItem : AuditableEntity
{
    public Guid MenuId { get; set; }
    public Guid? ParentId { get; set; }

    public string Label { get; set; } = string.Empty;
    public string? Url { get; set; }
    public string? PageSlug { get; set; }
    public string Target { get; set; } = "_self";
    public string? Icon { get; set; }
    public string? Description { get; set; }
    public string? ColumnGroup { get; set; }
    public bool IsMegaMenu { get; set; } = false;
    public int SortOrder { get; set; }

    public CmsMenu? Menu { get; set; }
    public CmsMenuItem? Parent { get; set; }
    public ICollection<CmsMenuItem> Children { get; set; } = new List<CmsMenuItem>();
}
