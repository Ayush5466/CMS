using CMS.Domain.Enums;

namespace CMS.Application.DTOs.Menus;

public class MenuDto
{
    public Guid Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Code { get; set; } = string.Empty;
    public MenuLocation Location { get; set; }
    public string? Description { get; set; }
    public bool IsActive { get; set; }
    public IReadOnlyList<MenuItemDto> Items { get; set; } = Array.Empty<MenuItemDto>();
}

public class MenuItemDto
{
    public Guid Id { get; set; }
    public Guid MenuId { get; set; }
    public Guid? ParentId { get; set; }
    public string Label { get; set; } = string.Empty;
    public string? Url { get; set; }
    public string? PageSlug { get; set; }
    public string Target { get; set; } = "_self";
    public string? Icon { get; set; }
    public string? Description { get; set; }
    public string? ColumnGroup { get; set; }
    public bool IsMegaMenu { get; set; }
    public int SortOrder { get; set; }
    public bool IsActive { get; set; }
    public List<MenuItemDto> Children { get; set; } = new();
}

public class CreateMenuRequest
{
    public string Name { get; set; } = string.Empty;
    public string Code { get; set; } = string.Empty;
    public MenuLocation Location { get; set; } = MenuLocation.Header;
    public string? Description { get; set; }
}

public class UpdateMenuRequest
{
    public string Name { get; set; } = string.Empty;
    public string Code { get; set; } = string.Empty;
    public MenuLocation Location { get; set; } = MenuLocation.Header;
    public string? Description { get; set; }
    public bool IsActive { get; set; } = true;
}

public class CreateMenuItemRequest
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
    public bool IsMegaMenu { get; set; }
    public int? SortOrder { get; set; }
}

public class UpdateMenuItemRequest
{
    public Guid? ParentId { get; set; }
    public string Label { get; set; } = string.Empty;
    public string? Url { get; set; }
    public string? PageSlug { get; set; }
    public string Target { get; set; } = "_self";
    public string? Icon { get; set; }
    public string? Description { get; set; }
    public string? ColumnGroup { get; set; }
    public bool IsMegaMenu { get; set; }
    public int SortOrder { get; set; }
    public bool IsActive { get; set; } = true;
}

public class ReorderMenuItemsRequest
{
    public Guid MenuId { get; set; }
    public List<MenuItemOrderEntry> Items { get; set; } = new();
}

public class MenuItemOrderEntry
{
    public Guid MenuItemId { get; set; }
    public Guid? ParentId { get; set; }
    public int SortOrder { get; set; }
}
