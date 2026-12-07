namespace CMS.Application.DTOs.Settings;

public class GlobalSettingDto
{
    public Guid Id { get; set; }
    public string WebsiteName { get; set; } = string.Empty;
    public string? Tagline { get; set; }
    public Guid? LogoMediaId { get; set; }
    public string? LogoUrl { get; set; }
    public Guid? FaviconMediaId { get; set; }
    public string? FaviconUrl { get; set; }
    public string PrimaryColor { get; set; } = "#3a1c91";
    public string SecondaryColor { get; set; } = "#ff9933";
    public string AccentColor { get; set; } = "#138808";
    public string DefaultFont { get; set; } = "Poppins";
    public string? TopAnnouncementText { get; set; }
    public string HeaderSettingsJson { get; set; } = "{}";
    public string FooterSettingsJson { get; set; } = "{}";
    public string SocialLinksJson { get; set; } = "{}";
    public string ContactInfoJson { get; set; } = "{}";
    public string DefaultSeoJson { get; set; } = "{}";
    public DateTime? UpdatedAt { get; set; }
}

public class UpdateGlobalSettingRequest
{
    public string WebsiteName { get; set; } = string.Empty;
    public string? Tagline { get; set; }
    public Guid? LogoMediaId { get; set; }
    public string? LogoUrl { get; set; }
    public Guid? FaviconMediaId { get; set; }
    public string? FaviconUrl { get; set; }
    public string PrimaryColor { get; set; } = "#3a1c91";
    public string SecondaryColor { get; set; } = "#ff9933";
    public string AccentColor { get; set; } = "#138808";
    public string DefaultFont { get; set; } = "Poppins";
    public string? TopAnnouncementText { get; set; }
    public string HeaderSettingsJson { get; set; } = "{}";
    public string FooterSettingsJson { get; set; } = "{}";
    public string SocialLinksJson { get; set; } = "{}";
    public string ContactInfoJson { get; set; } = "{}";
    public string DefaultSeoJson { get; set; } = "{}";
}
