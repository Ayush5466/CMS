using CMS.Application.DTOs.Public;
using CMS.Application.Interfaces.Services;
using CMS.Shared.Common;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace CMS.API.Controllers;

[ApiController]
[Route("api/cms/public")]
[AllowAnonymous]
public class PublicCmsController : CmsBaseController
{
    private readonly IPublicCmsService _publicCmsService;

    public PublicCmsController(IPublicCmsService publicCmsService)
    {
        _publicCmsService = publicCmsService;
    }

    [HttpGet("pages/{slug}")]
    [ProducesResponseType(typeof(ApiResponse<PublicPageResponseDto>), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ApiResponse), StatusCodes.Status404NotFound)]
    public async Task<IActionResult> GetPublishedPage(string slug, CancellationToken cancellationToken)
    {
        var page = await _publicCmsService.GetPublishedPageBySlugAsync(slug, cancellationToken);
        return OkResponse(page);
    }

    [HttpGet("bootstrap")]
    [ProducesResponseType(typeof(ApiResponse<PublicSiteBootstrapDto>), StatusCodes.Status200OK)]
    public async Task<IActionResult> GetBootstrap(CancellationToken cancellationToken)
    {
        var bootstrap = await _publicCmsService.GetSiteBootstrapAsync(cancellationToken);
        return OkResponse(bootstrap);
    }
}
