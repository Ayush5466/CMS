using CMS.Application.Common;
using CMS.Application.DTOs.Auth;
using CMS.Application.DTOs.Menus;
using CMS.Application.DTOs.Pages;
using CMS.Application.DTOs.Sections;
using CMS.Application.DTOs.SectionTemplates;
using CMS.Application.DTOs.Settings;
using FluentValidation;

namespace CMS.Application.Validators;

public class LoginRequestValidator : AbstractValidator<LoginRequest>
{
    public LoginRequestValidator()
    {
        RuleFor(x => x.UsernameOrEmail).NotEmpty().MaximumLength(150);
        RuleFor(x => x.Password).NotEmpty().MinimumLength(4).MaximumLength(100);
    }
}

public class CreatePageRequestValidator : AbstractValidator<CreatePageRequest>
{
    public CreatePageRequestValidator()
    {
        RuleFor(x => x.PageName).NotEmpty().MaximumLength(150);
        RuleFor(x => x.Slug).NotEmpty().MaximumLength(200)
            .Must(SlugHelper.IsValidSlug).WithMessage("Slug must contain valid URL characters.");
        RuleFor(x => x.PageTitle).NotEmpty().MaximumLength(250);
        RuleFor(x => x.MetaTitle).MaximumLength(250);
        RuleFor(x => x.MetaDescription).MaximumLength(500);
        RuleFor(x => x.MetaKeywords).MaximumLength(500);
    }
}

public class UpdatePageRequestValidator : AbstractValidator<UpdatePageRequest>
{
    public UpdatePageRequestValidator()
    {
        RuleFor(x => x.PageName).NotEmpty().MaximumLength(150);
        RuleFor(x => x.Slug).NotEmpty().MaximumLength(200)
            .Must(SlugHelper.IsValidSlug).WithMessage("Slug must contain valid URL characters.");
        RuleFor(x => x.PageTitle).NotEmpty().MaximumLength(250);
        RuleFor(x => x.MetaTitle).MaximumLength(250);
        RuleFor(x => x.MetaDescription).MaximumLength(500);
        RuleFor(x => x.MetaKeywords).MaximumLength(500);
    }
}

public class SaveDraftRequestValidator : AbstractValidator<SaveDraftRequest>
{
    public SaveDraftRequestValidator()
    {
        RuleFor(x => x.PageName).MaximumLength(150).When(x => x.PageName != null);
        RuleFor(x => x.Slug)
            .Must(SlugHelper.IsValidSlug).WithMessage("Slug must contain valid URL characters.")
            .When(x => !string.IsNullOrWhiteSpace(x.Slug));
        RuleFor(x => x.PageTitle).MaximumLength(250).When(x => x.PageTitle != null);

        RuleForEach(x => x.Sections!).ChildRules(section =>
        {
            section.RuleFor(s => s.SectionType).NotEmpty().MaximumLength(60);
            section.RuleFor(s => s.SectionName).NotEmpty().MaximumLength(150);
            section.RuleFor(s => s.SectionContentJson).Must(JsonHelper.IsValidJsonObject)
                .WithMessage("SectionContentJson must be a valid JSON object.");
            section.RuleFor(s => s.SectionStyleJson).Must(JsonHelper.IsValidJsonObject)
                .WithMessage("SectionStyleJson must be a valid JSON object.");
            section.RuleFor(s => s.AnimationJson).Must(JsonHelper.IsValidJsonObject)
                .WithMessage("AnimationJson must be a valid JSON object.");
            section.RuleFor(s => s.ResponsiveJson).Must(JsonHelper.IsValidJsonObject)
                .WithMessage("ResponsiveJson must be a valid JSON object.");
        }).When(x => x.Sections != null);
    }
}

public class CreateSectionRequestValidator : AbstractValidator<CreateSectionRequest>
{
    public CreateSectionRequestValidator()
    {
        RuleFor(x => x.PageId).NotEmpty();
        RuleFor(x => x.SectionType).NotEmpty().MaximumLength(60);
        RuleFor(x => x.SectionName).NotEmpty().MaximumLength(150);
        RuleFor(x => x.SectionContentJson).Must(JsonHelper.IsValidJsonObject)
            .WithMessage("SectionContentJson must be a valid JSON object.");
        RuleFor(x => x.SectionStyleJson).Must(JsonHelper.IsValidJsonObject)
            .WithMessage("SectionStyleJson must be a valid JSON object.");
        RuleFor(x => x.AnimationJson).Must(JsonHelper.IsValidJsonObject)
            .WithMessage("AnimationJson must be a valid JSON object.");
        RuleFor(x => x.ResponsiveJson).Must(JsonHelper.IsValidJsonObject)
            .WithMessage("ResponsiveJson must be a valid JSON object.");
    }
}

public class UpdateSectionRequestValidator : AbstractValidator<UpdateSectionRequest>
{
    public UpdateSectionRequestValidator()
    {
        RuleFor(x => x.SectionName).NotEmpty().MaximumLength(150);
        RuleFor(x => x.SectionContentJson).Must(JsonHelper.IsValidJsonObject)
            .WithMessage("SectionContentJson must be a valid JSON object.");
        RuleFor(x => x.SectionStyleJson).Must(JsonHelper.IsValidJsonObject)
            .WithMessage("SectionStyleJson must be a valid JSON object.");
        RuleFor(x => x.AnimationJson).Must(JsonHelper.IsValidJsonObject)
            .WithMessage("AnimationJson must be a valid JSON object.");
        RuleFor(x => x.ResponsiveJson).Must(JsonHelper.IsValidJsonObject)
            .WithMessage("ResponsiveJson must be a valid JSON object.");
    }
}

public class ReorderSectionsRequestValidator : AbstractValidator<ReorderSectionsRequest>
{
    public ReorderSectionsRequestValidator()
    {
        RuleFor(x => x.PageId).NotEmpty();
        RuleFor(x => x.Items).NotEmpty();
    }
}

public class CreateSectionTemplateRequestValidator : AbstractValidator<CreateSectionTemplateRequest>
{
    public CreateSectionTemplateRequestValidator()
    {
        RuleFor(x => x.SectionTypeKey).NotEmpty().MaximumLength(60);
        RuleFor(x => x.Name).NotEmpty().MaximumLength(150);
        RuleFor(x => x.Description).MaximumLength(500);
        RuleFor(x => x.Category).NotEmpty().MaximumLength(80);
        RuleFor(x => x.ThumbnailUrl).MaximumLength(500);
        RuleFor(x => x.ContentJson).Must(JsonHelper.IsValidJsonObject)
            .WithMessage("ContentJson must be a valid JSON object.");
        RuleFor(x => x.StyleJson).Must(JsonHelper.IsValidJsonObject)
            .WithMessage("StyleJson must be a valid JSON object.");
        RuleFor(x => x.AnimationJson).Must(JsonHelper.IsValidJsonObject)
            .WithMessage("AnimationJson must be a valid JSON object.");
        RuleFor(x => x.ResponsiveJson).Must(JsonHelper.IsValidJsonObject)
            .WithMessage("ResponsiveJson must be a valid JSON object.");
    }
}

public class UpdateSectionTemplateRequestValidator : AbstractValidator<UpdateSectionTemplateRequest>
{
    public UpdateSectionTemplateRequestValidator()
    {
        RuleFor(x => x.SectionTypeKey).NotEmpty().MaximumLength(60);
        RuleFor(x => x.Name).NotEmpty().MaximumLength(150);
        RuleFor(x => x.Description).MaximumLength(500);
        RuleFor(x => x.Category).NotEmpty().MaximumLength(80);
        RuleFor(x => x.ThumbnailUrl).MaximumLength(500);
        RuleFor(x => x.ContentJson).Must(JsonHelper.IsValidJsonObject)
            .WithMessage("ContentJson must be a valid JSON object.");
        RuleFor(x => x.StyleJson).Must(JsonHelper.IsValidJsonObject)
            .WithMessage("StyleJson must be a valid JSON object.");
        RuleFor(x => x.AnimationJson).Must(JsonHelper.IsValidJsonObject)
            .WithMessage("AnimationJson must be a valid JSON object.");
        RuleFor(x => x.ResponsiveJson).Must(JsonHelper.IsValidJsonObject)
            .WithMessage("ResponsiveJson must be a valid JSON object.");
    }
}

public class SaveSectionAsTemplateRequestValidator : AbstractValidator<SaveSectionAsTemplateRequest>
{
    public SaveSectionAsTemplateRequestValidator()
    {
        RuleFor(x => x.SectionId).NotEmpty();
        RuleFor(x => x.Name).NotEmpty().MaximumLength(150);
        RuleFor(x => x.Category).NotEmpty().MaximumLength(80);
    }
}

public class CreateMenuRequestValidator : AbstractValidator<CreateMenuRequest>
{
    public CreateMenuRequestValidator()
    {
        RuleFor(x => x.Name).NotEmpty().MaximumLength(100);
        RuleFor(x => x.Code).NotEmpty().MaximumLength(60);
    }
}

public class UpdateMenuRequestValidator : AbstractValidator<UpdateMenuRequest>
{
    public UpdateMenuRequestValidator()
    {
        RuleFor(x => x.Name).NotEmpty().MaximumLength(100);
        RuleFor(x => x.Code).NotEmpty().MaximumLength(60);
    }
}

public class CreateMenuItemRequestValidator : AbstractValidator<CreateMenuItemRequest>
{
    public CreateMenuItemRequestValidator()
    {
        RuleFor(x => x.MenuId).NotEmpty();
        RuleFor(x => x.Label).NotEmpty().MaximumLength(120);
        RuleFor(x => x.Target).Must(t => t is "_self" or "_blank")
            .WithMessage("Target must be '_self' or '_blank'.");
    }
}

public class UpdateMenuItemRequestValidator : AbstractValidator<UpdateMenuItemRequest>
{
    public UpdateMenuItemRequestValidator()
    {
        RuleFor(x => x.Label).NotEmpty().MaximumLength(120);
        RuleFor(x => x.Target).Must(t => t is "_self" or "_blank")
            .WithMessage("Target must be '_self' or '_blank'.");
    }
}

public class UpdateGlobalSettingRequestValidator : AbstractValidator<UpdateGlobalSettingRequest>
{
    public UpdateGlobalSettingRequestValidator()
    {
        RuleFor(x => x.WebsiteName).NotEmpty().MaximumLength(150);
        RuleFor(x => x.PrimaryColor).NotEmpty().MaximumLength(30);
        RuleFor(x => x.SecondaryColor).NotEmpty().MaximumLength(30);
        RuleFor(x => x.AccentColor).NotEmpty().MaximumLength(30);
        RuleFor(x => x.DefaultFont).NotEmpty().MaximumLength(100);
        RuleFor(x => x.HeaderSettingsJson).Must(JsonHelper.IsValidJsonObject);
        RuleFor(x => x.FooterSettingsJson).Must(JsonHelper.IsValidJsonObject);
        RuleFor(x => x.SocialLinksJson).Must(JsonHelper.IsValidJsonObject);
        RuleFor(x => x.ContactInfoJson).Must(JsonHelper.IsValidJsonObject);
        RuleFor(x => x.DefaultSeoJson).Must(JsonHelper.IsValidJsonObject);
    }
}
