using CMS.Application.DTOs.Pages;
using CMS.Application.DTOs.Versions;
using CMS.Application.Interfaces.Services;
using CMS.Shared.Common;
using CMS.Shared.Constants;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace CMS.API.Controllers;

[ApiController]
[Route("api/cms/pages/{pageId:guid}")]
[Authorize(Roles = CmsConstants.Roles.Admin)]
public class PageVersionsController : CmsBaseController
{
    private readonly IPageVersionService _versionService;

    public PageVersionsController(IPageVersionService versionService)
    {
        _versionService = versionService;
    }

    [HttpGet("versions")]
    [ProducesResponseType(typeof(ApiResponse<IReadOnlyList<PageVersionDto>>), StatusCodes.Status200OK)]
    public async Task<IActionResult> GetVersions(Guid pageId, CancellationToken cancellationToken)
    {
        var versions = await _versionService.GetVersionHistoryAsync(pageId, cancellationToken);
        return OkResponse(versions);
    }

    [HttpPost("versions")]
    [ProducesResponseType(typeof(ApiResponse<PageVersionDto>), StatusCodes.Status201Created)]
    public async Task<IActionResult> CreateSnapshot(Guid pageId, [FromBody] CreatePageVersionRequest? request, CancellationToken cancellationToken)
    {
        var version = await _versionService.CreateVersionSnapshotAsync(pageId, request?.ChangeNote, cancellationToken);
        return CreatedResponse(version, "Page version snapshot created.");
    }

    [HttpPost("versions/{versionNumber:int}/restore")]
    [ProducesResponseType(typeof(ApiResponse<PageDetailDto>), StatusCodes.Status200OK)]
    public async Task<IActionResult> Restore(Guid pageId, int versionNumber, CancellationToken cancellationToken)
    {
        var restored = await _versionService.RestoreVersionAsync(pageId, versionNumber, cancellationToken);
        return OkResponse(restored, $"Restored page to version v{versionNumber}.");
    }

    [HttpGet("versions/compare")]
    [ProducesResponseType(typeof(ApiResponse<PageVersionComparisonDto>), StatusCodes.Status200OK)]
    public async Task<IActionResult> Compare(
        Guid pageId,
        [FromQuery] int sourceVersion,
        [FromQuery] int targetVersion,
        CancellationToken cancellationToken)
    {
        var comparison = await _versionService.CompareVersionsAsync(pageId, sourceVersion, targetVersion, cancellationToken);
        return OkResponse(comparison);
    }

    [HttpGet("publish-history")]
    [ProducesResponseType(typeof(ApiResponse<IReadOnlyList<PagePublishHistoryDto>>), StatusCodes.Status200OK)]
    public async Task<IActionResult> GetPublishHistory(Guid pageId, CancellationToken cancellationToken)
    {
        var history = await _versionService.GetPublishHistoryAsync(pageId, cancellationToken);
        return OkResponse(history);
    }
}
