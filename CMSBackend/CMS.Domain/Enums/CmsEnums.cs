namespace CMS.Domain.Enums;

public enum PageStatus
{
    Draft = 0,
    Published = 1,
    Archived = 2
}

public enum MediaType
{
    Image = 1,
    Video = 2,
    Document = 3
}

public enum MenuLocation
{
    Header = 1,
    Footer = 2,
    Sidebar = 3,
    Custom = 4
}

public enum PublishAction
{
    Published = 1,
    Unpublished = 2,
    Restored = 3
}
