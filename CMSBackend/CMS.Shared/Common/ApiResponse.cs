namespace CMS.Shared.Common;

public class ApiResponse<T>
{
    public bool Success { get; set; }
    public string Message { get; set; } = string.Empty;
    public T? Data { get; set; }
    public IReadOnlyList<string> Errors { get; set; } = Array.Empty<string>();
    public int StatusCode { get; set; }
    public DateTime Timestamp { get; set; } = DateTime.UtcNow;
    public string? TraceId { get; set; }

    public static ApiResponse<T> Ok(T data, string message = "Operation completed successfully.", int statusCode = 200)
        => new()
        {
            Success = true,
            Message = message,
            Data = data,
            StatusCode = statusCode,
            Timestamp = DateTime.UtcNow
        };

    public static ApiResponse<T> Created(T data, string message = "Resource created successfully.")
        => Ok(data, message, 201);

    public static ApiResponse<T> Fail(string message, int statusCode = 400, IReadOnlyList<string>? errors = null, string? traceId = null)
        => new()
        {
            Success = false,
            Message = message,
            Errors = errors ?? Array.Empty<string>(),
            StatusCode = statusCode,
            Timestamp = DateTime.UtcNow,
            TraceId = traceId
        };
}

public class ApiResponse : ApiResponse<object?>
{
    public static ApiResponse OkMessage(string message = "Operation completed successfully.", int statusCode = 200)
        => new()
        {
            Success = true,
            Message = message,
            Data = null,
            StatusCode = statusCode,
            Timestamp = DateTime.UtcNow
        };

    public new static ApiResponse Fail(string message, int statusCode = 400, IReadOnlyList<string>? errors = null, string? traceId = null)
        => new()
        {
            Success = false,
            Message = message,
            Errors = errors ?? Array.Empty<string>(),
            StatusCode = statusCode,
            Timestamp = DateTime.UtcNow,
            TraceId = traceId
        };
}
