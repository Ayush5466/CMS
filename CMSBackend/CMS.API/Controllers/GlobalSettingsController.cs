using CMS.Application.DTOs.Settings;
using CMS.Application.Interfaces.Services;
using CMS.Shared.Common;
using CMS.Shared.Constants;
using FluentValidation;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace CMS.API.Controllers;

[ApiController]
[Route("api/cms/settings")]
[Authorize(Roles = CmsConstants.Roles.Admin)]
public class GlobalSettingsController : CmsBaseController
{
    private readonly IGlobalSettingService _settingService;
    private readonly IValidator<UpdateGlobalSettingRequest> _validator;

    public GlobalSettingsController(
        IGlobalSettingService settingService,
        IValidator<UpdateGlobalSettingRequest> validator)
    {
        _settingService = settingService;
        _validator = validator;
    }

    [HttpGet]
    [ProducesResponseType(typeof(ApiResponse<GlobalSettingDto>), StatusCodes.Status200OK)]
    public async Task<IActionResult> Get(CancellationToken cancellationToken)
    {
        var settings = await _settingService.GetAsync(cancellationToken);
        return OkResponse(settings);
    }

    [HttpPut]
    [ProducesResponseType(typeof(ApiResponse<GlobalSettingDto>), StatusCodes.Status200OK)]
    public async Task<IActionResult> Update([FromBody] UpdateGlobalSettingRequest request, CancellationToken cancellationToken)
    {
        await ValidateAsync(_validator, request, cancellationToken);
        var updated = await _settingService.UpdateAsync(request, cancellationToken);
        return OkResponse(updated, "Global settings updated successfully.");
    }
}
