namespace CMS.Shared.Constants;

public static class CmsConstants
{
    public static class Roles
    {
        public const string Admin = "Admin";
        public const string Editor = "Editor";
    }

    public static class CacheKeys
    {
        public const string PublicPagePrefix = "cms:public:page:";
        public const string PublicMenuPrefix = "cms:public:menu:";
        public const string PublicAllMenus = "cms:public:menus:all";
        public const string PublicGlobalSettings = "cms:public:settings";
        public const string SectionTypes = "cms:section-types:all";

        public static string PublicPage(string slug) => $"{PublicPagePrefix}{slug.Trim().ToLowerInvariant()}";
        public static string PublicMenu(string code) => $"{PublicMenuPrefix}{code.Trim().ToLowerInvariant()}";
    }

    public static class SectionTypes
    {
        public const string Header = "header";
        public const string Hero = "hero";
        public const string About = "about";
        public const string Services = "services";
        public const string Features = "features";
        public const string Gallery = "gallery";
        public const string Video = "video";
        public const string Testimonials = "testimonials";
        public const string Statistics = "statistics";
        public const string Team = "team";
        public const string Pricing = "pricing";
        public const string Faq = "faq";
        public const string Contact = "contact";
        public const string Footer = "footer";
        public const string Custom = "custom";
    }
}
