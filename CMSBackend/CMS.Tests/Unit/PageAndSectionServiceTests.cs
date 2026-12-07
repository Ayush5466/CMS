using CMS.Application.DTOs.Pages;
using CMS.Application.DTOs.Sections;
using CMS.Application.Interfaces.Services;
using CMS.Application.Services;
using CMS.Domain.Entities;
using CMS.Domain.Enums;
using CMS.Infrastructure.Persistence;
using CMS.Infrastructure.Repositories;
using CMS.Infrastructure.Services;
using CMS.Shared.Exceptions;
using FluentAssertions;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Caching.Memory;
using Moq;

namespace CMS.Tests.Unit;

public class PageAndSectionServiceTests : IDisposable
{
    private readonly CmsDbContext _db;
    private readonly UnitOfWork _uow;
    private readonly MemoryCacheService _cache;
    private readonly HtmlSanitizerService _sanitizer;
    private readonly Mock<ICurrentUserService> _currentUser;

    public PageAndSectionServiceTests()
    {
        var options = new DbContextOptionsBuilder<CmsDbContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString())
            .Options;

        _currentUser = new Mock<ICurrentUserService>();
        _currentUser.SetupGet(u => u.Username).Returns("test-admin");
        _currentUser.SetupGet(u => u.IsAuthenticated).Returns(true);

        _db = new CmsDbContext(options, _currentUser.Object);
        _uow = new UnitOfWork(_db);
        _cache = new MemoryCacheService(new MemoryCache(new MemoryCacheOptions()));
        _sanitizer = new HtmlSanitizerService();
    }

    [Fact]
    public async Task CreatePage_And_Publish_Exposes_PublicPage_And_Invalidates_Cache_On_Unpublish()
    {
        var pageService = new PageService(_uow, _cache, _sanitizer, _currentUser.Object);
        var sectionService = new SectionService(_uow, _cache, _sanitizer, _currentUser.Object);
        var publicService = new PublicCmsService(_uow, _cache);

        var created = await pageService.CreateAsync(new CreatePageRequest
        {
            PageName = "Startup Launch",
            Slug = "Startup Launch",
            PageTitle = "Startup Launch Services"
        });

        created.Slug.Should().Be("startup-launch");
        created.IsPublished.Should().BeFalse();

        // Draft should NOT be exposed by Public API
        await Assert.ThrowsAsync<NotFoundException>(() => publicService.GetPublishedPageBySlugAsync("startup-launch"));

        // Add visible and hidden sections
        await sectionService.AddSectionAsync(new CreateSectionRequest
        {
            PageId = created.Id,
            SectionType = "hero",
            SectionName = "Main Hero",
            SectionContentJson = "{\"heading\":\"Launch Fast\",\"richText\":\"<p>Hello</p><script>alert(1)</script>\"}",
            IsVisible = true
        });

        await sectionService.AddSectionAsync(new CreateSectionRequest
        {
            PageId = created.Id,
            SectionType = "faq",
            SectionName = "Hidden FAQ",
            IsVisible = false
        });

        // Publish page
        var published = await pageService.PublishAsync(created.Id, new PublishPageRequest { Notes = "Go live" });
        published.IsPublished.Should().BeTrue();
        published.Status.Should().Be(PageStatus.Published);

        var publicPage = await publicService.GetPublishedPageBySlugAsync("startup-launch");
        publicPage.Sections.Should().HaveCount(1);
        publicPage.Sections[0].SectionName.Should().Be("Main Hero");
        publicPage.Sections[0].SectionContentJson.Should().NotContain("<script>");

        // Unpublish invalidates cache and hides page again
        await pageService.UnpublishAsync(created.Id);
        await Assert.ThrowsAsync<NotFoundException>(() => publicService.GetPublishedPageBySlugAsync("startup-launch"));
    }

    [Fact]
    public async Task Reorder_And_Duplicate_Sections_Maintain_Sequential_Order()
    {
        var pageService = new PageService(_uow, _cache, _sanitizer, _currentUser.Object);
        var sectionService = new SectionService(_uow, _cache, _sanitizer, _currentUser.Object);

        var page = await pageService.CreateAsync(new CreatePageRequest
        {
            PageName = "Ordering",
            Slug = "ordering",
            PageTitle = "Ordering"
        });

        var s1 = await sectionService.AddSectionAsync(new CreateSectionRequest { PageId = page.Id, SectionType = "hero", SectionName = "First" });
        var s2 = await sectionService.AddSectionAsync(new CreateSectionRequest { PageId = page.Id, SectionType = "about", SectionName = "Second" });

        var duplicated = await sectionService.DuplicateSectionAsync(s1.Id);
        duplicated.SectionOrder.Should().Be(2);

        var all = await sectionService.GetByPageIdAsync(page.Id);
        all.Select(x => x.SectionName).Should().ContainInOrder("First", "First (Copy)", "Second");

        var reordered = await sectionService.ReorderSectionsAsync(new ReorderSectionsRequest
        {
            PageId = page.Id,
            Items =
            [
                new SectionOrderItem { SectionId = s2.Id, SectionOrder = 1 },
                new SectionOrderItem { SectionId = s1.Id, SectionOrder = 2 },
                new SectionOrderItem { SectionId = duplicated.Id, SectionOrder = 3 }
            ]
        });

        reordered.Select(x => x.SectionName).Should().ContainInOrder("Second", "First", "First (Copy)");
    }

    [Fact]
    public async Task RestoreVersion_Restores_Previous_Sections_And_Logs_History()
    {
        var pageService = new PageService(_uow, _cache, _sanitizer, _currentUser.Object);
        var versionService = new PageVersionService(_uow, _cache, _currentUser.Object);

        var page = await pageService.CreateAsync(new CreatePageRequest
        {
            PageName = "Versioned",
            Slug = "versioned",
            PageTitle = "V1"
        });

        await pageService.SaveDraftAsync(page.Id, new SaveDraftRequest
        {
            PageTitle = "V2 Title",
            ChangeNote = "Added hero",
            Sections =
            [
                new SectionUpsertItem { SectionType = "hero", SectionName = "Hero V2", SectionOrder = 1 }
            ]
        });

        await pageService.SaveDraftAsync(page.Id, new SaveDraftRequest
        {
            PageTitle = "V3 Title",
            ChangeNote = "Replaced with FAQ",
            Sections =
            [
                new SectionUpsertItem { SectionType = "faq", SectionName = "FAQ V3", SectionOrder = 1 }
            ]
        });

        var restored = await versionService.RestoreVersionAsync(page.Id, 2);
        restored.PageTitle.Should().Be("V2 Title");
        restored.Sections.Should().ContainSingle(s => s.SectionName == "Hero V2");

        var history = await versionService.GetPublishHistoryAsync(page.Id);
        history.Should().ContainSingle(h => h.Action == PublishAction.Restored);
    }

    public void Dispose() => _uow.Dispose();
}
