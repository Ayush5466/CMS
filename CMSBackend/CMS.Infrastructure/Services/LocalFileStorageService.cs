using CMS.Application.Interfaces.Services;
using Microsoft.Extensions.Options;

namespace CMS.Infrastructure.Services;

public class MediaStorageOptions
{
    public string Provider { get; set; } = "Local";
    public string LocalRootPath { get; set; } = Path.Combine("wwwroot", "uploads");
    public string PublicUrlPrefix { get; set; } = "/uploads";
}

public class LocalFileStorageService : IFileStorageService
{
    private readonly MediaStorageOptions _options;

    public LocalFileStorageService(IOptions<MediaStorageOptions> options)
    {
        _options = options.Value;
    }

    public async Task<FileStorageResult> SaveFileAsync(Stream fileStream, string originalFileName, string folder, CancellationToken cancellationToken = default)
    {
        var ext = Path.GetExtension(originalFileName).ToLowerInvariant();
        var storedFileName = $"{Guid.NewGuid():N}{ext}";
        var dateFolder = DateTime.UtcNow.ToString("yyyy/MM");
        var sanitizedFolder = folder.Trim('/', '\\');
        var relativePath = $"{sanitizedFolder}/{dateFolder}/{storedFileName}";

        var rootFull = Path.GetFullPath(_options.LocalRootPath);
        var destinationFull = Path.GetFullPath(Path.Combine(rootFull, relativePath.Replace('/', Path.DirectorySeparatorChar)));

        if (!destinationFull.StartsWith(rootFull, StringComparison.OrdinalIgnoreCase))
            throw new InvalidOperationException("Invalid storage path.");

        var directory = Path.GetDirectoryName(destinationFull)!;
        Directory.CreateDirectory(directory);

        await using var output = new FileStream(destinationFull, FileMode.CreateNew, FileAccess.Write, FileShare.None, 81920, useAsync: true);
        await fileStream.CopyToAsync(output, cancellationToken);

        var publicUrl = $"{_options.PublicUrlPrefix.TrimEnd('/')}/{relativePath}";
        return new FileStorageResult(storedFileName, relativePath, publicUrl, _options.Provider);
    }

    public Task DeleteFileAsync(string relativePath, CancellationToken cancellationToken = default)
    {
        if (string.IsNullOrWhiteSpace(relativePath))
            return Task.CompletedTask;

        var rootFull = Path.GetFullPath(_options.LocalRootPath);
        var targetFull = Path.GetFullPath(Path.Combine(rootFull, relativePath.Replace('/', Path.DirectorySeparatorChar)));

        if (targetFull.StartsWith(rootFull, StringComparison.OrdinalIgnoreCase) && File.Exists(targetFull))
        {
            File.Delete(targetFull);
        }

        return Task.CompletedTask;
    }

    public Task<bool> ExistsAsync(string relativePath, CancellationToken cancellationToken = default)
    {
        var rootFull = Path.GetFullPath(_options.LocalRootPath);
        var targetFull = Path.GetFullPath(Path.Combine(rootFull, relativePath.Replace('/', Path.DirectorySeparatorChar)));
        return Task.FromResult(targetFull.StartsWith(rootFull, StringComparison.OrdinalIgnoreCase) && File.Exists(targetFull));
    }
}
