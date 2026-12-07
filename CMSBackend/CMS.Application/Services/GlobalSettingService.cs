using CMS.Application.Common;
using CMS.Application.DTOs.Settings;
using CMS.Application.Interfaces.Repositories;
using CMS.Application.Interfaces.Services;
using CMS.Application.Mappers;
using CMS.Domain.Entities;
using CMS.Shared.Constants;

namespace CMS.Application.Services;

public class GlobalSettingService : IGlobalSettingService
{
    private readonly IUnitOfWork _unitOfWork;
    private readonly ICacheService _cacheService;
    private readonly ICurrentUserService _currentUser;

    public GlobalSettingService(
        IUnitOfWork unitOfWork,
        ICacheService cacheService,
        ICurrentUserService currentUser)
    {
        _unitOfWork = unitOfWork;
        _cacheService = cacheService;
        _currentUser = currentUser;
    }

    public async Task<GlobalSettingDto> GetAsync(CancellationToken cancellationToken = default)
    {
        var setting = await _unitOfWork.GlobalSettings.GetPrimarySettingAsync(cancellationToken);
        if (setting is null)
        {
            setting = new CmsGlobalSetting { CreatedBy = _currentUser.Username };
            await _unitOfWork.GlobalSettings.AddAsync(setting, cancellationToken);
            await _unitOfWork.SaveChangesAsync(cancellationToken);
        }

        return setting.ToDto();
    }

    public async Task<GlobalSettingDto> UpdateAsync(UpdateGlobalSettingRequest request, CancellationToken cancellationToken = default)
    {
        var setting = await _unitOfWork.GlobalSettings.GetPrimarySettingAsync(cancellationToken);
        if (setting is null)
        {
            setting = new CmsGlobalSetting { CreatedBy = _currentUser.Username };
            await _unitOfWork.GlobalSettings.AddAsync(setting, cancellationToken);
        }

        setting.WebsiteName = request.WebsiteName.Trim();
        setting.Tagline = request.Tagline?.Trim();
        setting.LogoMediaId = request.LogoMediaId;
        setting.LogoUrl = request.LogoUrl?.Trim();
        setting.FaviconMediaId = request.FaviconMediaId;
        setting.FaviconUrl = request.FaviconUrl?.Trim();
        setting.PrimaryColor = request.PrimaryColor.Trim();
        setting.SecondaryColor = request.SecondaryColor.Trim();
        setting.AccentColor = request.AccentColor.Trim();
        setting.DefaultFont = request.DefaultFont.Trim();
        setting.TopAnnouncementText = request.TopAnnouncementText?.Trim();
        setting.HeaderSettingsJson = JsonHelper.NormalizeJsonObject(request.HeaderSettingsJson);
        setting.FooterSettingsJson = JsonHelper.NormalizeJsonObject(request.FooterSettingsJson);
        setting.SocialLinksJson = JsonHelper.NormalizeJsonObject(request.SocialLinksJson);
        setting.ContactInfoJson = JsonHelper.NormalizeJsonObject(request.ContactInfoJson);
        setting.DefaultSeoJson = JsonHelper.NormalizeJsonObject(request.DefaultSeoJson);
        setting.UpdatedBy = _currentUser.Username;

        _unitOfWork.GlobalSettings.Update(setting);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        await _cacheService.RemoveAsync(CmsConstants.CacheKeys.PublicGlobalSettings, cancellationToken);
        await _cacheService.RemoveByPrefixAsync(CmsConstants.CacheKeys.PublicPagePrefix, cancellationToken);

        return setting.ToDto();
    }
}
