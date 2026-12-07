using CMS.Application.Interfaces.Services;
using CMS.Application.Services;
using FluentValidation;
using Microsoft.Extensions.DependencyInjection;

namespace CMS.Application;

public static class ApplicationServiceRegistration
{
    public static IServiceCollection AddCmsApplication(this IServiceCollection services)
    {
        services.AddValidatorsFromAssembly(typeof(ApplicationServiceRegistration).Assembly);

        services.AddScoped<IAuthService, AuthService>();
        services.AddScoped<IPageService, PageService>();
        services.AddScoped<ISectionService, SectionService>();
        services.AddScoped<ISectionTemplateService, SectionTemplateService>();
        services.AddScoped<IMediaService, MediaService>();
        services.AddScoped<IMenuService, MenuService>();
        services.AddScoped<IGlobalSettingService, GlobalSettingService>();
        services.AddScoped<IPageVersionService, PageVersionService>();
        services.AddScoped<IPublicCmsService, PublicCmsService>();
        services.AddScoped<IDashboardService, DashboardService>();

        return services;
    }
}
