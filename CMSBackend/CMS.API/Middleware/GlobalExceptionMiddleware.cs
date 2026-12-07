using System.Text.Json;
using CMS.Shared.Common;
using CMS.Shared.Exceptions;

namespace CMS.API.Middleware;

public class GlobalExceptionMiddleware
{
    private readonly RequestDelegate _next;
    private readonly ILogger<GlobalExceptionMiddleware> _logger;

    public GlobalExceptionMiddleware(RequestDelegate next, ILogger<GlobalExceptionMiddleware> logger)
    {
        _next = next;
        _logger = logger;
    }

    public async Task InvokeAsync(HttpContext context)
    {
        try
        {
            await _next(context);
        }
        catch (Exception ex)
        {
            await HandleExceptionAsync(context, ex);
        }
    }

    private async Task HandleExceptionAsync(HttpContext context, Exception exception)
    {
        var traceId = context.TraceIdentifier;
        int statusCode;
        string message;
        IReadOnlyList<string> errors;

        switch (exception)
        {
            case CmsException cmsEx:
                statusCode = cmsEx.StatusCode;
                message = cmsEx.Message;
                errors = cmsEx.Errors;
                _logger.LogWarning(cmsEx, "Handled CMS exception ({StatusCode}) TraceId={TraceId}: {Message}", statusCode, traceId, message);
                break;

            case FluentValidation.ValidationException fvEx:
                statusCode = StatusCodes.Status400BadRequest;
                message = "Validation failed.";
                errors = fvEx.Errors.Select(e => e.ErrorMessage).Distinct().ToList();
                _logger.LogWarning("Validation failure TraceId={TraceId}: {Errors}", traceId, string.Join("; ", errors));
                break;

            default:
                statusCode = StatusCodes.Status500InternalServerError;
                message = "An unexpected internal server error occurred.";
                errors = Array.Empty<string>();
                _logger.LogError(exception, "Unhandled exception TraceId={TraceId}", traceId);
                break;
        }

        context.Response.ContentType = "application/json";
        context.Response.StatusCode = statusCode;

        var payload = ApiResponse.Fail(message, statusCode, errors, traceId);
        var json = JsonSerializer.Serialize(payload, new JsonSerializerOptions
        {
            PropertyNamingPolicy = JsonNamingPolicy.CamelCase
        });

        await context.Response.WriteAsync(json);
    }
}
