namespace CMS.Application.DTOs.Sections;

public class SectionTypeDto
{
    public Guid Id { get; set; }
    public string TypeKey { get; set; } = string.Empty;
    public string DisplayName { get; set; } = string.Empty;
    public string? Description { get; set; }
    public string Category { get; set; } = string.Empty;
    public string? Icon { get; set; }
    public string DefaultContentJson { get; set; } = "{}";
    public string DefaultStyleJson { get; set; } = "{}";
    public string DefaultAnimationJson { get; set; } = "{}";
    public string DefaultResponsiveJson { get; set; } = "{}";
    public string SchemaJson { get; set; } = "{}";
    public int SortOrder { get; set; }
}

public class SectionDto
{
    public Guid Id { get; set; }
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
    public bool IsVisible { get; set; }
    public bool IsActive { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime? UpdatedAt { get; set; }
}

public class CreateSectionRequest
{
    public Guid PageId { get; set; }
    public Guid? TemplateId { get; set; }
    public string SectionType { get; set; } = string.Empty;
    public string SectionName { get; set; } = string.Empty;
    public int? SectionOrder { get; set; }
    public string? SectionContentJson { get; set; }
    public string? SectionStyleJson { get; set; }
    public string? AnimationJson { get; set; }
    public string? ResponsiveJson { get; set; }
    public bool IsVisible { get; set; } = true;
}

public class UpdateSectionRequest
{
    public string SectionName { get; set; } = string.Empty;
    public int? SectionOrder { get; set; }
    public string SectionContentJson { get; set; } = "{}";
    public string SectionStyleJson { get; set; } = "{}";
    public string AnimationJson { get; set; } = "{}";
    public string ResponsiveJson { get; set; } = "{}";
    public bool IsVisible { get; set; } = true;
}

public class SectionUpsertItem
{
    public Guid? Id { get; set; }
    public Guid? TemplateId { get; set; }
    public string SectionType { get; set; } = string.Empty;
    public string SectionName { get; set; } = string.Empty;
    public int SectionOrder { get; set; }
    public string SectionContentJson { get; set; } = "{}";
    public string SectionStyleJson { get; set; } = "{}";
    public string AnimationJson { get; set; } = "{}";
    public string ResponsiveJson { get; set; } = "{}";
    public bool IsVisible { get; set; } = true;
}

public class ReorderSectionsRequest
{
    public Guid PageId { get; set; }
    public List<SectionOrderItem> Items { get; set; } = new();
}

public class SectionOrderItem
{
    public Guid SectionId { get; set; }
    public int SectionOrder { get; set; }
}

public class ToggleSectionVisibilityRequest
{
    public bool IsVisible { get; set; }
}
