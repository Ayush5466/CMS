using CMS.Application.DTOs.Dashboard;
using CMS.Application.Interfaces.Repositories;
using CMS.Application.Interfaces.Services;
using CMS.Application.Mappers;
using CMS.Domain.Enums;
using CMS.Shared.Common;

namespace CMS.Application.Services;

public class DashboardService : IDashboardService
{
    private readonly IUnitOfWork _unitOfWork;

    public DashboardService(IUnitOfWork unitOfWork)
    {
        _unitOfWork = unitOfWork;
    }

    public async Task<DashboardSummaryDto> GetSummaryAsync(CancellationToken cancellationToken = default)
    {
        var totalPages = await _unitOfWork.Pages.CountAsync(null, cancellationToken);
        var publishedPages = await _unitOfWork.Pages.CountAsync(p => p.IsPublished && p.Status == PageStatus.Published, cancellationToken);
        var draftPages = totalPages - publishedPages;
        var totalSections = await _unitOfWork.Sections.CountAsync(null, cancellationToken);
        var totalTemplates = await _unitOfWork.SectionTemplates.CountAsync(null, cancellationToken);
        var totalMedia = await _unitOfWork.Media.CountAsync(null, cancellationToken);
        var totalMenus = await _unitOfWork.Menus.CountAsync(null, cancellationToken);

        var recentPaged = await _unitOfWork.Pages.GetPagedAsync(new PaginationRequest { PageNumber = 1, PageSize = 6 }, null, cancellationToken);
        var recentHistory = await _unitOfWork.PublishHistories.GetRecentAsync(10, cancellationToken);

        return new DashboardSummaryDto
        {
            TotalPages = totalPages,
            PublishedPages = publishedPages,
            DraftPages = draftPages,
            TotalSections = totalSections,
            TotalTemplates = totalTemplates,
            TotalMediaFiles = totalMedia,
            TotalMenus = totalMenus,
            RecentPages = recentPaged.Items.Select(p => p.ToSummaryDto()).ToList(),
            RecentPublishActivities = recentHistory.Select(h => h.ToDto()).ToList()
        };
    }
}
