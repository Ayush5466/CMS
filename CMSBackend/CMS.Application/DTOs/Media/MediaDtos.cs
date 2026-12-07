using CMS.Domain.Enums;

namespace CMS.Application.DTOs.Media;

public class MediaDto
{
    public Guid Id { get; set; }
    public string FileName { get; set; } = string.Empty;
    public string StoredFileName { get; set; } = string.Empty;
    public string FileExtension { get; set; } = string.Empty;
    public string MimeType { get; set; } = string.Empty;
    public long FileSizeBytes { get; set; }
    public MediaType MediaType { get; set; }
    public string StorageProvider { get; set; } = string.Empty;
    public string PublicUrl { get; set; } = string.Empty;
    public string? AltText { get; set; }
    public string? Title { get; set; }
    public string? Tags { get; set; }
    public DateTime CreatedAt { get; set; }
    public string? CreatedBy { get; set; }
    public bool IsInUse { get; set; }
}

public class MediaUploadCommand
{
    public Stream FileStream { get; set; } = Stream.Null;
    public string FileName { get; set; } = string.Empty;
    public string ContentType { get; set; } = string.Empty;
    public long FileSizeBytes { get; set; }
    public string? AltText { get; set; }
    public string? Title { get; set; }
    public string? Tags { get; set; }
}

public class UpdateMediaMetadataRequest
{
    public string? AltText { get; set; }
    public string? Title { get; set; }
    public string? Tags { get; set; }
}
