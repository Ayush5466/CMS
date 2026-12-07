using CMS.Domain.Common;
using CMS.Domain.Enums;

namespace CMS.Domain.Entities;

public class CmsMenu : AuditableEntity
{
    public string Name { get; set; } = string.Empty;
    public string Code { get; set; } = string.Empty;
    public MenuLocation Location { get; set; } = MenuLocation.Header;
    public string? Description { get; set; }

    public ICollection<CmsMenuItem> Items { get; set; } = new List<CmsMenuItem>();
}
