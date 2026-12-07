using CMS.Application.Common;
using CMS.Application.DTOs.Menus;
using CMS.Application.Interfaces.Repositories;
using CMS.Application.Interfaces.Services;
using CMS.Application.Mappers;
using CMS.Domain.Entities;
using CMS.Shared.Constants;
using CMS.Shared.Exceptions;

namespace CMS.Application.Services;

public class MenuService : IMenuService
{
    private readonly IUnitOfWork _unitOfWork;
    private readonly ICacheService _cacheService;
    private readonly ICurrentUserService _currentUser;

    public MenuService(IUnitOfWork unitOfWork, ICacheService cacheService, ICurrentUserService currentUser)
    {
        _unitOfWork = unitOfWork;
        _cacheService = cacheService;
        _currentUser = currentUser;
    }

    public async Task<IReadOnlyList<MenuDto>> GetAllMenusAsync(CancellationToken cancellationToken = default)
    {
        var menus = await _unitOfWork.Menus.GetAllWithItemsAsync(activeOnly: false, cancellationToken);
        return menus.Select(m => m.ToDto()).ToList();
    }

    public async Task<MenuDto> GetByIdAsync(Guid id, CancellationToken cancellationToken = default)
    {
        var menu = await _unitOfWork.Menus.GetByIdWithItemsAsync(id, cancellationToken)
            ?? throw new NotFoundException("Menu", id);
        return menu.ToDto();
    }

    public async Task<MenuDto> CreateMenuAsync(CreateMenuRequest request, CancellationToken cancellationToken = default)
    {
        var code = SlugHelper.Normalize(request.Code);
        if (!await _unitOfWork.Menus.IsCodeAvailableAsync(code, null, cancellationToken))
            throw new ConflictException($"Menu code '{code}' already exists.");

        var menu = new CmsMenu
        {
            Name = request.Name.Trim(),
            Code = code,
            Location = request.Location,
            Description = request.Description?.Trim(),
            CreatedBy = _currentUser.Username
        };

        await _unitOfWork.Menus.AddAsync(menu, cancellationToken);
        await _unitOfWork.SaveChangesAsync(cancellationToken);
        await InvalidateMenuCachesAsync(cancellationToken);
        return menu.ToDto();
    }

    public async Task<MenuDto> UpdateMenuAsync(Guid id, UpdateMenuRequest request, CancellationToken cancellationToken = default)
    {
        var menu = await _unitOfWork.Menus.GetByIdWithItemsAsync(id, cancellationToken)
            ?? throw new NotFoundException("Menu", id);

        var code = SlugHelper.Normalize(request.Code);
        if (!await _unitOfWork.Menus.IsCodeAvailableAsync(code, id, cancellationToken))
            throw new ConflictException($"Menu code '{code}' already exists.");

        menu.Name = request.Name.Trim();
        menu.Code = code;
        menu.Location = request.Location;
        menu.Description = request.Description?.Trim();
        menu.IsActive = request.IsActive;
        menu.UpdatedBy = _currentUser.Username;

        _unitOfWork.Menus.Update(menu);
        await _unitOfWork.SaveChangesAsync(cancellationToken);
        await InvalidateMenuCachesAsync(cancellationToken);
        return menu.ToDto();
    }

    public async Task DeleteMenuAsync(Guid id, CancellationToken cancellationToken = default)
    {
        var menu = await _unitOfWork.Menus.GetByIdWithItemsAsync(id, cancellationToken)
            ?? throw new NotFoundException("Menu", id);

        foreach (var item in menu.Items.Where(i => !i.IsDeleted))
        {
            _unitOfWork.MenuItems.SoftDelete(item, _currentUser.Username);
        }

        _unitOfWork.Menus.SoftDelete(menu, _currentUser.Username);
        await _unitOfWork.SaveChangesAsync(cancellationToken);
        await InvalidateMenuCachesAsync(cancellationToken);
    }

    public async Task<MenuItemDto> AddMenuItemAsync(CreateMenuItemRequest request, CancellationToken cancellationToken = default)
    {
        var menu = await _unitOfWork.Menus.GetByIdWithItemsAsync(request.MenuId, cancellationToken)
            ?? throw new NotFoundException("Menu", request.MenuId);

        if (request.ParentId.HasValue)
        {
            var parentExists = menu.Items.Any(i => i.Id == request.ParentId.Value && !i.IsDeleted);
            if (!parentExists)
                throw new NotFoundException("Parent MenuItem", request.ParentId.Value);
        }

        var siblings = menu.Items.Where(i => !i.IsDeleted && i.ParentId == request.ParentId).ToList();
        var nextOrder = request.SortOrder ?? (siblings.Count > 0 ? siblings.Max(s => s.SortOrder) + 1 : 1);

        var item = new CmsMenuItem
        {
            MenuId = menu.Id,
            ParentId = request.ParentId,
            Label = request.Label.Trim(),
            Url = request.Url?.Trim(),
            PageSlug = string.IsNullOrWhiteSpace(request.PageSlug) ? null : SlugHelper.Normalize(request.PageSlug),
            Target = request.Target,
            Icon = request.Icon?.Trim(),
            Description = request.Description?.Trim(),
            ColumnGroup = request.ColumnGroup?.Trim(),
            IsMegaMenu = request.IsMegaMenu,
            SortOrder = nextOrder,
            CreatedBy = _currentUser.Username
        };

        await _unitOfWork.MenuItems.AddAsync(item, cancellationToken);
        await _unitOfWork.SaveChangesAsync(cancellationToken);
        await InvalidateMenuCachesAsync(cancellationToken);

        return new MenuItemDto
        {
            Id = item.Id,
            MenuId = item.MenuId,
            ParentId = item.ParentId,
            Label = item.Label,
            Url = item.Url,
            PageSlug = item.PageSlug,
            Target = item.Target,
            Icon = item.Icon,
            Description = item.Description,
            ColumnGroup = item.ColumnGroup,
            IsMegaMenu = item.IsMegaMenu,
            SortOrder = item.SortOrder,
            IsActive = item.IsActive
        };
    }

    public async Task<MenuItemDto> UpdateMenuItemAsync(Guid itemId, UpdateMenuItemRequest request, CancellationToken cancellationToken = default)
    {
        var item = await _unitOfWork.MenuItems.GetByIdAsync(itemId, cancellationToken)
            ?? throw new NotFoundException("MenuItem", itemId);

        if (request.ParentId == itemId)
            throw new BadRequestException("A menu item cannot be its own parent.");

        item.ParentId = request.ParentId;
        item.Label = request.Label.Trim();
        item.Url = request.Url?.Trim();
        item.PageSlug = string.IsNullOrWhiteSpace(request.PageSlug) ? null : SlugHelper.Normalize(request.PageSlug);
        item.Target = request.Target;
        item.Icon = request.Icon?.Trim();
        item.Description = request.Description?.Trim();
        item.ColumnGroup = request.ColumnGroup?.Trim();
        item.IsMegaMenu = request.IsMegaMenu;
        item.SortOrder = request.SortOrder;
        item.IsActive = request.IsActive;
        item.UpdatedBy = _currentUser.Username;

        _unitOfWork.MenuItems.Update(item);
        await _unitOfWork.SaveChangesAsync(cancellationToken);
        await InvalidateMenuCachesAsync(cancellationToken);

        return new MenuItemDto
        {
            Id = item.Id,
            MenuId = item.MenuId,
            ParentId = item.ParentId,
            Label = item.Label,
            Url = item.Url,
            PageSlug = item.PageSlug,
            Target = item.Target,
            Icon = item.Icon,
            Description = item.Description,
            ColumnGroup = item.ColumnGroup,
            IsMegaMenu = item.IsMegaMenu,
            SortOrder = item.SortOrder,
            IsActive = item.IsActive
        };
    }

    public async Task DeleteMenuItemAsync(Guid itemId, CancellationToken cancellationToken = default)
    {
        var item = await _unitOfWork.MenuItems.GetByIdAsync(itemId, cancellationToken)
            ?? throw new NotFoundException("MenuItem", itemId);

        var allItems = await _unitOfWork.MenuItems.GetByMenuIdOrderedAsync(item.MenuId, cancellationToken);
        DeleteSubtree(item.Id, allItems);

        _unitOfWork.MenuItems.SoftDelete(item, _currentUser.Username);
        await _unitOfWork.SaveChangesAsync(cancellationToken);
        await InvalidateMenuCachesAsync(cancellationToken);
    }

    public async Task<MenuDto> ReorderMenuItemsAsync(ReorderMenuItemsRequest request, CancellationToken cancellationToken = default)
    {
        var menu = await _unitOfWork.Menus.GetByIdWithItemsAsync(request.MenuId, cancellationToken)
            ?? throw new NotFoundException("Menu", request.MenuId);

        var map = menu.Items.Where(i => !i.IsDeleted).ToDictionary(i => i.Id);
        foreach (var entry in request.Items)
        {
            if (map.TryGetValue(entry.MenuItemId, out var item))
            {
                if (entry.ParentId == item.Id)
                    throw new BadRequestException("A menu item cannot be its own parent.");

                item.ParentId = entry.ParentId;
                item.SortOrder = entry.SortOrder;
                item.UpdatedBy = _currentUser.Username;
                _unitOfWork.MenuItems.Update(item);
            }
        }

        await _unitOfWork.SaveChangesAsync(cancellationToken);
        await InvalidateMenuCachesAsync(cancellationToken);
        var updated = await _unitOfWork.Menus.GetByIdWithItemsAsync(request.MenuId, cancellationToken);
        return updated!.ToDto();
    }

    private void DeleteSubtree(Guid parentId, IReadOnlyList<CmsMenuItem> allItems)
    {
        foreach (var child in allItems.Where(i => i.ParentId == parentId))
        {
            DeleteSubtree(child.Id, allItems);
            _unitOfWork.MenuItems.SoftDelete(child, _currentUser.Username);
        }
    }

    private async Task InvalidateMenuCachesAsync(CancellationToken cancellationToken)
    {
        await _cacheService.RemoveAsync(CmsConstants.CacheKeys.PublicAllMenus, cancellationToken);
        await _cacheService.RemoveByPrefixAsync(CmsConstants.CacheKeys.PublicPagePrefix, cancellationToken);
    }
}
