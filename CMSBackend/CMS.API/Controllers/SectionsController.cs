using CMS.Application.DTOs.Sections;
using CMS.Application.Interfaces.Services;
using CMS.Shared.Common;
using CMS.Shared.Constants;
using FluentValidation;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace CMS.API.Controllers;

[ApiController]
[Route("api/cms/sections")]
[Authorize(Roles = CmsConstants.Roles.Admin)]
public class SectionsController : CmsBaseController
{
    private readonly ISectionService _sectionService;
    private readonly IValidator<CreateSectionRequest> _createValidator;
    private readonly IValidator<UpdateSectionRequest> _updateValidator;
    private readonly IValidator<ReorderSectionsRequest> _reorderValidator;

    public SectionsController(
        ISectionService sectionService,
        IValidator<CreateSectionRequest> createValidator,
        IValidator<UpdateSectionRequest> updateValidator,
        IValidator<ReorderSectionsRequest> reorderValidator)
    {
        _sectionService = sectionService;
        _createValidator = createValidator;
        _updateValidator = updateValidator;
        _reorderValidator = reorderValidator;
    }

    [HttpGet("types")]
    [ProducesResponseType(typeof(ApiResponse<IReadOnlyList<SectionTypeDto>>), StatusCodes.Status200OK)]
    public async Task<IActionResult> GetSectionTypes(CancellationToken cancellationToken)
    {
        var types = await _sectionService.GetSectionTypesAsync(cancellationToken);
        return OkResponse(types);
    }

    [HttpGet("by-page/{pageId:guid}")]
    [ProducesResponseType(typeof(ApiResponse<IReadOnlyList<SectionDto>>), StatusCodes.Status200OK)]
    public async Task<IActionResult> GetByPage(Guid pageId, CancellationToken cancellationToken)
    {
        var sections = await _sectionService.GetByPageIdAsync(pageId, cancellationToken);
        return OkResponse(sections);
    }

    [HttpPost]
    [ProducesResponseType(typeof(ApiResponse<SectionDto>), StatusCodes.Status201Created)]
    public async Task<IActionResult> Add([FromBody] CreateSectionRequest request, CancellationToken cancellationToken)
    {
        await ValidateAsync(_createValidator, request, cancellationToken);
        var section = await _sectionService.AddSectionAsync(request, cancellationToken);
        return CreatedResponse(section, "Section added successfully.");
    }

    [HttpPut("{id:guid}")]
    [ProducesResponseType(typeof(ApiResponse<SectionDto>), StatusCodes.Status200OK)]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdateSectionRequest request, CancellationToken cancellationToken)
    {
        await ValidateAsync(_updateValidator, request, cancellationToken);
        var section = await _sectionService.UpdateSectionAsync(id, request, cancellationToken);
        return OkResponse(section, "Section updated successfully.");
    }

    [HttpDelete("{id:guid}")]
    [ProducesResponseType(typeof(ApiResponse), StatusCodes.Status200OK)]
    public async Task<IActionResult> Delete(Guid id, CancellationToken cancellationToken)
    {
        await _sectionService.DeleteSectionAsync(id, cancellationToken);
        return Ok(ApiResponse.OkMessage("Section deleted successfully."));
    }

    [HttpPost("{id:guid}/duplicate")]
    [ProducesResponseType(typeof(ApiResponse<SectionDto>), StatusCodes.Status201Created)]
    public async Task<IActionResult> Duplicate(Guid id, CancellationToken cancellationToken)
    {
        var copy = await _sectionService.DuplicateSectionAsync(id, cancellationToken);
        return CreatedResponse(copy, "Section duplicated successfully.");
    }

    [HttpPut("reorder")]
    [ProducesResponseType(typeof(ApiResponse<IReadOnlyList<SectionDto>>), StatusCodes.Status200OK)]
    public async Task<IActionResult> Reorder([FromBody] ReorderSectionsRequest request, CancellationToken cancellationToken)
    {
        await ValidateAsync(_reorderValidator, request, cancellationToken);
        var result = await _sectionService.ReorderSectionsAsync(request, cancellationToken);
        return OkResponse(result, "Sections reordered successfully.");
    }

    [HttpPatch("{id:guid}/visibility")]
    [ProducesResponseType(typeof(ApiResponse<SectionDto>), StatusCodes.Status200OK)]
    public async Task<IActionResult> ToggleVisibility(Guid id, [FromBody] ToggleSectionVisibilityRequest request, CancellationToken cancellationToken)
    {
        var section = await _sectionService.ToggleVisibilityAsync(id, request.IsVisible, cancellationToken);
        return OkResponse(section, "Section visibility updated.");
    }
}
