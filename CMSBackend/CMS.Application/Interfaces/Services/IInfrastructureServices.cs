using CMS.Domain.Entities;

namespace CMS.Application.Interfaces.Services;

public sealed record FileStorageResult(
    string StoredFileName,
    string RelativePath,
    string PublicUrl,
    string StorageProvider);

public interface IFileStorageService
{
    Task<FileStorageResult> SaveFileAsync(Stream fileStream, string originalFileName, string folder, CancellationToken cancellationToken = default);
    Task DeleteFileAsync(string relativePath, CancellationToken cancellationToken = default);
    Task<bool> ExistsAsync(string relativePath, CancellationToken cancellationToken = default);
}

public interface ICacheService
{
    Task<T?> GetAsync<T>(string key, CancellationToken cancellationToken = default);
    Task SetAsync<T>(string key, T value, TimeSpan? expiration = null, CancellationToken cancellationToken = default);
    Task RemoveAsync(string key, CancellationToken cancellationToken = default);
    Task RemoveByPrefixAsync(string prefix, CancellationToken cancellationToken = default);
}

public interface IHtmlSanitizerService
{
    string Sanitize(string? html);
    string SanitizeJsonRichTextFields(string json);
}

public interface ITokenService
{
    (string Token, DateTime ExpiresAt) GenerateToken(CmsUser user);
}

public interface IPasswordHasher
{
    string Hash(string password);
    bool Verify(string password, string hash);
}

public interface ICurrentUserService
{
    string? UserId { get; }
    string Username { get; }
    string? Role { get; }
    bool IsAuthenticated { get; }
}
