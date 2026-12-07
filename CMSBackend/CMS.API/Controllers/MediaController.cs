using CMS.Application.DTOs.Media;
using CMS.Application.Interfaces.Services;
using CMS.Domain.Enums;
using CMS.Shared.Common;
using CMS.Shared.Constants;
using CMS.Shared.Exceptions;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace CMS.API.Controllers;

[ApiController]
[Route("api/cms/media")]
[Authorize(Roles = CmsConstants.Roles.Admin)]
public class MediaController : CmsBaseController
{
    private readonly IMediaService _mediaService;

    public MediaController(IMediaService mediaService)
    {
        _mediaService = mediaService;
    }

    [HttpGet]
    [ProducesResponseType(typeof(ApiResponse<PagedResult<MediaDto>>), StatusCodes.Status200OK)]
    public async Task<IActionResult> GetLibrary(
        [FromQuery] PaginationRequest pagination,
        [FromQuery] MediaType? mediaType,
        CancellationToken cancellationToken)
    {
        var result = await _mediaService.GetLibraryAsync(pagination, mediaType, cancellationToken);
        return OkResponse(result);
    }

    [HttpGet("{id:guid}")]
    [ProducesResponseType(typeof(ApiResponse<MediaDto>), StatusCodes.Status200OK)]
    public async Task<IActionResult> GetById(Guid id, CancellationToken cancellationToken)
    {
        var media = await _mediaService.GetByIdAsync(id, cancellationToken);
        return OkResponse(media);
    }

    [HttpPost("upload")]
    [RequestSizeLimit(105 * 1024 * 1024)]
    [ProducesResponseType(typeof(ApiResponse<MediaDto>), StatusCodes.Status201Created)]
    public async Task<IActionResult> Upload(
        IFormFile file,
        [FromForm] string? altText,
        [FromForm] string? title,
        [FromForm] string? tags,
        CancellationToken cancellationToken)
    {
        if (file == null || file.Length == 0)
            throw new BadRequestException("No file was uploaded.");

        await using var stream = file.OpenReadStream();
        var command = new MediaUploadCommand
        {
            FileStream = stream,
            FileName = file.FileName,
            ContentType = file.ContentType,
            FileSizeBytes = file.Length,
            AltText = altText,
            Title = title,
            Tags = tags
        };

        var uploaded = await _mediaService.UploadAsync(command, cancellationToken);
        return CreatedResponse(uploaded, "Media uploaded successfully.");
    }

    [HttpPatch("{id:guid}")]
    [ProducesResponseType(typeof(ApiResponse<MediaDto>), StatusCodes.Status200OK)]
    public async Task<IActionResult> UpdateMetadata(Guid id, [FromBody] UpdateMediaMetadataRequest request, CancellationToken cancellationToken)
    {
        var updated = await _mediaService.UpdateMetadataAsync(id, request, cancellationToken);
        return OkResponse(updated, "Media metadata updated.");
    }

    [HttpDelete("{id:guid}")]
    [ProducesResponseType(typeof(ApiResponse), StatusCodes.Status200OK)]
    public async Task<IActionResult> Delete(Guid id, CancellationToken cancellationToken)
    {
        await _mediaService.DeleteAsync(id, cancellationToken);
        return Ok(ApiResponse.OkMessage("Media deleted successfully."));
    }
}
