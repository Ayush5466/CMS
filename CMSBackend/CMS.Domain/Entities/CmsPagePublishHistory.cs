using CMS.Domain.Common;
using CMS.Domain.Enums;

namespace CMS.Domain.Entities;

public class CmsPagePublishHistory : AuditableEntity
{
    public Guid PageId { get; set; }
    public int VersionNumber { get; set; }
    public PublishAction Action { get; set; }
    public string PerformedBy { get; set; } = "System";
    public DateTime ActionAt { get; set; } = DateTime.UtcNow;
    public string? Notes { get; set; }
    public string SnapshotSummaryJson { get; set; } = "{}";

    public CmsPage? Page { get; set; }
}
