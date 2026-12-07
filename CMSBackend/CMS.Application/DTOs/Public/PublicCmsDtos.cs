using CMS.Application.DTOs.Menus;
using CMS.Application.DTOs.Settings;

namespace CMS.Application.DTOs.Public;

public class PublicPageResponseDto
{
    public Guid Id { get; set; }
    public string PageName { get; set; } = string.Empty;
    public string Slug { get; set; } = string.Empty;
    public string PageTitle { get; set; } = string.Empty;
    public PublicSeoDto Seo { get; set; } = new();
    public DateTime? PublishedAt { get; set; }
    public bool ShowHeader { get; set; }
    public bool ShowFooter { get; set; }
    public IReadOnlyList<PublicSectionDto> Sections { get; set; } = Array.Empty<PublicSectionDto>();
    public IReadOnlyList<MenuDto> Menus { get; set; } = Array.Empty<MenuDto>();
    public GlobalSettingDto? GlobalSettings { get; set; }
}

public class PublicSeoDto
{
    public string? MetaTitle { get; set; }
    public string? MetaDescription { get; set; }
    public string? MetaKeywords { get; set; }
    public string? OgImageUrl { get; set; }
}

public class PublicSectionDto
{
    public Guid Id { get; set; }
    public string SectionType { get; set; } = string.Empty;
    public string SectionName { get; set; } = string.Empty;
    public int SectionOrder { get; set; }
    public string SectionContentJson { get; set; } = "{}";
    public string SectionStyleJson { get; set; } = "{}";
    public string AnimationJson { get; set; } = "{}";
    public string ResponsiveJson { get; set; } = "{}";
}

public class PublicSiteBootstrapDto
{
    public GlobalSettingDto? GlobalSettings { get; set; }
    public IReadOnlyList<MenuDto> Menus { get; set; } = Array.Empty<MenuDto>();
    public IReadOnlyList<PublicPageLinkDto> PublishedPages { get; set; } = Array.Empty<PublicPageLinkDto>();
}

public class PublicPageLinkDto
{
    public string PageName { get; set; } = string.Empty;
    public string Slug { get; set; } = string.Empty;
    public string PageTitle { get; set; } = string.Empty;
}
