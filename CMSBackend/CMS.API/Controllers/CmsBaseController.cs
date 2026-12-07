using CMS.Shared.Common;
using CMS.Shared.Exceptions;
using FluentValidation;
using Microsoft.AspNetCore.Mvc;

namespace CMS.API.Controllers;

public abstract class CmsBaseController : ControllerBase
{
    protected async Task ValidateAsync<TRequest>(
        IValidator<TRequest> validator,
        TRequest request,
        CancellationToken cancellationToken)
    {
        var result = await validator.ValidateAsync(request, cancellationToken);
        if (!result.IsValid)
        {
            throw new AppValidationException(result.Errors.Select(e => e.ErrorMessage).Distinct().ToList());
        }
    }

    protected IActionResult OkResponse<T>(T data, string message = "Operation completed successfully.")
        => Ok(ApiResponse<T>.Ok(data, message));

    protected IActionResult CreatedResponse<T>(T data, string message = "Resource created successfully.")
        => StatusCode(StatusCodes.Status201Created, ApiResponse<T>.Created(data, message));
}
