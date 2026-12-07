using System.Text;
using CMS.Application.DTOs.Media;
using CMS.Application.Interfaces.Services;
using CMS.Application.Services;
using CMS.Domain.Enums;
using CMS.Infrastructure.Persistence;
using CMS.Infrastructure.Repositories;
using CMS.Infrastructure.Services;
using CMS.Shared.Exceptions;
using FluentAssertions;
using Microsoft.EntityFrameworkCore;
using Moq;

namespace CMS.Tests.Unit;

public class MediaAndSecurityTests : IDisposable
{
    private readonly CmsDbContext _db;
    private readonly UnitOfWork _uow;
    private readonly Mock<IFileStorageService> _storageMock;
    private readonly Mock<ICurrentUserService> _userMock;

    public MediaAndSecurityTests()
    {
        var options = new DbContextOptionsBuilder<CmsDbContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString())
            .Options;

        _userMock = new Mock<ICurrentUserService>();
        _userMock.SetupGet(u => u.Username).Returns("media-admin");
        _db = new CmsDbContext(options, _userMock.Object);
        _uow = new UnitOfWork(_db);
        _storageMock = new Mock<IFileStorageService>();
        _storageMock.Setup(s => s.SaveFileAsync(It.IsAny<Stream>(), It.IsAny<string>(), It.IsAny<string>(), It.IsAny<CancellationToken>()))
            .ReturnsAsync((Stream _, string name, string folder, CancellationToken _) =>
                new FileStorageResult($"stored-{name}", $"{folder}/{name}", $"/uploads/{folder}/{name}", "Local"));
    }

    [Fact]
    public async Task UploadAsync_Rejects_Disallowed_Extension()
    {
        var service = new MediaService(_uow, _storageMock.Object, _userMock.Object);
        await using var ms = new MemoryStream(Encoding.UTF8.GetBytes("alert(1)"));

        var act = () => service.UploadAsync(new MediaUploadCommand
        {
            FileStream = ms,
            FileName = "evil.svg",
            ContentType = "image/svg+xml",
            FileSizeBytes = ms.Length
        });

        await act.Should().ThrowAsync<BadRequestException>();
    }

    [Fact]
    public async Task UploadAsync_Rejects_Spoofed_Png_Signature()
    {
        var service = new MediaService(_uow, _storageMock.Object, _userMock.Object);
        await using var ms = new MemoryStream(Encoding.UTF8.GetBytes("NOT_A_REAL_PNG_FILE"));

        var act = () => service.UploadAsync(new MediaUploadCommand
        {
            FileStream = ms,
            FileName = "fake.png",
            ContentType = "image/png",
            FileSizeBytes = ms.Length
        });

        await act.Should().ThrowAsync<BadRequestException>()
            .WithMessage("*signature*");
    }

    [Fact]
    public async Task UploadAsync_Accepts_Valid_Png_And_Stores_Metadata()
    {
        var service = new MediaService(_uow, _storageMock.Object, _userMock.Object);
        byte[] pngHeader = [0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A, 0x00, 0x00];
        await using var ms = new MemoryStream(pngHeader);

        var result = await service.UploadAsync(new MediaUploadCommand
        {
            FileStream = ms,
            FileName = "banner.png",
            ContentType = "image/png",
            FileSizeBytes = ms.Length,
            AltText = "Banner"
        });

        result.MediaType.Should().Be(MediaType.Image);
        result.PublicUrl.Should().Be("/uploads/images/banner.png");
    }

    [Fact]
    public void HtmlSanitizer_Strips_Scripts_And_Event_Handlers()
    {
        var sanitizer = new HtmlSanitizerService();
        var dirty = "<p onclick=\"alert(1)\">Safe</p><script>steal()</script><a href=\"javascript:evil()\">Click</a>";

        var clean = sanitizer.Sanitize(dirty);

        clean.Should().Contain("<p>Safe</p>");
        clean.Should().NotContain("<script>");
        clean.Should().NotContain("onclick");
        clean.Should().NotContain("javascript:");
    }

    public void Dispose() => _uow.Dispose();
}
