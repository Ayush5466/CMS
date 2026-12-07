using CMS.Application.DTOs.Pages;
using CMS.Application.Interfaces.Services;
using CMS.Domain.Enums;
using CMS.Shared.Common;
using CMS.Shared.Constants;
using FluentValidation;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace CMS.API.Controllers;

[ApiController]
[Route("api/cms/pages")]
[Authorize(Roles = CmsConstants.Roles.Admin)]
public class PagesController : CmsBaseController
{
    private readonly IPageService _pageService;
    private readonly IValidator<CreatePageRequest> _createValidator;
    private readonly IValidator<UpdatePageRequest> _updateValidator;
    private readonly IValidator<SaveDraftRequest> _saveDraftValidator;

    public PagesController(
        IPageService pageService,
        IValidator<CreatePageRequest> createValidator,
        IValidator<UpdatePageRequest> updateValidator,
        IValidator<SaveDraftRequest> saveDraftValidator)
    {
        _pageService = pageService;
        _createValidator = createValidator;
        _updateValidator = updateValidator;
        _saveDraftValidator = saveDraftValidator;
    }

    [HttpGet]
    [ProducesResponseType(typeof(ApiResponse<PagedResult<PageSummaryDto>>), StatusCodes.Status200OK)]
    public async Task<IActionResult> GetAll(
        [FromQuery] PaginationRequest pagination,
        [FromQuery] PageStatus? status,
        CancellationToken cancellationToken)
    {
        var result = await _pageService.GetAllAsync(pagination, status, cancellationToken);
        return OkResponse(result);
    }

    [HttpGet("{id:guid}")]
    [ProducesResponseType(typeof(ApiResponse<PageDetailDto>), StatusCodes.Status200OK)]
    public async Task<IActionResult> GetById(Guid id, CancellationToken cancellationToken)
    {
        var page = await _pageService.GetByIdAsync(id, cancellationToken);
        return OkResponse(page);
    }

    [HttpGet("by-slug/{slug}")]
    [ProducesResponseType(typeof(ApiResponse<PageDetailDto>), StatusCodes.Status200OK)]
    public async Task<IActionResult> GetBySlug(string slug, CancellationToken cancellationToken)
    {
        var page = await _pageService.GetBySlugAsync(slug, cancellationToken);
        return OkResponse(page);
    }

    [HttpGet("check-slug")]
    [ProducesResponseType(typeof(ApiResponse<SlugAvailabilityDto>), StatusCodes.Status200OK)]
    public async Task<IActionResult> CheckSlug(
        [FromQuery] string slug,
        [FromQuery] Guid? excludePageId,
        CancellationToken cancellationToken)
    {
        var result = await _pageService.CheckSlugAvailabilityAsync(slug, excludePageId, cancellationToken);
        return OkResponse(result);
    }

    [HttpPost]
    [ProducesResponseType(typeof(ApiResponse<PageDetailDto>), StatusCodes.Status201Created)]
    public async Task<IActionResult> Create([FromBody] CreatePageRequest request, CancellationToken cancellationToken)
    {
        await ValidateAsync(_createValidator, request, cancellationToken);
        var created = await _pageService.CreateAsync(request, cancellationToken);
        return CreatedResponse(created, "Page created successfully.");
    }

    [HttpPut("{id:guid}")]
    [ProducesResponseType(typeof(ApiResponse<PageDetailDto>), StatusCodes.Status200OK)]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdatePageRequest request, CancellationToken cancellationToken)
    {
        await ValidateAsync(_updateValidator, request, cancellationToken);
        var updated = await _pageService.UpdateAsync(id, request, cancellationToken);
        return OkResponse(updated, "Page updated successfully.");
    }

    [HttpDelete("{id:guid}")]
    [ProducesResponseType(typeof(ApiResponse), StatusCodes.Status200OK)]
    public async Task<IActionResult> Delete(Guid id, CancellationToken cancellationToken)
    {
        await _pageService.DeleteAsync(id, cancellationToken);
        return Ok(ApiResponse.OkMessage("Page deleted successfully."));
    }

    [HttpPost("{id:guid}/draft")]
    [ProducesResponseType(typeof(ApiResponse<PageDetailDto>), StatusCodes.Status200OK)]
    public async Task<IActionResult> SaveDraft(Guid id, [FromBody] SaveDraftRequest request, CancellationToken cancellationToken)
    {
        await ValidateAsync(_saveDraftValidator, request, cancellationToken);
        var saved = await _pageService.SaveDraftAsync(id, request, cancellationToken);
        return OkResponse(saved, "Draft saved successfully.");
    }

    [HttpPost("{id:guid}/publish")]
    [ProducesResponseType(typeof(ApiResponse<PageDetailDto>), StatusCodes.Status200OK)]
    public async Task<IActionResult> Publish(Guid id, [FromBody] PublishPageRequest? request, CancellationToken cancellationToken)
    {
        var published = await _pageService.PublishAsync(id, request, cancellationToken);
        return OkResponse(published, "Page published successfully.");
    }

    [HttpPost("{id:guid}/unpublish")]
    [ProducesResponseType(typeof(ApiResponse<PageDetailDto>), StatusCodes.Status200OK)]
    public async Task<IActionResult> Unpublish(Guid id, [FromBody] PublishPageRequest? request, CancellationToken cancellationToken)
    {
        var unpublished = await _pageService.UnpublishAsync(id, request, cancellationToken);
        return OkResponse(unpublished, "Page unpublished successfully.");
    }

    [HttpPost("{id:guid}/duplicate")]
    [ProducesResponseType(typeof(ApiResponse<PageDetailDto>), StatusCodes.Status201Created)]
    public async Task<IActionResult> Duplicate(Guid id, CancellationToken cancellationToken)
    {
        var copy = await _pageService.DuplicateAsync(id, cancellationToken);
        return CreatedResponse(copy, "Page duplicated successfully.");
    }
}
