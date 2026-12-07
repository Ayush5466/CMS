using CMS.Application.DTOs.SectionTemplates;
using CMS.Application.Interfaces.Services;
using CMS.Shared.Common;
using CMS.Shared.Constants;
using FluentValidation;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace CMS.API.Controllers;

[ApiController]
[Route("api/cms/section-templates")]
[Authorize(Roles = CmsConstants.Roles.Admin)]
public class SectionTemplatesController : CmsBaseController
{
    private readonly ISectionTemplateService _templateService;
    private readonly IValidator<CreateSectionTemplateRequest> _createValidator;
    private readonly IValidator<UpdateSectionTemplateRequest> _updateValidator;
    private readonly IValidator<SaveSectionAsTemplateRequest> _saveFromSectionValidator;

    public SectionTemplatesController(
        ISectionTemplateService templateService,
        IValidator<CreateSectionTemplateRequest> createValidator,
        IValidator<UpdateSectionTemplateRequest> updateValidator,
        IValidator<SaveSectionAsTemplateRequest> saveFromSectionValidator)
    {
        _templateService = templateService;
        _createValidator = createValidator;
        _updateValidator = updateValidator;
        _saveFromSectionValidator = saveFromSectionValidator;
    }

    [HttpGet]
    [ProducesResponseType(typeof(ApiResponse<IReadOnlyList<SectionTemplateDto>>), StatusCodes.Status200OK)]
    public async Task<IActionResult> GetAll([FromQuery] string? sectionType, [FromQuery] string? category, CancellationToken cancellationToken)
    {
        var templates = await _templateService.GetTemplatesAsync(sectionType, category, cancellationToken);
        return OkResponse(templates);
    }

    [HttpGet("{id:guid}")]
    [ProducesResponseType(typeof(ApiResponse<SectionTemplateDto>), StatusCodes.Status200OK)]
    public async Task<IActionResult> GetById(Guid id, CancellationToken cancellationToken)
    {
        var template = await _templateService.GetByIdAsync(id, cancellationToken);
        return OkResponse(template);
    }

    [HttpPost]
    [ProducesResponseType(typeof(ApiResponse<SectionTemplateDto>), StatusCodes.Status201Created)]
    public async Task<IActionResult> Create([FromBody] CreateSectionTemplateRequest request, CancellationToken cancellationToken)
    {
        await ValidateAsync(_createValidator, request, cancellationToken);
        var template = await _templateService.CreateAsync(request, cancellationToken);
        return CreatedResponse(template, "Section template created successfully.");
    }

    [HttpPut("{id:guid}")]
    [ProducesResponseType(typeof(ApiResponse<SectionTemplateDto>), StatusCodes.Status200OK)]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdateSectionTemplateRequest request, CancellationToken cancellationToken)
    {
        await ValidateAsync(_updateValidator, request, cancellationToken);
        var template = await _templateService.UpdateAsync(id, request, cancellationToken);
        return OkResponse(template, "Section template updated successfully.");
    }

    [HttpPost("save-from-section")]
    [ProducesResponseType(typeof(ApiResponse<SectionTemplateDto>), StatusCodes.Status201Created)]
    public async Task<IActionResult> SaveFromSection([FromBody] SaveSectionAsTemplateRequest request, CancellationToken cancellationToken)
    {
        await ValidateAsync(_saveFromSectionValidator, request, cancellationToken);
        var template = await _templateService.SaveFromSectionAsync(request, cancellationToken);
        return CreatedResponse(template, "Section saved as reusable template.");
    }

    [HttpDelete("{id:guid}")]
    [ProducesResponseType(typeof(ApiResponse), StatusCodes.Status200OK)]
    public async Task<IActionResult> Delete(Guid id, CancellationToken cancellationToken)
    {
        await _templateService.DeleteAsync(id, cancellationToken);
        return Ok(ApiResponse.OkMessage("Section template deleted successfully."));
    }
}
