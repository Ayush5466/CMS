using CMS.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace CMS.Infrastructure.Persistence.Configurations;

public class CmsPageConfiguration : IEntityTypeConfiguration<CmsPage>
{
    public void Configure(EntityTypeBuilder<CmsPage> builder)
    {
        builder.ToTable("CmsPages");
        builder.HasKey(x => x.Id);

        builder.Property(x => x.PageName).IsRequired().HasMaxLength(150);
        builder.Property(x => x.Slug).IsRequired().HasMaxLength(200);
        builder.Property(x => x.PageTitle).IsRequired().HasMaxLength(250);
        builder.Property(x => x.MetaTitle).HasMaxLength(250);
        builder.Property(x => x.MetaDescription).HasMaxLength(500);
        builder.Property(x => x.MetaKeywords).HasMaxLength(500);
        builder.Property(x => x.OgImageUrl).HasMaxLength(500);
        builder.Property(x => x.CreatedBy).HasMaxLength(100);
        builder.Property(x => x.UpdatedBy).HasMaxLength(100);

        builder.HasIndex(x => x.Slug)
            .IsUnique()
            .HasFilter("[IsDeleted] = 0")
            .HasDatabaseName("IX_CmsPages_Slug_UniqueActive");

        builder.HasIndex(x => new { x.IsPublished, x.Status, x.IsDeleted })
            .HasDatabaseName("IX_CmsPages_PublishStatus");
    }
}

public class CmsSectionTypeConfiguration : IEntityTypeConfiguration<CmsSectionType>
{
    public void Configure(EntityTypeBuilder<CmsSectionType> builder)
    {
        builder.ToTable("CmsSectionTypes");
        builder.HasKey(x => x.Id);

        builder.Property(x => x.TypeKey).IsRequired().HasMaxLength(60);
        builder.Property(x => x.DisplayName).IsRequired().HasMaxLength(120);
        builder.Property(x => x.Description).HasMaxLength(500);
        builder.Property(x => x.Category).IsRequired().HasMaxLength(80);
        builder.Property(x => x.Icon).HasMaxLength(80);
        builder.Property(x => x.DefaultContentJson).IsRequired().HasColumnType("nvarchar(max)");
        builder.Property(x => x.DefaultStyleJson).IsRequired().HasColumnType("nvarchar(max)");
        builder.Property(x => x.DefaultAnimationJson).IsRequired().HasColumnType("nvarchar(max)");
        builder.Property(x => x.DefaultResponsiveJson).IsRequired().HasColumnType("nvarchar(max)");
        builder.Property(x => x.SchemaJson).IsRequired().HasColumnType("nvarchar(max)");

        builder.HasIndex(x => x.TypeKey)
            .IsUnique()
            .HasFilter("[IsDeleted] = 0");
    }
}

public class CmsSectionTemplateConfiguration : IEntityTypeConfiguration<CmsSectionTemplate>
{
    public void Configure(EntityTypeBuilder<CmsSectionTemplate> builder)
    {
        builder.ToTable("CmsSectionTemplates");
        builder.HasKey(x => x.Id);

        builder.Property(x => x.SectionTypeKey).IsRequired().HasMaxLength(60);
        builder.Property(x => x.Name).IsRequired().HasMaxLength(150);
        builder.Property(x => x.Description).HasMaxLength(500);
        builder.Property(x => x.Category).IsRequired().HasMaxLength(80);
        builder.Property(x => x.ThumbnailUrl).HasMaxLength(500);
        builder.Property(x => x.ContentJson).IsRequired().HasColumnType("nvarchar(max)");
        builder.Property(x => x.StyleJson).IsRequired().HasColumnType("nvarchar(max)");
        builder.Property(x => x.AnimationJson).IsRequired().HasColumnType("nvarchar(max)");
        builder.Property(x => x.ResponsiveJson).IsRequired().HasColumnType("nvarchar(max)");

        builder.HasOne(x => x.SectionType)
            .WithMany(x => x.Templates)
            .HasForeignKey(x => x.SectionTypeId)
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasIndex(x => new { x.SectionTypeKey, x.Category });
    }
}

public class CmsSectionConfiguration : IEntityTypeConfiguration<CmsSection>
{
    public void Configure(EntityTypeBuilder<CmsSection> builder)
    {
        builder.ToTable("CmsSections", t =>
        {
            t.HasCheckConstraint("CK_CmsSections_ContentJson", "ISJSON([SectionContentJson]) = 1");
            t.HasCheckConstraint("CK_CmsSections_StyleJson", "ISJSON([SectionStyleJson]) = 1");
            t.HasCheckConstraint("CK_CmsSections_AnimationJson", "ISJSON([AnimationJson]) = 1");
            t.HasCheckConstraint("CK_CmsSections_ResponsiveJson", "ISJSON([ResponsiveJson]) = 1");
        });
        builder.HasKey(x => x.Id);

        builder.Property(x => x.SectionType).IsRequired().HasMaxLength(60);
        builder.Property(x => x.SectionName).IsRequired().HasMaxLength(150);
        builder.Property(x => x.SectionContentJson).IsRequired().HasColumnType("nvarchar(max)");
        builder.Property(x => x.SectionStyleJson).IsRequired().HasColumnType("nvarchar(max)");
        builder.Property(x => x.AnimationJson).IsRequired().HasColumnType("nvarchar(max)");
        builder.Property(x => x.ResponsiveJson).IsRequired().HasColumnType("nvarchar(max)");

        builder.HasOne(x => x.Page)
            .WithMany(x => x.Sections)
            .HasForeignKey(x => x.PageId)
            .OnDelete(DeleteBehavior.Cascade);

        builder.HasOne(x => x.SectionTypeEntity)
            .WithMany(x => x.Sections)
            .HasForeignKey(x => x.SectionTypeId)
            .OnDelete(DeleteBehavior.SetNull);

        builder.HasOne(x => x.Template)
            .WithMany(x => x.Sections)
            .HasForeignKey(x => x.TemplateId)
            .OnDelete(DeleteBehavior.NoAction);

        builder.HasIndex(x => new { x.PageId, x.SectionOrder, x.IsDeleted })
            .HasDatabaseName("IX_CmsSections_PageOrder");
    }
}

public class CmsMediaConfiguration : IEntityTypeConfiguration<CmsMedia>
{
    public void Configure(EntityTypeBuilder<CmsMedia> builder)
    {
        builder.ToTable("CmsMedia");
        builder.HasKey(x => x.Id);

        builder.Property(x => x.FileName).IsRequired().HasMaxLength(255);
        builder.Property(x => x.StoredFileName).IsRequired().HasMaxLength(255);
        builder.Property(x => x.FileExtension).IsRequired().HasMaxLength(20);
        builder.Property(x => x.MimeType).IsRequired().HasMaxLength(100);
        builder.Property(x => x.StorageProvider).IsRequired().HasMaxLength(50);
        builder.Property(x => x.RelativePath).IsRequired().HasMaxLength(500);
        builder.Property(x => x.PublicUrl).IsRequired().HasMaxLength(500);
        builder.Property(x => x.AltText).HasMaxLength(250);
        builder.Property(x => x.Title).HasMaxLength(250);
        builder.Property(x => x.Tags).HasMaxLength(500);

        builder.HasIndex(x => new { x.MediaType, x.IsDeleted });
        builder.HasIndex(x => x.CreatedAt);
    }
}

public class CmsMenuConfiguration : IEntityTypeConfiguration<CmsMenu>
{
    public void Configure(EntityTypeBuilder<CmsMenu> builder)
    {
        builder.ToTable("CmsMenus");
        builder.HasKey(x => x.Id);

        builder.Property(x => x.Name).IsRequired().HasMaxLength(100);
        builder.Property(x => x.Code).IsRequired().HasMaxLength(60);
        builder.Property(x => x.Description).HasMaxLength(300);

        builder.HasIndex(x => x.Code)
            .IsUnique()
            .HasFilter("[IsDeleted] = 0");
    }
}

public class CmsMenuItemConfiguration : IEntityTypeConfiguration<CmsMenuItem>
{
    public void Configure(EntityTypeBuilder<CmsMenuItem> builder)
    {
        builder.ToTable("CmsMenuItems");
        builder.HasKey(x => x.Id);

        builder.Property(x => x.Label).IsRequired().HasMaxLength(120);
        builder.Property(x => x.Url).HasMaxLength(500);
        builder.Property(x => x.PageSlug).HasMaxLength(200);
        builder.Property(x => x.Target).IsRequired().HasMaxLength(20);
        builder.Property(x => x.Icon).HasMaxLength(100);
        builder.Property(x => x.Description).HasMaxLength(300);
        builder.Property(x => x.ColumnGroup).HasMaxLength(120);

        builder.HasOne(x => x.Menu)
            .WithMany(x => x.Items)
            .HasForeignKey(x => x.MenuId)
            .OnDelete(DeleteBehavior.Cascade);

        builder.HasOne(x => x.Parent)
            .WithMany(x => x.Children)
            .HasForeignKey(x => x.ParentId)
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasIndex(x => new { x.MenuId, x.ParentId, x.SortOrder });
    }
}

public class CmsGlobalSettingConfiguration : IEntityTypeConfiguration<CmsGlobalSetting>
{
    public void Configure(EntityTypeBuilder<CmsGlobalSetting> builder)
    {
        builder.ToTable("CmsGlobalSettings");
        builder.HasKey(x => x.Id);

        builder.Property(x => x.WebsiteName).IsRequired().HasMaxLength(150);
        builder.Property(x => x.Tagline).HasMaxLength(250);
        builder.Property(x => x.LogoUrl).HasMaxLength(500);
        builder.Property(x => x.FaviconUrl).HasMaxLength(500);
        builder.Property(x => x.PrimaryColor).IsRequired().HasMaxLength(30);
        builder.Property(x => x.SecondaryColor).IsRequired().HasMaxLength(30);
        builder.Property(x => x.AccentColor).IsRequired().HasMaxLength(30);
        builder.Property(x => x.DefaultFont).IsRequired().HasMaxLength(100);
        builder.Property(x => x.TopAnnouncementText).HasMaxLength(500);
        builder.Property(x => x.HeaderSettingsJson).IsRequired().HasColumnType("nvarchar(max)");
        builder.Property(x => x.FooterSettingsJson).IsRequired().HasColumnType("nvarchar(max)");
        builder.Property(x => x.SocialLinksJson).IsRequired().HasColumnType("nvarchar(max)");
        builder.Property(x => x.ContactInfoJson).IsRequired().HasColumnType("nvarchar(max)");
        builder.Property(x => x.DefaultSeoJson).IsRequired().HasColumnType("nvarchar(max)");
    }
}

public class CmsPageVersionConfiguration : IEntityTypeConfiguration<CmsPageVersion>
{
    public void Configure(EntityTypeBuilder<CmsPageVersion> builder)
    {
        builder.ToTable("CmsPageVersions");
        builder.HasKey(x => x.Id);

        builder.Property(x => x.PageName).IsRequired().HasMaxLength(150);
        builder.Property(x => x.Slug).IsRequired().HasMaxLength(200);
        builder.Property(x => x.PageTitle).IsRequired().HasMaxLength(250);
        builder.Property(x => x.MetaTitle).HasMaxLength(250);
        builder.Property(x => x.MetaDescription).HasMaxLength(500);
        builder.Property(x => x.MetaKeywords).HasMaxLength(500);
        builder.Property(x => x.SectionsSnapshotJson).IsRequired().HasColumnType("nvarchar(max)");
        builder.Property(x => x.ChangeNote).HasMaxLength(300);

        builder.HasOne(x => x.Page)
            .WithMany(x => x.Versions)
            .HasForeignKey(x => x.PageId)
            .OnDelete(DeleteBehavior.Cascade);

        builder.HasIndex(x => new { x.PageId, x.VersionNumber }).IsUnique();
    }
}

public class CmsPagePublishHistoryConfiguration : IEntityTypeConfiguration<CmsPagePublishHistory>
{
    public void Configure(EntityTypeBuilder<CmsPagePublishHistory> builder)
    {
        builder.ToTable("CmsPagePublishHistories");
        builder.HasKey(x => x.Id);

        builder.Property(x => x.PerformedBy).IsRequired().HasMaxLength(100);
        builder.Property(x => x.Notes).HasMaxLength(500);
        builder.Property(x => x.SnapshotSummaryJson).IsRequired().HasColumnType("nvarchar(max)");

        builder.HasOne(x => x.Page)
            .WithMany(x => x.PublishHistories)
            .HasForeignKey(x => x.PageId)
            .OnDelete(DeleteBehavior.Cascade);

        builder.HasIndex(x => new { x.PageId, x.ActionAt });
    }
}

public class CmsUserConfiguration : IEntityTypeConfiguration<CmsUser>
{
    public void Configure(EntityTypeBuilder<CmsUser> builder)
    {
        builder.ToTable("CmsUsers");
        builder.HasKey(x => x.Id);

        builder.Property(x => x.Username).IsRequired().HasMaxLength(80);
        builder.Property(x => x.Email).IsRequired().HasMaxLength(150);
        builder.Property(x => x.PasswordHash).IsRequired().HasMaxLength(500);
        builder.Property(x => x.FullName).IsRequired().HasMaxLength(150);
        builder.Property(x => x.Role).IsRequired().HasMaxLength(50);

        builder.HasIndex(x => x.Username).IsUnique();
        builder.HasIndex(x => x.Email).IsUnique();
    }
}
