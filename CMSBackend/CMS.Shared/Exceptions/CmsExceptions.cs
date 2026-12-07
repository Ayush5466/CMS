namespace CMS.Shared.Exceptions;

public abstract class CmsException : Exception
{
    public int StatusCode { get; }
    public IReadOnlyList<string> Errors { get; }

    protected CmsException(string message, int statusCode, IReadOnlyList<string>? errors = null)
        : base(message)
    {
        StatusCode = statusCode;
        Errors = errors ?? Array.Empty<string>();
    }
}

public class NotFoundException : CmsException
{
    public NotFoundException(string message) : base(message, 404) { }
    public NotFoundException(string entityName, object key)
        : base($"{entityName} with identifier '{key}' was not found.", 404) { }
}

public class ConflictException : CmsException
{
    public ConflictException(string message) : base(message, 409) { }
}

public class BadRequestException : CmsException
{
    public BadRequestException(string message, IReadOnlyList<string>? errors = null)
        : base(message, 400, errors) { }
}

public class AppValidationException : CmsException
{
    public AppValidationException(IReadOnlyList<string> errors, string message = "One or more validation errors occurred.")
        : base(message, 400, errors) { }
}

public class UnauthorizedException : CmsException
{
    public UnauthorizedException(string message = "Authentication is required.") : base(message, 401) { }
}

public class ForbiddenException : CmsException
{
    public ForbiddenException(string message = "You do not have permission to perform this action.") : base(message, 403) { }
}
