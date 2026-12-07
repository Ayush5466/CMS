using CMS.Application.DTOs.Auth;
using CMS.Application.DTOs.Media;
using CMS.Application.DTOs.Menus;
using CMS.Application.DTOs.Pages;
using CMS.Application.DTOs.Public;
using CMS.Application.DTOs.Sections;
using CMS.Application.DTOs.SectionTemplates;
using CMS.Application.DTOs.Settings;
using CMS.Application.DTOs.Versions;
using CMS.Domain.Entities;

namespace CMS.Application.Mappers;

public static class CmsMappers
{
    public static AuthUserDto ToDto(this CmsUser user) => new()
    {
        Id = user.Id,
        Username = user.Username,
        Email = user.Email,
        FullName = user.FullName,
        Role = user.Role,
        LastLoginAt = user.LastLoginAt
    };

    public static SectionTypeDto ToDto(this CmsSectionType entity) => new()
    {
        Id = entity.Id,
        TypeKey = entity.TypeKey,
        DisplayName = entity.DisplayName,
        Description = entity.Description,
        Category = entity.Category,
        Icon = entity.Icon,
        DefaultContentJson = entity.DefaultContentJson,
        DefaultStyleJson = entity.DefaultStyleJson,
        DefaultAnimationJson = entity.DefaultAnimationJson,
        DefaultResponsiveJson = entity.DefaultResponsiveJson,
        SchemaJson = entity.SchemaJson,
        SortOrder = entity.SortOrder
    };

    public static SectionDto ToDto(this CmsSection entity) => new()
    {
        Id = entity.Id,
        PageId = entity.PageId,
        SectionTypeId = entity.SectionTypeId,
        TemplateId = entity.TemplateId,
        SectionType = entity.SectionType,
        SectionName = entity.SectionName,
        SectionOrder = entity.SectionOrder,
        SectionContentJson = entity.SectionContentJson,
        SectionStyleJson = entity.SectionStyleJson,
        AnimationJson = entity.AnimationJson,
        ResponsiveJson = entity.ResponsiveJson,
        IsVisible = entity.IsVisible,
        IsActive = entity.IsActive,
        CreatedAt = entity.CreatedAt,
        UpdatedAt = entity.UpdatedAt
    };

    public static PublicSectionDto ToPublicDto(this CmsSection entity) => new()
    {
        Id = entity.Id,
        SectionType = entity.SectionType,
        SectionName = entity.SectionName,
        SectionOrder = entity.SectionOrder,
        SectionContentJson = entity.SectionContentJson,
        SectionStyleJson = entity.SectionStyleJson,
        AnimationJson = entity.AnimationJson,
        ResponsiveJson = entity.ResponsiveJson
    };

    public static PageSummaryDto ToSummaryDto(this CmsPage entity) => new()
    {
        Id = entity.Id,
        PageName = entity.PageName,
        Slug = entity.Slug,
        PageTitle = entity.PageTitle,
        Status = entity.Status,
        IsPublished = entity.IsPublished,
        PublishedAt = entity.PublishedAt,
        CurrentVersionNumber = entity.CurrentVersionNumber,
        SectionCount = entity.Sections?.Count(s => !s.IsDeleted) ?? 0,
        IsActive = entity.IsActive,
        CreatedAt = entity.CreatedAt,
        UpdatedAt = entity.UpdatedAt,
        CreatedBy = entity.CreatedBy,
        UpdatedBy = entity.UpdatedBy
    };

    public static PageDetailDto ToDetailDto(this CmsPage entity) => new()
    {
        Id = entity.Id,
        PageName = entity.PageName,
        Slug = entity.Slug,
        PageTitle = entity.PageTitle,
        MetaTitle = entity.MetaTitle,
        MetaDescription = entity.MetaDescription,
        MetaKeywords = entity.MetaKeywords,
        OgImageUrl = entity.OgImageUrl,
        Status = entity.Status,
        IsPublished = entity.IsPublished,
        PublishedAt = entity.PublishedAt,
        CurrentVersionNumber = entity.CurrentVersionNumber,
        ShowHeader = entity.ShowHeader,
        ShowFooter = entity.ShowFooter,
        SectionCount = entity.Sections?.Count(s => !s.IsDeleted) ?? 0,
        IsActive = entity.IsActive,
        CreatedAt = entity.CreatedAt,
        UpdatedAt = entity.UpdatedAt,
        CreatedBy = entity.CreatedBy,
        UpdatedBy = entity.UpdatedBy,
        Sections = (entity.Sections ?? Array.Empty<CmsSection>())
            .Where(s => !s.IsDeleted)
            .OrderBy(s => s.SectionOrder)
            .Select(s => s.ToDto())
            .ToList()
    };

    public static SectionTemplateDto ToDto(this CmsSectionTemplate entity, int usageCount = 0) => new()
    {
        Id = entity.Id,
        SectionTypeId = entity.SectionTypeId,
        SectionTypeKey = entity.SectionTypeKey,
        Name = entity.Name,
        Description = entity.Description,
        Category = entity.Category,
        ThumbnailUrl = entity.ThumbnailUrl,
        ContentJson = entity.ContentJson,
        StyleJson = entity.StyleJson,
        AnimationJson = entity.AnimationJson,
        ResponsiveJson = entity.ResponsiveJson,
        IsSystemTemplate = entity.IsSystemTemplate,
        IsActive = entity.IsActive,
        CreatedAt = entity.CreatedAt,
        UpdatedAt = entity.UpdatedAt,
        UsageCount = usageCount
    };

    public static MediaDto ToDto(this CmsMedia entity, bool isInUse = false) => new()
    {
        Id = entity.Id,
        FileName = entity.FileName,
        StoredFileName = entity.StoredFileName,
        FileExtension = entity.FileExtension,
        MimeType = entity.MimeType,
        FileSizeBytes = entity.FileSizeBytes,
        MediaType = entity.MediaType,
        StorageProvider = entity.StorageProvider,
        PublicUrl = entity.PublicUrl,
        AltText = entity.AltText,
        Title = entity.Title,
        Tags = entity.Tags,
        CreatedAt = entity.CreatedAt,
        CreatedBy = entity.CreatedBy,
        IsInUse = isInUse
    };

    public static MenuDto ToDto(this CmsMenu menu)
    {
        var allItems = (menu.Items ?? Array.Empty<CmsMenuItem>())
            .Where(i => !i.IsDeleted)
            .OrderBy(i => i.SortOrder)
            .Select(i => new MenuItemDto
            {
                Id = i.Id,
                MenuId = i.MenuId,
                ParentId = i.ParentId,
                Label = i.Label,
                Url = i.Url,
                PageSlug = i.PageSlug,
                Target = i.Target,
                Icon = i.Icon,
                Description = i.Description,
                ColumnGroup = i.ColumnGroup,
                IsMegaMenu = i.IsMegaMenu,
                SortOrder = i.SortOrder,
                IsActive = i.IsActive
            })
            .ToList();

        var lookup = allItems.ToDictionary(x => x.Id);
        var roots = new List<MenuItemDto>();

        foreach (var item in allItems)
        {
            if (item.ParentId.HasValue && lookup.TryGetValue(item.ParentId.Value, out var parent))
            {
                parent.Children.Add(item);
            }
            else
            {
                roots.Add(item);
            }
        }

        return new MenuDto
        {
            Id = menu.Id,
            Name = menu.Name,
            Code = menu.Code,
            Location = menu.Location,
            Description = menu.Description,
            IsActive = menu.IsActive,
            Items = roots
        };
    }

    public static GlobalSettingDto ToDto(this CmsGlobalSetting entity) => new()
    {
        Id = entity.Id,
        WebsiteName = entity.WebsiteName,
        Tagline = entity.Tagline,
        LogoMediaId = entity.LogoMediaId,
        LogoUrl = entity.LogoUrl,
        FaviconMediaId = entity.FaviconMediaId,
        FaviconUrl = entity.FaviconUrl,
        PrimaryColor = entity.PrimaryColor,
        SecondaryColor = entity.SecondaryColor,
        AccentColor = entity.AccentColor,
        DefaultFont = entity.DefaultFont,
        TopAnnouncementText = entity.TopAnnouncementText,
        HeaderSettingsJson = entity.HeaderSettingsJson,
        FooterSettingsJson = entity.FooterSettingsJson,
        SocialLinksJson = entity.SocialLinksJson,
        ContactInfoJson = entity.ContactInfoJson,
        DefaultSeoJson = entity.DefaultSeoJson,
        UpdatedAt = entity.UpdatedAt
    };

    public static PageVersionDto ToDto(this CmsPageVersion entity) => new()
    {
        Id = entity.Id,
        PageId = entity.PageId,
        VersionNumber = entity.VersionNumber,
        PageName = entity.PageName,
        Slug = entity.Slug,
        PageTitle = entity.PageTitle,
        MetaTitle = entity.MetaTitle,
        MetaDescription = entity.MetaDescription,
        MetaKeywords = entity.MetaKeywords,
        Status = entity.Status,
        SectionsSnapshotJson = entity.SectionsSnapshotJson,
        ChangeNote = entity.ChangeNote,
        CreatedAt = entity.CreatedAt,
        CreatedBy = entity.CreatedBy
    };

    public static PagePublishHistoryDto ToDto(this CmsPagePublishHistory entity) => new()
    {
        Id = entity.Id,
        PageId = entity.PageId,
        PageName = entity.Page?.PageName,
        Slug = entity.Page?.Slug,
        VersionNumber = entity.VersionNumber,
        Action = entity.Action,
        PerformedBy = entity.PerformedBy,
        ActionAt = entity.ActionAt,
        Notes = entity.Notes,
        SnapshotSummaryJson = entity.SnapshotSummaryJson
    };
}
