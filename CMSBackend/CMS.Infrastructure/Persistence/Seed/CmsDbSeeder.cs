using System.Text.Json;
using CMS.Application.Interfaces.Services;
using CMS.Domain.Entities;
using CMS.Domain.Enums;
using CMS.Shared.Constants;
using Microsoft.EntityFrameworkCore;

namespace CMS.Infrastructure.Persistence.Seed;

public static class CmsDbSeeder
{
    public static async Task SeedAsync(CmsDbContext context, IPasswordHasher passwordHasher, CancellationToken cancellationToken = default)
    {
        await SeedUsersAsync(context, passwordHasher, cancellationToken);
        await SeedGlobalSettingsAsync(context, cancellationToken);
        var sectionTypes = await SeedSectionTypesAndTemplatesAsync(context, cancellationToken);
        await SeedMenusAsync(context, cancellationToken);
        await SeedInitialPagesAsync(context, sectionTypes, cancellationToken);
    }

    private static async Task SeedUsersAsync(CmsDbContext context, IPasswordHasher hasher, CancellationToken ct)
    {
        if (await context.CmsUsers.AnyAsync(ct))
            return;

        var admin = new CmsUser
        {
            Username = "admin",
            Email = "admin@bharatnxtwave.com",
            FullName = "BharatNXT Administrator",
            Role = CmsConstants.Roles.Admin,
            PasswordHash = hasher.Hash("Admin@123!"),
            CreatedBy = "Seeder"
        };

        await context.CmsUsers.AddAsync(admin, ct);
        await context.SaveChangesAsync(ct);
    }

    private static async Task SeedGlobalSettingsAsync(CmsDbContext context, CancellationToken ct)
    {
        if (await context.CmsGlobalSettings.AnyAsync(ct))
            return;

        var setting = new CmsGlobalSetting
        {
            WebsiteName = "Bharat NXT Wave",
            Tagline = "Funding Growth of India",
            LogoUrl = "/assets/logo.jpg",
            FaviconUrl = "/favicon.ico",
            PrimaryColor = "#3a1c91",
            SecondaryColor = "#ff9933",
            AccentColor = "#138808",
            DefaultFont = "Poppins",
            TopAnnouncementText = "India's #1 MSME Funding Platform — Check Eligibility Free | Fast Business Loans & Startup Support",
            HeaderSettingsJson = JsonSerializer.Serialize(new
            {
                sticky = true,
                showTopBar = true,
                showSearch = false,
                ctaText = "Talk to Expert",
                ctaLink = "/contactus"
            }),
            FooterSettingsJson = JsonSerializer.Serialize(new
            {
                copyrightText = "© 2026 Bharat NXT Wave. All rights reserved.",
                tagline = "Empowering startups and MSMEs across India with tailored consulting solutions for sustainable growth and success.",
                officeImage = "/assets/Footer Image.jpg",
                showContactForm = true
            }),
            SocialLinksJson = JsonSerializer.Serialize(new
            {
                facebook = "https://facebook.com",
                instagram = "https://instagram.com",
                linkedin = "https://linkedin.com",
                twitter = "https://x.com",
                whatsapp = "https://api.whatsapp.com/send/?phone=918595555756"
            }),
            ContactInfoJson = JsonSerializer.Serialize(new
            {
                phone = "+91-8595555756",
                email = "info@bharatnxtwave.com",
                address = "Ground floor, H-77, H Block, Sector 63, Noida, Uttar Pradesh - 201309",
                workingHours = "Mon - Sat: 9:30 AM - 6:30 PM"
            }),
            DefaultSeoJson = JsonSerializer.Serialize(new
            {
                metaTitle = "Bharat NXT Wave | MSME & Startup Consulting Platform",
                metaDescription = "Empowering Indian startups and MSMEs with company registration, certifications, government grants, and business funding.",
                metaKeywords = "MSME funding, startup india, private limited registration, GST, Bharat NXT Wave"
            }),
            CreatedBy = "Seeder"
        };

        await context.CmsGlobalSettings.AddAsync(setting, ct);
        await context.SaveChangesAsync(ct);
    }

    private static async Task<Dictionary<string, CmsSectionType>> SeedSectionTypesAndTemplatesAsync(CmsDbContext context, CancellationToken ct)
    {
        var existing = await context.CmsSectionTypes.ToListAsync(ct);
        if (existing.Count > 0)
            return existing.ToDictionary(x => x.TypeKey);

        var defaultStyle = JsonSerializer.Serialize(new
        {
            backgroundType = "solid",
            backgroundColor = "#ffffff",
            gradientFrom = "#050816",
            gradientTo = "#3a1c91",
            gradientAngle = 135,
            backgroundImageUrl = "",
            backgroundVideoUrl = "",
            overlayColor = "#050816",
            overlayOpacity = 0.45,
            fontFamily = "Poppins",
            fontSize = "16px",
            textColor = "#1e293b",
            headingColor = "#0f172a",
            paddingTop = "64px",
            paddingBottom = "64px",
            paddingLeft = "24px",
            paddingRight = "24px",
            marginTop = "0px",
            marginBottom = "0px",
            maxWidth = "1280px",
            minHeight = "auto",
            borderRadius = "0px",
            boxShadow = "none",
            textAlign = "left"
        });

        var defaultAnim = JsonSerializer.Serialize(new
        {
            entranceAnimation = "fade-up",
            hoverAnimation = "lift",
            durationMs = 700,
            delayMs = 0
        });

        var defaultResp = JsonSerializer.Serialize(new
        {
            desktop = new { columns = 3, hidden = false, paddingScale = 1.0, fontSizeScale = 1.0 },
            tablet = new { columns = 2, hidden = false, paddingScale = 0.85, fontSizeScale = 0.95 },
            mobile = new { columns = 1, hidden = false, paddingScale = 0.7, fontSizeScale = 0.9 }
        });

        var definitions = new List<(string Key, string Name, string Category, string Icon, string Desc, string Content)>
        {
            (CmsConstants.SectionTypes.Header, "Header Banner / Announcement", "Navigation", "view_headline", "Top promotional header strip or page banner header.",
                JsonSerializer.Serialize(new
                {
                    heading = "Welcome to Bharat NXT Wave",
                    subheading = "India's #1 MSME & Startup Consulting Platform",
                    badgeText = "Trusted Advisory",
                    ctaText = "Get Started",
                    ctaLink = "/contactus",
                    logoUrl = "/assets/logo.jpg"
                })),
            (CmsConstants.SectionTypes.Hero, "Hero Banner", "Hero", "rocket_launch", "Full-impact hero section with heading, CTA buttons, media, and highlights.",
                JsonSerializer.Serialize(new
                {
                    badgeText = "Trusted by 20,000+ Indian Businesses",
                    heading = "Business Setup Made Easy",
                    highlightWord = "Business",
                    subheading = "Private Limited, LLP, MSME, FSSAI & more — start your dream business with expert support.",
                    richText = "<p>Comprehensive compliance, certification, and funding support tailored for Indian founders.</p>",
                    primaryButtonText = "Talk to Expert",
                    primaryButtonLink = "/contactus",
                    secondaryButtonText = "View Services",
                    secondaryButtonLink = "/services",
                    imageUrl = "/assets/hero-man.png",
                    highlights = new[]
                    {
                        new { value = "20K+", label = "Businesses" },
                        new { value = "5+", label = "Years Experience" },
                        new { value = "98%", label = "Success Rate" }
                    }
                })),
            (CmsConstants.SectionTypes.About, "About Us", "Content", "info", "Two-column about section with story, rich text, image or video.",
                JsonSerializer.Serialize(new
                {
                    tag = "About Us",
                    heading = "Various Services That You Can Get In Our Company",
                    subheading = "Simplifying your entrepreneurial journey across India",
                    richText = "<p>BharatNXT Wave is a consulting firm dedicated to helping small startups and MSMEs in India achieve their full potential with reliable compliance, registration, and funding advisory.</p>",
                    buttonText = "Explore More",
                    buttonLink = "/aboutus",
                    imageUrl = "/assets/about1.jpg",
                    videoUrl = "/assets/HomeVideo.mp4"
                })),
            (CmsConstants.SectionTypes.Services, "Services Grid", "Business", "grid_view", "Showcase grid of services with icons, summaries, and links.",
                JsonSerializer.Serialize(new
                {
                    tag = "Our Services",
                    heading = "Tailored Business Solutions",
                    subheading = "End-to-end registration, licensing, and growth advisory",
                    items = new[]
                    {
                        new { title = "Private Limited Registration", description = "Fast incorporation with DIN, DSC, MOA, AOA & PAN/TAN.", icon = "business", link = "/privatelimited", imageUrl = "/assets/business1.jpg" },
                        new { title = "Startup India Certificate", description = "DPIIT recognition and tax exemption eligibility support.", icon = "rocket_launch", link = "/startupindiacertificate", imageUrl = "/assets/business 2.jpg" },
                        new { title = "GST & Tax Compliance", description = "Seamless GST registration, filing, and advisory.", icon = "receipt_long", link = "/gstcertificate", imageUrl = "/assets/business 3.jpg" }
                    }
                })),
            (CmsConstants.SectionTypes.Features, "Features Showcase", "Business", "stars", "Highlight key value propositions and differentiators.",
                JsonSerializer.Serialize(new
                {
                    tag = "Why Choose Us",
                    heading = "WHY CHOOSE BHARATNXT WAVE",
                    subheading = "Empowering Indian startups with world-class consultation and seamless execution.",
                    items = new[]
                    {
                        new { title = "Deep Market Understanding", description = "Deep understanding of Indian MSME challenges and market dynamics.", icon = "insights" },
                        new { title = "Tailored Solutions", description = "Customized, actionable strategies designed specifically for your growth.", icon = "tune" },
                        new { title = "Expert Consultants", description = "A dedicated team of experienced professionals guiding you at every step.", icon = "groups" },
                        new { title = "Commitment to Success", description = "We partner with you to ensure sustainable long-term growth.", icon = "verified" }
                    }
                })),
            (CmsConstants.SectionTypes.Gallery, "Image Gallery", "Media", "collections", "Responsive multi-image showcase gallery with captions.",
                JsonSerializer.Serialize(new
                {
                    tag = "Gallery",
                    heading = "Inside Our Workspace & Events",
                    subheading = "Moments from client workshops and team milestones",
                    images = new[]
                    {
                        new { url = "/assets/business1.jpg", caption = "Business Strategy Session", alt = "Business Strategy" },
                        new { url = "/assets/business 2.jpg", caption = "Collaborative Consulting", alt = "Team Discussion" },
                        new { url = "/assets/business 3.jpg", caption = "Founder Advisory", alt = "Client Meeting" },
                        new { url = "/assets/business 4.jpg", caption = "Growth Milestones", alt = "Success Celebration" }
                    }
                })),
            (CmsConstants.SectionTypes.Video, "Video Section", "Media", "play_circle", "Featured video showcase with poster, heading, and description.",
                JsonSerializer.Serialize(new
                {
                    tag = "Watch Story",
                    heading = "See How We Empower MSMEs",
                    subheading = "A closer look at our consulting workflow and founder impact.",
                    videoUrl = "/assets/AboutUs.mp4",
                    posterUrl = "/assets/about-banner.jpg",
                    autoplay = false,
                    muted = true,
                    loop = true,
                    controls = true
                })),
            (CmsConstants.SectionTypes.Testimonials, "Testimonials", "Social Proof", "format_quote", "Client reviews, ratings, and success stories.",
                JsonSerializer.Serialize(new
                {
                    tag = "Client Stories",
                    heading = "What People Say About Us",
                    subheading = "Trusted by founders across India",
                    items = new[]
                    {
                        new { quote = "BharatNXT Wave gave our start-up the direction it needed! Their team patiently guided us from business planning to funding strategy.", author = "Priya Mehta", role = "Founder, FinServe", rating = 5, avatarUrl = "/assets/Emp1.jpg" },
                        new { quote = "As a first-time entrepreneur, I was overwhelmed with compliance. BharatNXT Wave made everything simple and stress-free.", author = "Rahul Verma", role = "Director, GreenAgro", rating = 5, avatarUrl = "/assets/Emp2.jpg" },
                        new { quote = "Reliable, transparent, and always available — we got a true long-term growth partner.", author = "Anjali Desai", role = "Co-founder, MedTech", rating = 5, avatarUrl = "/assets/Emp3.jpg" }
                    }
                })),
            (CmsConstants.SectionTypes.Statistics, "Statistics Counter", "Social Proof", "analytics", "Key metrics and achievement counters.",
                JsonSerializer.Serialize(new
                {
                    heading = "Tailored solutions to simplify your startup and MSME journey.",
                    subheading = "Together, let's build a brighter future for Indian businesses.",
                    items = new[]
                    {
                        new { value = "5+", label = "Years Experience", subLabel = "", accentColor = "#3a1c91" },
                        new { value = "5,000+", label = "Projects Completed", subLabel = "", accentColor = "#ff9933" },
                        new { value = "300+", label = "Services Offered", subLabel = "", accentColor = "#138808" },
                        new { value = "100+", label = "Professional Experts", subLabel = "", accentColor = "#1a73e8" },
                        new { value = "30+", label = "Cr of Fund Secured", subLabel = "by 250+ businesses", accentColor = "#e91e63" },
                        new { value = "2,000+", label = "Startup Support", subLabel = "", accentColor = "#f59e0b" }
                    }
                })),
            (CmsConstants.SectionTypes.Team, "Team Members", "People", "group", "Leadership and team member cards with photos and roles.",
                JsonSerializer.Serialize(new
                {
                    tag = "Our Team",
                    heading = "Meet Our Experts",
                    subheading = "Dedicated advisors driving founder success",
                    members = new[]
                    {
                        new { name = "Mishal Bhatia", role = "Managing Director", bio = "10+ years in MSME advisory & capital strategy.", photoUrl = "/assets/mishal-bhatia.jpg" },
                        new { name = "Nakul Bisht", role = "Head of Compliance", bio = "Corporate law & regulatory specialist.", photoUrl = "/assets/nakul-bisht.jpg" },
                        new { name = "Prashant Tiwari", role = "Funding Lead", bio = "Government grants & institutional credit advisor.", photoUrl = "/assets/prashant-tiwari.jpg" },
                        new { name = "Sumit Ray", role = "Growth Strategist", bio = "Startup scale-up & brand transformation.", photoUrl = "/assets/sumit-ray.jpg" }
                    }
                })),
            (CmsConstants.SectionTypes.Pricing, "Pricing Plans", "Business", "payments", "Transparent service packages and comparison tiers.",
                JsonSerializer.Serialize(new
                {
                    tag = "Pricing",
                    heading = "Transparent Consulting Plans",
                    subheading = "Choose a package tailored to your business stage",
                    plans = new[]
                    {
                        new { name = "Starter", price = "₹4,999", period = "one-time", badge = "", highlighted = false, ctaText = "Choose Starter", ctaLink = "/contactus", features = new[] { "Company Name Approval", "DIN & DSC for 2 Directors", "COI, PAN & TAN" } },
                        new { name = "Growth Pro", price = "₹11,999", period = "one-time", badge = "Most Popular", highlighted = true, ctaText = "Choose Growth", ctaLink = "/contactus", features = new[] { "Everything in Starter", "GST & MSME Udyam", "Startup India DPIIT Filing", "Dedicated CA Support" } },
                        new { name = "Enterprise Scale", price = "₹24,999", period = "one-time", badge = "", highlighted = false, ctaText = "Talk to Sales", ctaLink = "/contactus", features = new[] { "Full Compliance Suite", "Trademark Registration", "Funding Pitch Deck", "Priority Advisory" } }
                    }
                })),
            (CmsConstants.SectionTypes.Faq, "FAQ Accordion", "Content", "help_outline", "Expandable frequently asked questions.",
                JsonSerializer.Serialize(new
                {
                    tag = "FAQs",
                    heading = "Frequently Asked Questions",
                    subheading = "Clear answers to common registration and funding questions",
                    items = new[]
                    {
                        new { question = "How long does Private Limited Company registration take?", answer = "Typically 7 to 10 working days once all KYC documents and name approval are submitted." },
                        new { question = "Can Bharat NXT Wave help with Government Grants & CGTMSE loans?", answer = "Yes. Our funding specialists assist with eligibility checks, DPR preparation, and end-to-end application filing." },
                        new { question = "Do I need to visit an office physically?", answer = "No, our entire onboarding, document verification, and filing workflow is 100% digital across India." }
                    }
                })),
            (CmsConstants.SectionTypes.Contact, "Contact Section", "Engagement", "contact_mail", "Contact details and interactive inquiry form.",
                JsonSerializer.Serialize(new
                {
                    tag = "Get In Touch",
                    heading = "Have Questions? Write To Us",
                    subheading = "Our team responds within 1 business day",
                    phone = "+91-8595555756",
                    email = "info@bharatnxtwave.com",
                    address = "Ground floor, H-77, H Block, Sector 63, Noida, Uttar Pradesh - 201309",
                    submitButtonText = "Send Inquiry",
                    imageUrl = "/assets/Footer Image.jpg"
                })),
            (CmsConstants.SectionTypes.Footer, "Footer Banner", "Navigation", "call_to_action", "Rich call-to-action footer section.",
                JsonSerializer.Serialize(new
                {
                    brandName = "BHARAT NXT WAVE",
                    tagline = "Empowering startups and MSMEs across India with tailored consulting solutions.",
                    copyright = "© 2026 Bharat NXT Wave. All rights reserved.",
                    phone = "+91-8595555756",
                    email = "info@bharatnxtwave.com"
                })),
            (CmsConstants.SectionTypes.Custom, "Custom Content Block", "Content", "article", "Flexible rich-text, media, and button block for custom layouts.",
                JsonSerializer.Serialize(new
                {
                    tag = "Custom Block",
                    heading = "Custom Content Section",
                    subheading = "Flexible layout for announcements, articles, or landing blocks",
                    richText = "<p>Use the rich text editor and style controls to customize this block with typography, backgrounds, and animations.</p>",
                    imageUrl = "/assets/building-modern.jpg",
                    buttonText = "Learn More",
                    buttonLink = "/aboutus"
                }))
        };

        var createdTypes = new Dictionary<string, CmsSectionType>();
        var order = 1;
        foreach (var def in definitions)
        {
            var st = new CmsSectionType
            {
                TypeKey = def.Key,
                DisplayName = def.Name,
                Category = def.Category,
                Icon = def.Icon,
                Description = def.Desc,
                DefaultContentJson = def.Content,
                DefaultStyleJson = defaultStyle,
                DefaultAnimationJson = defaultAnim,
                DefaultResponsiveJson = defaultResp,
                SchemaJson = "{}",
                SortOrder = order++,
                CreatedBy = "Seeder"
            };
            await context.CmsSectionTypes.AddAsync(st, ct);
            createdTypes[st.TypeKey] = st;

            var tpl = new CmsSectionTemplate
            {
                SectionTypeId = st.Id,
                SectionTypeKey = st.TypeKey,
                Name = $"{def.Name} — Standard",
                Description = $"Pre-configured {def.Name.ToLowerInvariant()} template.",
                Category = def.Category,
                ContentJson = def.Content,
                StyleJson = defaultStyle,
                AnimationJson = defaultAnim,
                ResponsiveJson = defaultResp,
                IsSystemTemplate = true,
                CreatedBy = "Seeder"
            };
            await context.CmsSectionTemplates.AddAsync(tpl, ct);
        }

        await context.SaveChangesAsync(ct);
        return createdTypes;
    }

    private static async Task SeedMenusAsync(CmsDbContext context, CancellationToken ct)
    {
        if (await context.CmsMenus.AnyAsync(ct))
            return;

        var headerMenu = new CmsMenu
        {
            Name = "Primary Header Menu",
            Code = "main-header",
            Location = MenuLocation.Header,
            Description = "Top navigation bar including mega-menu links",
            CreatedBy = "Seeder"
        };

        var footerMenu = new CmsMenu
        {
            Name = "Footer Quick Links",
            Code = "main-footer",
            Location = MenuLocation.Footer,
            Description = "Footer navigation links",
            CreatedBy = "Seeder"
        };

        await context.CmsMenus.AddRangeAsync([headerMenu, footerMenu], ct);
        await context.SaveChangesAsync(ct);

        var servicesParent = new CmsMenuItem
        {
            MenuId = headerMenu.Id,
            Label = "Services",
            Url = "javascript:void(0)",
            IsMegaMenu = true,
            SortOrder = 3,
            CreatedBy = "Seeder"
        };

        await context.CmsMenuItems.AddRangeAsync(new[]
        {
            new CmsMenuItem { MenuId = headerMenu.Id, Label = "Home", Url = "/", PageSlug = "home", SortOrder = 1, CreatedBy = "Seeder" },
            new CmsMenuItem { MenuId = headerMenu.Id, Label = "About Us", Url = "/aboutus", PageSlug = "aboutus", SortOrder = 2, CreatedBy = "Seeder" },
            servicesParent,
            new CmsMenuItem { MenuId = headerMenu.Id, Label = "Contact Us", Url = "/contactus", PageSlug = "contactus", SortOrder = 4, CreatedBy = "Seeder" }
        }, ct);
        await context.SaveChangesAsync(ct);

        await context.CmsMenuItems.AddRangeAsync(new[]
        {
            new CmsMenuItem { MenuId = headerMenu.Id, ParentId = servicesParent.Id, Label = "Private Limited Company", Url = "/privatelimited", ColumnGroup = "Company Registration", SortOrder = 1, CreatedBy = "Seeder" },
            new CmsMenuItem { MenuId = headerMenu.Id, ParentId = servicesParent.Id, Label = "Limited Liability Partnership (LLP)", Url = "/limitedliabilitypartnership", ColumnGroup = "Company Registration", SortOrder = 2, CreatedBy = "Seeder" },
            new CmsMenuItem { MenuId = headerMenu.Id, ParentId = servicesParent.Id, Label = "One Person Company (OPC)", Url = "/onepersoncompany", ColumnGroup = "Company Registration", SortOrder = 3, CreatedBy = "Seeder" },
            new CmsMenuItem { MenuId = headerMenu.Id, ParentId = servicesParent.Id, Label = "Startup India Certificate", Url = "/startupindiacertificate", ColumnGroup = "Certificates", SortOrder = 4, CreatedBy = "Seeder" },
            new CmsMenuItem { MenuId = headerMenu.Id, ParentId = servicesParent.Id, Label = "GST Certificate", Url = "/gstcertificate", ColumnGroup = "Certificates", SortOrder = 5, CreatedBy = "Seeder" },
            new CmsMenuItem { MenuId = headerMenu.Id, ParentId = servicesParent.Id, Label = "Trademark Registration", Url = "/trademarkregistration", ColumnGroup = "Certificates", SortOrder = 6, CreatedBy = "Seeder" },

            new CmsMenuItem { MenuId = footerMenu.Id, Label = "Home", Url = "/", PageSlug = "home", SortOrder = 1, CreatedBy = "Seeder" },
            new CmsMenuItem { MenuId = footerMenu.Id, Label = "About Us", Url = "/aboutus", PageSlug = "aboutus", SortOrder = 2, CreatedBy = "Seeder" },
            new CmsMenuItem { MenuId = footerMenu.Id, Label = "Private Limited", Url = "/privatelimited", SortOrder = 3, CreatedBy = "Seeder" },
            new CmsMenuItem { MenuId = footerMenu.Id, Label = "Contact Us", Url = "/contactus", PageSlug = "contactus", SortOrder = 4, CreatedBy = "Seeder" }
        }, ct);

        await context.SaveChangesAsync(ct);
    }

    private static async Task SeedInitialPagesAsync(CmsDbContext context, Dictionary<string, CmsSectionType> types, CancellationToken ct)
    {
        if (await context.CmsPages.AnyAsync(ct))
            return;

        var now = DateTime.UtcNow;

        var homePage = new CmsPage
        {
            PageName = "Home",
            Slug = "home",
            PageTitle = "Bharat NXT Wave — Funding Growth of India",
            MetaTitle = "Bharat NXT Wave | Business Registration, Certifications & MSME Funding",
            MetaDescription = "Private Limited, LLP, MSME, FSSAI & more — start and scale your dream business with expert support.",
            MetaKeywords = "Bharat NXT Wave, MSME funding, Startup India, Private Limited, GST",
            Status = PageStatus.Published,
            IsPublished = true,
            PublishedAt = now,
            CurrentVersionNumber = 1,
            ShowHeader = true,
            ShowFooter = true,
            CreatedBy = "Seeder"
        };

        var aboutPage = new CmsPage
        {
            PageName = "About Us",
            Slug = "aboutus",
            PageTitle = "About Bharat NXT Wave",
            MetaTitle = "About Us | Bharat NXT Wave",
            MetaDescription = "Learn about our mission, leadership team, and commitment to empowering Indian MSMEs and startups.",
            Status = PageStatus.Published,
            IsPublished = true,
            PublishedAt = now,
            CurrentVersionNumber = 1,
            ShowHeader = true,
            ShowFooter = true,
            CreatedBy = "Seeder"
        };

        await context.CmsPages.AddRangeAsync([homePage, aboutPage], ct);
        await context.SaveChangesAsync(ct);

        string DarkHeroStyle() => JsonSerializer.Serialize(new
        {
            backgroundType = "gradient",
            backgroundColor = "#050816",
            gradientFrom = "#050816",
            gradientTo = "#1e1b4b",
            gradientAngle = 135,
            overlayColor = "#050816",
            overlayOpacity = 0.3,
            fontFamily = "Poppins",
            fontSize = "16px",
            textColor = "#e2e8f0",
            headingColor = "#ffffff",
            paddingTop = "88px",
            paddingBottom = "88px",
            paddingLeft = "24px",
            paddingRight = "24px",
            maxWidth = "1280px",
            textAlign = "left"
        });

        string LightSectionStyle(string bg = "#ffffff") => JsonSerializer.Serialize(new
        {
            backgroundType = "solid",
            backgroundColor = bg,
            fontFamily = "Poppins",
            fontSize = "16px",
            textColor = "#334155",
            headingColor = "#0f172a",
            paddingTop = "72px",
            paddingBottom = "72px",
            paddingLeft = "24px",
            paddingRight = "24px",
            maxWidth = "1280px",
            textAlign = "left"
        });

        string PurpleStatsStyle() => JsonSerializer.Serialize(new
        {
            backgroundType = "gradient",
            backgroundColor = "#1e1b4b",
            gradientFrom = "#1e1b4b",
            gradientTo = "#3a1c91",
            gradientAngle = 135,
            fontFamily = "Poppins",
            fontSize = "16px",
            textColor = "#e2e8f0",
            headingColor = "#ffffff",
            paddingTop = "72px",
            paddingBottom = "72px",
            paddingLeft = "24px",
            paddingRight = "24px",
            maxWidth = "1280px",
            textAlign = "center"
        });

        var homeSections = new List<CmsSection>
        {
            CreateSeedSection(homePage.Id, types[CmsConstants.SectionTypes.Hero], "Hero Banner", 1, styleJson: DarkHeroStyle()),
            CreateSeedSection(homePage.Id, types[CmsConstants.SectionTypes.About], "About Overview", 2, styleJson: LightSectionStyle("#ffffff")),
            CreateSeedSection(homePage.Id, types[CmsConstants.SectionTypes.Statistics], "Impact Statistics", 3, styleJson: PurpleStatsStyle()),
            CreateSeedSection(homePage.Id, types[CmsConstants.SectionTypes.Services], "Core Business Services", 4, styleJson: LightSectionStyle("#f8fafc")),
            CreateSeedSection(homePage.Id, types[CmsConstants.SectionTypes.Features], "Why Choose BharatNXT Wave", 5, styleJson: LightSectionStyle("#ffffff")),
            CreateSeedSection(homePage.Id, types[CmsConstants.SectionTypes.Testimonials], "Client Testimonials", 6, styleJson: LightSectionStyle("#f8f7ff")),
            CreateSeedSection(homePage.Id, types[CmsConstants.SectionTypes.Faq], "Frequently Asked Questions", 7, styleJson: LightSectionStyle("#ffffff"))
        };

        var aboutSections = new List<CmsSection>
        {
            CreateSeedSection(aboutPage.Id, types[CmsConstants.SectionTypes.Header], "About Header Banner", 1,
                contentJson: JsonSerializer.Serialize(new
                {
                    heading = "Empowering Indian Startups & MSMEs",
                    subheading = "Building sustainable enterprises with expert compliance, registration, and funding guidance.",
                    badgeText = "About Bharat NXT Wave",
                    ctaText = "Talk to Our Team",
                    ctaLink = "/contactus",
                    logoUrl = "/assets/logo.jpg"
                }),
                styleJson: DarkHeroStyle()),
            CreateSeedSection(aboutPage.Id, types[CmsConstants.SectionTypes.Video], "Our Story Video", 2, styleJson: LightSectionStyle("#ffffff")),
            CreateSeedSection(aboutPage.Id, types[CmsConstants.SectionTypes.Team], "Leadership & Experts", 3, styleJson: LightSectionStyle("#f8fafc")),
            CreateSeedSection(aboutPage.Id, types[CmsConstants.SectionTypes.Gallery], "Life at BharatNXT Wave", 4, styleJson: LightSectionStyle("#ffffff")),
            CreateSeedSection(aboutPage.Id, types[CmsConstants.SectionTypes.Contact], "Connect With Us", 5, styleJson: LightSectionStyle("#f8f7ff"))
        };

        await context.CmsSections.AddRangeAsync(homeSections.Concat(aboutSections), ct);

        await context.CmsPageVersions.AddRangeAsync(new[]
        {
            new CmsPageVersion
            {
                PageId = homePage.Id,
                VersionNumber = 1,
                PageName = homePage.PageName,
                Slug = homePage.Slug,
                PageTitle = homePage.PageTitle,
                MetaTitle = homePage.MetaTitle,
                MetaDescription = homePage.MetaDescription,
                MetaKeywords = homePage.MetaKeywords,
                Status = PageStatus.Published,
                SectionsSnapshotJson = JsonSerializer.Serialize(homeSections.Select(s => new
                {
                    s.SectionType, s.SectionName, s.SectionOrder, s.SectionContentJson,
                    s.SectionStyleJson, s.AnimationJson, s.ResponsiveJson, s.IsVisible
                })),
                ChangeNote = "Initial seeded published Home page",
                CreatedBy = "Seeder"
            },
            new CmsPageVersion
            {
                PageId = aboutPage.Id,
                VersionNumber = 1,
                PageName = aboutPage.PageName,
                Slug = aboutPage.Slug,
                PageTitle = aboutPage.PageTitle,
                MetaTitle = aboutPage.MetaTitle,
                MetaDescription = aboutPage.MetaDescription,
                MetaKeywords = aboutPage.MetaKeywords,
                Status = PageStatus.Published,
                SectionsSnapshotJson = JsonSerializer.Serialize(aboutSections.Select(s => new
                {
                    s.SectionType, s.SectionName, s.SectionOrder, s.SectionContentJson,
                    s.SectionStyleJson, s.AnimationJson, s.ResponsiveJson, s.IsVisible
                })),
                ChangeNote = "Initial seeded published About Us page",
                CreatedBy = "Seeder"
            }
        }, ct);

        await context.CmsPagePublishHistories.AddRangeAsync(new[]
        {
            new CmsPagePublishHistory
            {
                PageId = homePage.Id,
                VersionNumber = 1,
                Action = PublishAction.Published,
                PerformedBy = "Seeder",
                ActionAt = now,
                Notes = "Initial seed publish",
                SnapshotSummaryJson = JsonSerializer.Serialize(new { homePage.PageName, homePage.Slug, SectionCount = homeSections.Count }),
                CreatedBy = "Seeder"
            },
            new CmsPagePublishHistory
            {
                PageId = aboutPage.Id,
                VersionNumber = 1,
                Action = PublishAction.Published,
                PerformedBy = "Seeder",
                ActionAt = now,
                Notes = "Initial seed publish",
                SnapshotSummaryJson = JsonSerializer.Serialize(new { aboutPage.PageName, aboutPage.Slug, SectionCount = aboutSections.Count }),
                CreatedBy = "Seeder"
            }
        }, ct);

        await context.SaveChangesAsync(ct);
    }

    private static CmsSection CreateSeedSection(
        Guid pageId,
        CmsSectionType sectionType,
        string name,
        int order,
        string? contentJson = null,
        string? styleJson = null)
        => new()
        {
            PageId = pageId,
            SectionTypeId = sectionType.Id,
            SectionType = sectionType.TypeKey,
            SectionName = name,
            SectionOrder = order,
            SectionContentJson = contentJson ?? sectionType.DefaultContentJson,
            SectionStyleJson = styleJson ?? sectionType.DefaultStyleJson,
            AnimationJson = sectionType.DefaultAnimationJson,
            ResponsiveJson = sectionType.DefaultResponsiveJson,
            IsVisible = true,
            CreatedBy = "Seeder"
        };
}
