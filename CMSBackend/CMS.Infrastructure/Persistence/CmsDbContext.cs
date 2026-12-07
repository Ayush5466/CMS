using CMS.Application.Interfaces.Services;
using CMS.Domain.Common;
using CMS.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace CMS.Infrastructure.Persistence;

public class CmsDbContext : DbContext
{
    private readonly ICurrentUserService? _currentUserService;

    public CmsDbContext(DbContextOptions<CmsDbContext> options, ICurrentUserService? currentUserService = null)
        : base(options)
    {
        _currentUserService = currentUserService;
    }

    public DbSet<CmsPage> CmsPages => Set<CmsPage>();
    public DbSet<CmsSection> CmsSections => Set<CmsSection>();
    public DbSet<CmsSectionType> CmsSectionTypes => Set<CmsSectionType>();
    public DbSet<CmsSectionTemplate> CmsSectionTemplates => Set<CmsSectionTemplate>();
    public DbSet<CmsMedia> CmsMedia => Set<CmsMedia>();
    public DbSet<CmsMenu> CmsMenus => Set<CmsMenu>();
    public DbSet<CmsMenuItem> CmsMenuItems => Set<CmsMenuItem>();
    public DbSet<CmsGlobalSetting> CmsGlobalSettings => Set<CmsGlobalSetting>();
    public DbSet<CmsPageVersion> CmsPageVersions => Set<CmsPageVersion>();
    public DbSet<CmsPagePublishHistory> CmsPagePublishHistories => Set<CmsPagePublishHistory>();
    public DbSet<CmsUser> CmsUsers => Set<CmsUser>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);
        modelBuilder.ApplyConfigurationsFromAssembly(typeof(CmsDbContext).Assembly);

        // Global soft-delete query filters
        modelBuilder.Entity<CmsPage>().HasQueryFilter(e => !e.IsDeleted);
        modelBuilder.Entity<CmsSection>().HasQueryFilter(e => !e.IsDeleted);
        modelBuilder.Entity<CmsSectionType>().HasQueryFilter(e => !e.IsDeleted);
        modelBuilder.Entity<CmsSectionTemplate>().HasQueryFilter(e => !e.IsDeleted);
        modelBuilder.Entity<CmsMedia>().HasQueryFilter(e => !e.IsDeleted);
        modelBuilder.Entity<CmsMenu>().HasQueryFilter(e => !e.IsDeleted);
        modelBuilder.Entity<CmsMenuItem>().HasQueryFilter(e => !e.IsDeleted);
        modelBuilder.Entity<CmsGlobalSetting>().HasQueryFilter(e => !e.IsDeleted);
        modelBuilder.Entity<CmsPageVersion>().HasQueryFilter(e => !e.IsDeleted);
        modelBuilder.Entity<CmsPagePublishHistory>().HasQueryFilter(e => !e.IsDeleted);
        modelBuilder.Entity<CmsUser>().HasQueryFilter(e => !e.IsDeleted);
    }

    public override Task<int> SaveChangesAsync(CancellationToken cancellationToken = default)
    {
        var now = DateTime.UtcNow;
        var user = _currentUserService?.Username ?? "System";

        foreach (var entry in ChangeTracker.Entries<AuditableEntity>())
        {
            switch (entry.State)
            {
                case EntityState.Added:
                    if (entry.Entity.Id == Guid.Empty)
                        entry.Entity.Id = Guid.NewGuid();
                    entry.Entity.CreatedAt = now;
                    entry.Entity.CreatedBy ??= user;
                    break;

                case EntityState.Modified:
                    entry.Entity.UpdatedAt = now;
                    entry.Entity.UpdatedBy ??= user;
                    break;
            }
        }

        return base.SaveChangesAsync(cancellationToken);
    }
}
