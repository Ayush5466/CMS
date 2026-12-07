using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Text.Json;
using System.Text.Json.Serialization;
using CMS.Application.DTOs.Auth;
using CMS.Application.DTOs.Pages;
using CMS.Application.DTOs.Public;
using CMS.Application.DTOs.Sections;
using CMS.Application.DTOs.SectionTemplates;
using CMS.Infrastructure.Persistence;
using CMS.Shared.Common;
using FluentAssertions;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;

namespace CMS.Tests.Integration;

public class CmsWebApplicationFactory : WebApplicationFactory<Program>
{
    private readonly string _dbName = $"CmsIntegrationDb_{Guid.NewGuid()}";

    protected override void ConfigureWebHost(IWebHostBuilder builder)
    {
        builder.ConfigureServices(services =>
        {
            var descriptor = services.SingleOrDefault(d => d.ServiceType == typeof(DbContextOptions<CmsDbContext>));
            if (descriptor != null)
                services.Remove(descriptor);

            services.AddDbContext<CmsDbContext>(options =>
                options.UseInMemoryDatabase(_dbName));
        });
    }
}

public class CmsApiIntegrationTests : IClassFixture<CmsWebApplicationFactory>
{
    private readonly HttpClient _client;
    private static readonly JsonSerializerOptions JsonOpts = new()
    {
        PropertyNameCaseInsensitive = true,
        Converters = { new JsonStringEnumConverter() }
    };

    public CmsApiIntegrationTests(CmsWebApplicationFactory factory)
    {
        _client = factory.CreateClient();
    }

    [Fact]
    public async Task PublicPageEndpoint_Returns_Seeded_Home_Without_Auth()
    {
        var response = await _client.GetAsync("/api/cms/public/pages/home");
        response.StatusCode.Should().Be(HttpStatusCode.OK);

        var body = await response.Content.ReadFromJsonAsync<ApiResponse<PublicPageResponseDto>>(JsonOpts);
        body.Should().NotBeNull();
        body!.Success.Should().BeTrue();
        body.Data!.Slug.Should().Be("home");
        body.Data.Sections.Should().NotBeEmpty();
        body.Data.GlobalSettings.Should().NotBeNull();
    }

    [Fact]
    public async Task AdminEndpoints_Require_Authentication()
    {
        var response = await _client.GetAsync("/api/cms/pages");
        response.StatusCode.Should().Be(HttpStatusCode.Unauthorized);
    }

    [Fact]
    public async Task FullFlow_Login_CreateDraft_VerifyPublicHidden_Publish_VerifyPublicVisible()
    {
        // 1. Login as seeded admin
        var loginResp = await _client.PostAsJsonAsync("/api/cms/auth/login", new LoginRequest
        {
            UsernameOrEmail = "admin",
            Password = "Admin@123!"
        });
        loginResp.StatusCode.Should().Be(HttpStatusCode.OK);

        var loginData = await loginResp.Content.ReadFromJsonAsync<ApiResponse<LoginResponse>>(JsonOpts);
        var token = loginData!.Data!.AccessToken;
        token.Should().NotBeNullOrWhiteSpace();

        _client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", token);

        // 2. Create a new page (Draft)
        var createResp = await _client.PostAsJsonAsync("/api/cms/pages", new CreatePageRequest
        {
            PageName = "MSME Loans",
            Slug = "msme-loans",
            PageTitle = "MSME Business Loans"
        });
        createResp.StatusCode.Should().Be(HttpStatusCode.Created);
        var createdPage = (await createResp.Content.ReadFromJsonAsync<ApiResponse<PageDetailDto>>(JsonOpts))!.Data!;

        // 3. Draft must NOT appear on public API
        var publicDraftResp = await _client.GetAsync("/api/cms/public/pages/msme-loans");
        publicDraftResp.StatusCode.Should().Be(HttpStatusCode.NotFound);

        // 4. Save draft with a section and publish
        var saveDraftResp = await _client.PostAsJsonAsync($"/api/cms/pages/{createdPage.Id}/draft", new SaveDraftRequest
        {
            ChangeNote = "Added hero",
            Sections =
            [
                new()
                {
                    SectionType = "hero",
                    SectionName = "Loans Hero",
                    SectionOrder = 1,
                    SectionContentJson = "{\"heading\":\"Fast MSME Loans\"}",
                    IsVisible = true
                }
            ]
        });
        saveDraftResp.StatusCode.Should().Be(HttpStatusCode.OK);

        var publishResp = await _client.PostAsJsonAsync($"/api/cms/pages/{createdPage.Id}/publish", new PublishPageRequest { Notes = "Publish test" });
        publishResp.StatusCode.Should().Be(HttpStatusCode.OK);

        // 5. Now public API returns the published page
        var publicLiveResp = await _client.GetAsync("/api/cms/public/pages/msme-loans");
        publicLiveResp.StatusCode.Should().Be(HttpStatusCode.OK);
        var publicBody = await publicLiveResp.Content.ReadFromJsonAsync<ApiResponse<PublicPageResponseDto>>(JsonOpts);
        publicBody!.Data!.Sections.Should().ContainSingle(s => s.SectionName == "Loans Hero");
    }

    [Fact]
    public async Task SectionTemplates_Crud_UpdatePreservesId_And_DeletePreservesPageSections()
    {
        var loginResp = await _client.PostAsJsonAsync("/api/cms/auth/login", new LoginRequest
        {
            UsernameOrEmail = "admin",
            Password = "Admin@123!"
        });
        loginResp.StatusCode.Should().Be(HttpStatusCode.OK);
        var token = (await loginResp.Content.ReadFromJsonAsync<ApiResponse<LoginResponse>>(JsonOpts))!.Data!.AccessToken;
        _client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", token);

        // 1. Get all seeded templates
        var listResp = await _client.GetAsync("/api/cms/section-templates");
        listResp.StatusCode.Should().Be(HttpStatusCode.OK);
        var initialList = (await listResp.Content.ReadFromJsonAsync<ApiResponse<List<SectionTemplateDto>>>(JsonOpts))!.Data!;
        initialList.Should().NotBeEmpty();

        // 2. Create template
        var createResp = await _client.PostAsJsonAsync("/api/cms/section-templates", new CreateSectionTemplateRequest
        {
            SectionTypeKey = "hero",
            Name = "Custom Startup Hero",
            Category = "Hero",
            Description = "Reusable hero banner",
            ContentJson = "{\"heading\":\"Grow With Us\",\"subheading\":\"Fast setup\",\"primaryButtonText\":\"Start\",\"primaryButtonLink\":\"/contactus\"}",
            StyleJson = "{\"backgroundType\":\"solid\",\"backgroundColor\":\"#0f172a\"}",
            AnimationJson = "{\"entranceAnimation\":\"fade-up\",\"hoverAnimation\":\"lift\",\"durationMs\":600,\"delayMs\":0}",
            ResponsiveJson = "{\"desktop\":{\"columns\":3,\"hidden\":false}}",
            IsActive = true
        });
        createResp.StatusCode.Should().Be(HttpStatusCode.Created);
        var created = (await createResp.Content.ReadFromJsonAsync<ApiResponse<SectionTemplateDto>>(JsonOpts))!.Data!;
        created.Name.Should().Be("Custom Startup Hero");
        created.IsActive.Should().BeTrue();

        // 3. Get by ID
        var getResp = await _client.GetAsync($"/api/cms/section-templates/{created.Id}");
        getResp.StatusCode.Should().Be(HttpStatusCode.OK);
        var fetched = (await getResp.Content.ReadFromJsonAsync<ApiResponse<SectionTemplateDto>>(JsonOpts))!.Data!;
        fetched.Id.Should().Be(created.Id);

        // 4. Update existing template and verify same ID
        var updateResp = await _client.PutAsJsonAsync($"/api/cms/section-templates/{created.Id}", new UpdateSectionTemplateRequest
        {
            SectionTypeKey = "hero",
            Name = "Custom Startup Hero V2",
            Category = "Marketing",
            Description = "Updated description",
            ContentJson = "{\"heading\":\"Scale Faster\",\"subheading\":\"Updated sub\",\"primaryButtonText\":\"Apply\",\"primaryButtonLink\":\"/apply\"}",
            StyleJson = "{\"backgroundType\":\"solid\",\"backgroundColor\":\"#1e1b4b\"}",
            AnimationJson = "{\"entranceAnimation\":\"zoom-in\",\"hoverAnimation\":\"glow\",\"durationMs\":800,\"delayMs\":100}",
            ResponsiveJson = "{\"desktop\":{\"columns\":2,\"hidden\":false}}",
            IsActive = false
        });
        updateResp.StatusCode.Should().Be(HttpStatusCode.OK);
        var updated = (await updateResp.Content.ReadFromJsonAsync<ApiResponse<SectionTemplateDto>>(JsonOpts))!.Data!;
        updated.Id.Should().Be(created.Id);
        updated.Name.Should().Be("Custom Startup Hero V2");
        updated.Category.Should().Be("Marketing");
        updated.IsActive.Should().BeFalse();
        updated.UpdatedAt.Should().NotBeNull();

        // 5. Use template on a page, then delete template -> page section must remain intact
        var pageResp = await _client.PostAsJsonAsync("/api/cms/pages", new CreatePageRequest
        {
            PageName = "Template Usage Page",
            Slug = "template-usage-page",
            PageTitle = "Template Usage Page"
        });
        pageResp.StatusCode.Should().Be(HttpStatusCode.Created);
        var page = (await pageResp.Content.ReadFromJsonAsync<ApiResponse<PageDetailDto>>(JsonOpts))!.Data!;

        var addSecResp = await _client.PostAsJsonAsync("/api/cms/sections", new CreateSectionRequest
        {
            PageId = page.Id,
            TemplateId = created.Id,
            SectionType = "hero",
            SectionName = "Used Template Section"
        });
        addSecResp.StatusCode.Should().Be(HttpStatusCode.Created);

        var deleteResp = await _client.DeleteAsync($"/api/cms/section-templates/{created.Id}");
        deleteResp.StatusCode.Should().Be(HttpStatusCode.OK);

        var pageAfterDeleteResp = await _client.GetAsync($"/api/cms/pages/{page.Id}");
        pageAfterDeleteResp.StatusCode.Should().Be(HttpStatusCode.OK);
        var pageAfterDelete = (await pageAfterDeleteResp.Content.ReadFromJsonAsync<ApiResponse<PageDetailDto>>(JsonOpts))!.Data!;
        pageAfterDelete.Sections.Should().ContainSingle(s => s.SectionName == "Used Template Section");
    }
}
