using CMS.Application.Common;
using CMS.Application.DTOs.Menus;
using CMS.Application.DTOs.Public;
using CMS.Application.DTOs.Settings;
using CMS.Application.Interfaces.Repositories;
using CMS.Application.Interfaces.Services;
using CMS.Application.Mappers;
using CMS.Domain.Enums;
using CMS.Shared.Constants;
using CMS.Shared.Exceptions;

namespace CMS.Application.Services;

public class PublicCmsService : IPublicCmsService
{
    private readonly IUnitOfWork _unitOfWork;
    private readonly ICacheService _cacheService;

    public PublicCmsService(IUnitOfWork unitOfWork, ICacheService cacheService)
    {
        _unitOfWork = unitOfWork;
        _cacheService = cacheService;
    }

    public async Task<PublicPageResponseDto> GetPublishedPageBySlugAsync(string slug, CancellationToken cancellationToken = default)
    {
        var normalizedSlug = SlugHelper.Normalize(slug);
        if (string.IsNullOrEmpty(normalizedSlug))
            normalizedSlug = "home";

        var cacheKey = CmsConstants.CacheKeys.PublicPage(normalizedSlug);
        var cached = await _cacheService.GetAsync<PublicPageResponseDto>(cacheKey, cancellationToken);
        if (cached is not null)
            return cached;

        var page = await _unitOfWork.Pages.GetBySlugAsync(normalizedSlug, publishedOnly: true, cancellationToken);
        if (page is null || !page.IsPublished || page.Status != PageStatus.Published || !page.IsActive)
        {
            throw new NotFoundException($"Published page '{normalizedSlug}' was not found.");
        }

        var visibleSections = page.Sections
            .Where(s => !s.IsDeleted && s.IsActive && s.IsVisible)
            .OrderBy(s => s.SectionOrder)
            .Select(s => s.ToPublicDto())
            .ToList();

        var menus = await GetCachedMenusAsync(cancellationToken);
        var settings = await GetCachedSettingsAsync(cancellationToken);

        var response = new PublicPageResponseDto
        {
            Id = page.Id,
            PageName = page.PageName,
            Slug = page.Slug,
            PageTitle = page.PageTitle,
            Seo = new PublicSeoDto
            {
                MetaTitle = page.MetaTitle ?? page.PageTitle,
                MetaDescription = page.MetaDescription,
                MetaKeywords = page.MetaKeywords,
                OgImageUrl = page.OgImageUrl
            },
            PublishedAt = page.PublishedAt,
            ShowHeader = page.ShowHeader,
            ShowFooter = page.ShowFooter,
            Sections = visibleSections,
            Menus = menus,
            GlobalSettings = settings
        };

        await _cacheService.SetAsync(cacheKey, response, TimeSpan.FromMinutes(15), cancellationToken);
        return response;
    }

    public async Task<PublicSiteBootstrapDto> GetSiteBootstrapAsync(CancellationToken cancellationToken = default)
    {
        var menus = await GetCachedMenusAsync(cancellationToken);
        var settings = await GetCachedSettingsAsync(cancellationToken);
        var publishedPages = await _unitOfWork.Pages.FindAsync(
            p => p.IsPublished && p.Status == PageStatus.Published && p.IsActive,
            cancellationToken);

        return new PublicSiteBootstrapDto
        {
            GlobalSettings = settings,
            Menus = menus,
            PublishedPages = publishedPages
                .OrderBy(p => p.Slug)
                .Select(p => new PublicPageLinkDto
                {
                    PageName = p.PageName,
                    Slug = p.Slug,
                    PageTitle = p.PageTitle
                })
                .ToList()
        };
    }

    private async Task<IReadOnlyList<MenuDto>> GetCachedMenusAsync(CancellationToken cancellationToken)
    {
        var cached = await _cacheService.GetAsync<List<MenuDto>>(CmsConstants.CacheKeys.PublicAllMenus, cancellationToken);
        if (cached is not null)
            return cached;

        var menus = await _unitOfWork.Menus.GetAllWithItemsAsync(activeOnly: true, cancellationToken);
        var dtos = menus.Select(m => m.ToDto()).ToList();
        await _cacheService.SetAsync(CmsConstants.CacheKeys.PublicAllMenus, dtos, TimeSpan.FromMinutes(15), cancellationToken);
        return dtos;
    }

    private async Task<GlobalSettingDto?> GetCachedSettingsAsync(CancellationToken cancellationToken)
    {
        var cached = await _cacheService.GetAsync<GlobalSettingDto>(CmsConstants.CacheKeys.PublicGlobalSettings, cancellationToken);
        if (cached is not null)
            return cached;

        var setting = await _unitOfWork.GlobalSettings.GetPrimarySettingAsync(cancellationToken);
        var dto = setting?.ToDto();
        if (dto is not null)
        {
            await _cacheService.SetAsync(CmsConstants.CacheKeys.PublicGlobalSettings, dto, TimeSpan.FromMinutes(15), cancellationToken);
        }
        return dto;
    }
}
