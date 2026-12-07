using CMS.Application.Interfaces.Repositories;
using CMS.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore.Storage;

namespace CMS.Infrastructure.Repositories;

public class UnitOfWork : IUnitOfWork
{
    private readonly CmsDbContext _context;
    private IDbContextTransaction? _transaction;

    public UnitOfWork(CmsDbContext context)
    {
        _context = context;
        Pages = new PageRepository(context);
        Sections = new SectionRepository(context);
        SectionTypes = new SectionTypeRepository(context);
        SectionTemplates = new SectionTemplateRepository(context);
        Media = new MediaRepository(context);
        Menus = new MenuRepository(context);
        MenuItems = new MenuItemRepository(context);
        GlobalSettings = new GlobalSettingRepository(context);
        PageVersions = new PageVersionRepository(context);
        PublishHistories = new PagePublishHistoryRepository(context);
        Users = new UserRepository(context);
    }

    public IPageRepository Pages { get; }
    public ISectionRepository Sections { get; }
    public ISectionTypeRepository SectionTypes { get; }
    public ISectionTemplateRepository SectionTemplates { get; }
    public IMediaRepository Media { get; }
    public IMenuRepository Menus { get; }
    public IMenuItemRepository MenuItems { get; }
    public IGlobalSettingRepository GlobalSettings { get; }
    public IPageVersionRepository PageVersions { get; }
    public IPagePublishHistoryRepository PublishHistories { get; }
    public IUserRepository Users { get; }

    public Task<int> SaveChangesAsync(CancellationToken cancellationToken = default)
        => _context.SaveChangesAsync(cancellationToken);

    public async Task BeginTransactionAsync(CancellationToken cancellationToken = default)
    {
        _transaction ??= await _context.Database.BeginTransactionAsync(cancellationToken);
    }

    public async Task CommitTransactionAsync(CancellationToken cancellationToken = default)
    {
        if (_transaction != null)
        {
            await _transaction.CommitAsync(cancellationToken);
            await _transaction.DisposeAsync();
            _transaction = null;
        }
    }

    public async Task RollbackTransactionAsync(CancellationToken cancellationToken = default)
    {
        if (_transaction != null)
        {
            await _transaction.RollbackAsync(cancellationToken);
            await _transaction.DisposeAsync();
            _transaction = null;
        }
    }

    public void Dispose()
    {
        _transaction?.Dispose();
        _context.Dispose();
    }
}
