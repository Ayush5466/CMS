namespace CMS.Application.DTOs.SectionTemplates;

public class SectionTemplateDto
{
    public Guid Id { get; set; }
    public Guid SectionTypeId { get; set; }
    public string SectionTypeKey { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string? Description { get; set; }
    public string Category { get; set; } = string.Empty;
    public string? ThumbnailUrl { get; set; }
    public string ContentJson { get; set; } = "{}";
    public string StyleJson { get; set; } = "{}";
    public string AnimationJson { get; set; } = "{}";
    public string ResponsiveJson { get; set; } = "{}";
    public bool IsSystemTemplate { get; set; }
    public bool IsActive { get; set; } = true;
    public DateTime CreatedAt { get; set; }
    public DateTime? UpdatedAt { get; set; }
    public int UsageCount { get; set; }
}

public class CreateSectionTemplateRequest
{
    public string SectionTypeKey { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string? Description { get; set; }
    public string Category { get; set; } = "Custom";
    public string? ThumbnailUrl { get; set; }
    public string ContentJson { get; set; } = "{}";
    public string StyleJson { get; set; } = "{}";
    public string AnimationJson { get; set; } = "{}";
    public string ResponsiveJson { get; set; } = "{}";
    public bool IsActive { get; set; } = true;
}

public class UpdateSectionTemplateRequest
{
    public string SectionTypeKey { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string? Description { get; set; }
    public string Category { get; set; } = "Custom";
    public string? ThumbnailUrl { get; set; }
    public string ContentJson { get; set; } = "{}";
    public string StyleJson { get; set; } = "{}";
    public string AnimationJson { get; set; } = "{}";
    public string ResponsiveJson { get; set; } = "{}";
    public bool IsActive { get; set; } = true;
}

public class SaveSectionAsTemplateRequest
{
    public Guid SectionId { get; set; }
    public string Name { get; set; } = string.Empty;
    public string? Description { get; set; }
    public string Category { get; set; } = "Custom";
}
