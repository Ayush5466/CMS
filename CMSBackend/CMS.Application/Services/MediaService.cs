using CMS.Application.DTOs.Media;
using CMS.Application.Interfaces.Repositories;
using CMS.Application.Interfaces.Services;
using CMS.Application.Mappers;
using CMS.Domain.Entities;
using CMS.Domain.Enums;
using CMS.Shared.Common;
using CMS.Shared.Exceptions;

namespace CMS.Application.Services;

public class MediaService : IMediaService
{
    private const long MaxImageSizeBytes = 10 * 1024 * 1024; // 10 MB
    private const long MaxVideoSizeBytes = 100 * 1024 * 1024; // 100 MB

    private static readonly HashSet<string> AllowedImageExtensions = new(StringComparer.OrdinalIgnoreCase)
    {
        ".jpg", ".jpeg", ".png", ".webp", ".gif", ".ico"
    };

    private static readonly HashSet<string> AllowedVideoExtensions = new(StringComparer.OrdinalIgnoreCase)
    {
        ".mp4", ".webm", ".mov"
    };

    private static readonly Dictionary<string, string[]> AllowedMimeTypes = new(StringComparer.OrdinalIgnoreCase)
    {
        [".jpg"] = ["image/jpeg"],
        [".jpeg"] = ["image/jpeg"],
        [".png"] = ["image/png"],
        [".webp"] = ["image/webp"],
        [".gif"] = ["image/gif"],
        [".ico"] = ["image/x-icon", "image/vnd.microsoft.icon"],
        [".mp4"] = ["video/mp4"],
        [".webm"] = ["video/webm"],
        [".mov"] = ["video/quicktime"]
    };

    private readonly IUnitOfWork _unitOfWork;
    private readonly IFileStorageService _storageService;
    private readonly ICurrentUserService _currentUser;

    public MediaService(
        IUnitOfWork unitOfWork,
        IFileStorageService storageService,
        ICurrentUserService currentUser)
    {
        _unitOfWork = unitOfWork;
        _storageService = storageService;
        _currentUser = currentUser;
    }

    public async Task<MediaDto> UploadAsync(MediaUploadCommand command, CancellationToken cancellationToken = default)
    {
        if (command.FileStream == Stream.Null || command.FileSizeBytes <= 0)
            throw new BadRequestException("Uploaded file cannot be empty.");

        var originalName = Path.GetFileName(command.FileName);
        if (string.IsNullOrWhiteSpace(originalName))
            throw new BadRequestException("Invalid file name.");

        var ext = Path.GetExtension(originalName).ToLowerInvariant();
        MediaType mediaType;
        string folder;

        if (AllowedImageExtensions.Contains(ext))
        {
            mediaType = MediaType.Image;
            folder = "images";
            if (command.FileSizeBytes > MaxImageSizeBytes)
                throw new BadRequestException($"Image file exceeds maximum allowed size of {MaxImageSizeBytes / (1024 * 1024)} MB.");
        }
        else if (AllowedVideoExtensions.Contains(ext))
        {
            mediaType = MediaType.Video;
            folder = "videos";
            if (command.FileSizeBytes > MaxVideoSizeBytes)
                throw new BadRequestException($"Video file exceeds maximum allowed size of {MaxVideoSizeBytes / (1024 * 1024)} MB.");
        }
        else
        {
            throw new BadRequestException($"File extension '{ext}' is not permitted. Allowed images: jpg, jpeg, png, webp, gif, ico; allowed videos: mp4, webm, mov.");
        }

        if (!AllowedMimeTypes.TryGetValue(ext, out var expectedMimes) ||
            !expectedMimes.Contains(command.ContentType, StringComparer.OrdinalIgnoreCase))
        {
            throw new BadRequestException($"MIME type '{command.ContentType}' does not match extension '{ext}'.");
        }

        // Validate file signature (magic bytes) against spoofing
        await using var buffer = new MemoryStream();
        await command.FileStream.CopyToAsync(buffer, cancellationToken);
        buffer.Position = 0;

        if (!HasValidSignature(ext, buffer))
            throw new BadRequestException("File content signature does not match the declared file type.");

        buffer.Position = 0;
        var stored = await _storageService.SaveFileAsync(buffer, originalName, folder, cancellationToken);

        var entity = new CmsMedia
        {
            FileName = originalName,
            StoredFileName = stored.StoredFileName,
            FileExtension = ext,
            MimeType = command.ContentType,
            FileSizeBytes = buffer.Length,
            MediaType = mediaType,
            StorageProvider = stored.StorageProvider,
            RelativePath = stored.RelativePath,
            PublicUrl = stored.PublicUrl,
            AltText = command.AltText?.Trim() ?? Path.GetFileNameWithoutExtension(originalName),
            Title = command.Title?.Trim() ?? Path.GetFileNameWithoutExtension(originalName),
            Tags = command.Tags?.Trim(),
            CreatedBy = _currentUser.Username
        };

        await _unitOfWork.Media.AddAsync(entity, cancellationToken);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return entity.ToDto(isInUse: false);
    }

    public async Task<PagedResult<MediaDto>> GetLibraryAsync(PaginationRequest request, MediaType? mediaType = null, CancellationToken cancellationToken = default)
    {
        var paged = await _unitOfWork.Media.GetPagedAsync(request, mediaType, cancellationToken);
        var inUseUrls = await GetReferencedMediaUrlsAsync(cancellationToken);

        var items = paged.Items
            .Select(m => m.ToDto(inUseUrls.Any(u => u.Contains(m.PublicUrl, StringComparison.OrdinalIgnoreCase))))
            .ToList();

        return new PagedResult<MediaDto>(items, paged.TotalCount, paged.PageNumber, paged.PageSize);
    }

    public async Task<MediaDto> GetByIdAsync(Guid id, CancellationToken cancellationToken = default)
    {
        var media = await _unitOfWork.Media.GetByIdAsync(id, cancellationToken)
            ?? throw new NotFoundException("Media", id);

        var inUse = await IsMediaReferencedAsync(media.PublicUrl, cancellationToken);
        return media.ToDto(inUse);
    }

    public async Task<MediaDto> UpdateMetadataAsync(Guid id, UpdateMediaMetadataRequest request, CancellationToken cancellationToken = default)
    {
        var media = await _unitOfWork.Media.GetByIdAsync(id, cancellationToken)
            ?? throw new NotFoundException("Media", id);

        if (request.AltText != null) media.AltText = request.AltText.Trim();
        if (request.Title != null) media.Title = request.Title.Trim();
        if (request.Tags != null) media.Tags = request.Tags.Trim();
        media.UpdatedBy = _currentUser.Username;

        _unitOfWork.Media.Update(media);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        var inUse = await IsMediaReferencedAsync(media.PublicUrl, cancellationToken);
        return media.ToDto(inUse);
    }

    public async Task DeleteAsync(Guid id, CancellationToken cancellationToken = default)
    {
        var media = await _unitOfWork.Media.GetByIdAsync(id, cancellationToken)
            ?? throw new NotFoundException("Media", id);

        if (await IsMediaReferencedAsync(media.PublicUrl, cancellationToken))
        {
            throw new ConflictException("This media file is currently referenced by one or more page sections or global settings. Remove its references before deleting.");
        }

        await _storageService.DeleteFileAsync(media.RelativePath, cancellationToken);
        _unitOfWork.Media.SoftDelete(media, _currentUser.Username);
        await _unitOfWork.SaveChangesAsync(cancellationToken);
    }

    private async Task<bool> IsMediaReferencedAsync(string publicUrl, CancellationToken cancellationToken)
    {
        if (string.IsNullOrWhiteSpace(publicUrl)) return false;

        var usedInSections = await _unitOfWork.Sections.AnyAsync(
            s => s.SectionContentJson.Contains(publicUrl) || s.SectionStyleJson.Contains(publicUrl),
            cancellationToken);

        if (usedInSections) return true;

        var setting = await _unitOfWork.GlobalSettings.GetPrimarySettingAsync(cancellationToken);
        return setting != null &&
               ((setting.LogoUrl?.Contains(publicUrl, StringComparison.OrdinalIgnoreCase) ?? false) ||
                (setting.FaviconUrl?.Contains(publicUrl, StringComparison.OrdinalIgnoreCase) ?? false));
    }

    private async Task<List<string>> GetReferencedMediaUrlsAsync(CancellationToken cancellationToken)
    {
        var sections = await _unitOfWork.Sections.GetAllAsync(cancellationToken);
        var refs = new List<string>(sections.Count * 2 + 2);
        foreach (var sec in sections)
        {
            refs.Add(sec.SectionContentJson);
            refs.Add(sec.SectionStyleJson);
        }

        var setting = await _unitOfWork.GlobalSettings.GetPrimarySettingAsync(cancellationToken);
        if (setting?.LogoUrl != null) refs.Add(setting.LogoUrl);
        if (setting?.FaviconUrl != null) refs.Add(setting.FaviconUrl);
        return refs;
    }

    private static bool HasValidSignature(string ext, MemoryStream stream)
    {
        if (stream.Length < 4) return false;
        Span<byte> header = stackalloc byte[16];
        var read = stream.Read(header);
        stream.Position = 0;

        return ext switch
        {
            ".jpg" or ".jpeg" => read >= 3 && header[0] == 0xFF && header[1] == 0xD8 && header[2] == 0xFF,
            ".png" => read >= 8 && header[0] == 0x89 && header[1] == 0x50 && header[2] == 0x4E && header[3] == 0x47,
            ".gif" => read >= 4 && header[0] == 0x47 && header[1] == 0x49 && header[2] == 0x46 && header[3] == 0x38,
            ".webp" => read >= 12 && header[0] == 0x52 && header[1] == 0x49 && header[2] == 0x46 && header[3] == 0x46
                                   && header[8] == 0x57 && header[9] == 0x45 && header[10] == 0x42 && header[11] == 0x50,
            ".ico" => read >= 4 && header[0] == 0x00 && header[1] == 0x00 && header[2] == 0x01 && header[3] == 0x00,
            ".mp4" or ".mov" => read >= 8 && header[4] == 0x66 && header[5] == 0x74 && header[6] == 0x79 && header[7] == 0x70,
            ".webm" => read >= 4 && header[0] == 0x1A && header[1] == 0x45 && header[2] == 0xDF && header[3] == 0xA3,
            _ => false
        };
    }
}
