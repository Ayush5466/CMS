using CMS.Application.DTOs.Menus;
using CMS.Application.Interfaces.Services;
using CMS.Shared.Common;
using CMS.Shared.Constants;
using FluentValidation;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace CMS.API.Controllers;

[ApiController]
[Route("api/cms/menus")]
[Authorize(Roles = CmsConstants.Roles.Admin)]
public class MenusController : CmsBaseController
{
    private readonly IMenuService _menuService;
    private readonly IValidator<CreateMenuRequest> _createMenuValidator;
    private readonly IValidator<UpdateMenuRequest> _updateMenuValidator;
    private readonly IValidator<CreateMenuItemRequest> _createItemValidator;
    private readonly IValidator<UpdateMenuItemRequest> _updateItemValidator;

    public MenusController(
        IMenuService menuService,
        IValidator<CreateMenuRequest> createMenuValidator,
        IValidator<UpdateMenuRequest> updateMenuValidator,
        IValidator<CreateMenuItemRequest> createItemValidator,
        IValidator<UpdateMenuItemRequest> updateItemValidator)
    {
        _menuService = menuService;
        _createMenuValidator = createMenuValidator;
        _updateMenuValidator = updateMenuValidator;
        _createItemValidator = createItemValidator;
        _updateItemValidator = updateItemValidator;
    }

    [HttpGet]
    [ProducesResponseType(typeof(ApiResponse<IReadOnlyList<MenuDto>>), StatusCodes.Status200OK)]
    public async Task<IActionResult> GetAll(CancellationToken cancellationToken)
    {
        var menus = await _menuService.GetAllMenusAsync(cancellationToken);
        return OkResponse(menus);
    }

    [HttpGet("{id:guid}")]
    [ProducesResponseType(typeof(ApiResponse<MenuDto>), StatusCodes.Status200OK)]
    public async Task<IActionResult> GetById(Guid id, CancellationToken cancellationToken)
    {
        var menu = await _menuService.GetByIdAsync(id, cancellationToken);
        return OkResponse(menu);
    }

    [HttpPost]
    [ProducesResponseType(typeof(ApiResponse<MenuDto>), StatusCodes.Status201Created)]
    public async Task<IActionResult> Create([FromBody] CreateMenuRequest request, CancellationToken cancellationToken)
    {
        await ValidateAsync(_createMenuValidator, request, cancellationToken);
        var menu = await _menuService.CreateMenuAsync(request, cancellationToken);
        return CreatedResponse(menu, "Menu created successfully.");
    }

    [HttpPut("{id:guid}")]
    [ProducesResponseType(typeof(ApiResponse<MenuDto>), StatusCodes.Status200OK)]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdateMenuRequest request, CancellationToken cancellationToken)
    {
        await ValidateAsync(_updateMenuValidator, request, cancellationToken);
        var menu = await _menuService.UpdateMenuAsync(id, request, cancellationToken);
        return OkResponse(menu, "Menu updated successfully.");
    }

    [HttpDelete("{id:guid}")]
    [ProducesResponseType(typeof(ApiResponse), StatusCodes.Status200OK)]
    public async Task<IActionResult> Delete(Guid id, CancellationToken cancellationToken)
    {
        await _menuService.DeleteMenuAsync(id, cancellationToken);
        return Ok(ApiResponse.OkMessage("Menu deleted successfully."));
    }

    [HttpPost("items")]
    [ProducesResponseType(typeof(ApiResponse<MenuItemDto>), StatusCodes.Status201Created)]
    public async Task<IActionResult> AddItem([FromBody] CreateMenuItemRequest request, CancellationToken cancellationToken)
    {
        await ValidateAsync(_createItemValidator, request, cancellationToken);
        var item = await _menuService.AddMenuItemAsync(request, cancellationToken);
        return CreatedResponse(item, "Menu item added successfully.");
    }

    [HttpPut("items/{itemId:guid}")]
    [ProducesResponseType(typeof(ApiResponse<MenuItemDto>), StatusCodes.Status200OK)]
    public async Task<IActionResult> UpdateItem(Guid itemId, [FromBody] UpdateMenuItemRequest request, CancellationToken cancellationToken)
    {
        await ValidateAsync(_updateItemValidator, request, cancellationToken);
        var item = await _menuService.UpdateMenuItemAsync(itemId, request, cancellationToken);
        return OkResponse(item, "Menu item updated successfully.");
    }

    [HttpDelete("items/{itemId:guid}")]
    [ProducesResponseType(typeof(ApiResponse), StatusCodes.Status200OK)]
    public async Task<IActionResult> DeleteItem(Guid itemId, CancellationToken cancellationToken)
    {
        await _menuService.DeleteMenuItemAsync(itemId, cancellationToken);
        return Ok(ApiResponse.OkMessage("Menu item deleted successfully."));
    }

    [HttpPut("items/reorder")]
    [ProducesResponseType(typeof(ApiResponse<MenuDto>), StatusCodes.Status200OK)]
    public async Task<IActionResult> ReorderItems([FromBody] ReorderMenuItemsRequest request, CancellationToken cancellationToken)
    {
        var menu = await _menuService.ReorderMenuItemsAsync(request, cancellationToken);
        return OkResponse(menu, "Menu items reordered successfully.");
    }
}
