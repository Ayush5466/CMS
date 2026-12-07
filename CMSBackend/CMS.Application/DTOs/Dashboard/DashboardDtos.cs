using CMS.Application.DTOs.Pages;
using CMS.Application.DTOs.Versions;

namespace CMS.Application.DTOs.Dashboard;

public class DashboardSummaryDto
{
    public int TotalPages { get; set; }
    public int PublishedPages { get; set; }
    public int DraftPages { get; set; }
    public int TotalSections { get; set; }
    public int TotalTemplates { get; set; }
    public int TotalMediaFiles { get; set; }
    public int TotalMenus { get; set; }
    public IReadOnlyList<PageSummaryDto> RecentPages { get; set; } = Array.Empty<PageSummaryDto>();
    public IReadOnlyList<PagePublishHistoryDto> RecentPublishActivities { get; set; } = Array.Empty<PagePublishHistoryDto>();
}
