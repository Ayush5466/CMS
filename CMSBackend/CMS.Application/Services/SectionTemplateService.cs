using CMS.Application.Common;
using CMS.Application.DTOs.SectionTemplates;
using CMS.Application.Interfaces.Repositories;
using CMS.Application.Interfaces.Services;
using CMS.Application.Mappers;
using CMS.Domain.Entities;
using CMS.Shared.Exceptions;

namespace CMS.Application.Services;

public class SectionTemplateService : ISectionTemplateService
{
    private readonly IUnitOfWork _unitOfWork;
    private readonly IHtmlSanitizerService _sanitizer;
    private readonly ICurrentUserService _currentUser;

    public SectionTemplateService(
        IUnitOfWork unitOfWork,
        IHtmlSanitizerService sanitizer,
        ICurrentUserService currentUser)
    {
        _unitOfWork = unitOfWork;
        _sanitizer = sanitizer;
        _currentUser = currentUser;
    }

    public async Task<IReadOnlyList<SectionTemplateDto>> GetTemplatesAsync(string? sectionType = null, string? category = null, CancellationToken cancellationToken = default)
    {
        var templates = await _unitOfWork.SectionTemplates.GetBySectionTypeAsync(sectionType, category, cancellationToken);
        var usageCounts = await _unitOfWork.SectionTemplates.GetUsageCountsAsync(cancellationToken);
        return templates.Select(t => t.ToDto(usageCounts.GetValueOrDefault(t.Id, 0))).ToList();
    }

    public async Task<SectionTemplateDto> GetByIdAsync(Guid id, CancellationToken cancellationToken = default)
    {
        var template = await _unitOfWork.SectionTemplates.GetByIdAsync(id, cancellationToken)
            ?? throw new NotFoundException("SectionTemplate", id);
        var usageCount = await _unitOfWork.SectionTemplates.GetUsageCountAsync(id, cancellationToken);
        return template.ToDto(usageCount);
    }

    public async Task<SectionTemplateDto> CreateAsync(CreateSectionTemplateRequest request, CancellationToken cancellationToken = default)
    {
        var typeKey = request.SectionTypeKey.Trim().ToLowerInvariant();
        var sectionType = await _unitOfWork.SectionTypes.GetByTypeKeyAsync(typeKey, cancellationToken)
            ?? throw new NotFoundException($"SectionType '{typeKey}' was not found.");

        var template = new CmsSectionTemplate
        {
            SectionTypeId = sectionType.Id,
            SectionTypeKey = sectionType.TypeKey,
            Name = request.Name.Trim(),
            Description = request.Description?.Trim(),
            Category = request.Category.Trim(),
            ThumbnailUrl = request.ThumbnailUrl?.Trim(),
            ContentJson = _sanitizer.SanitizeJsonRichTextFields(JsonHelper.NormalizeJsonObject(request.ContentJson)),
            StyleJson = JsonHelper.NormalizeJsonObject(request.StyleJson),
            AnimationJson = JsonHelper.NormalizeJsonObject(request.AnimationJson),
            ResponsiveJson = JsonHelper.NormalizeJsonObject(request.ResponsiveJson),
            IsSystemTemplate = false,
            IsActive = request.IsActive,
            CreatedBy = _currentUser.Username
        };

        await _unitOfWork.SectionTemplates.AddAsync(template, cancellationToken);
        await _unitOfWork.SaveChangesAsync(cancellationToken);
        return template.ToDto(0);
    }

    public async Task<SectionTemplateDto> UpdateAsync(Guid id, UpdateSectionTemplateRequest request, CancellationToken cancellationToken = default)
    {
        var template = await _unitOfWork.SectionTemplates.GetByIdAsync(id, cancellationToken)
            ?? throw new NotFoundException("SectionTemplate", id);

        var typeKey = request.SectionTypeKey.Trim().ToLowerInvariant();
        var sectionType = await _unitOfWork.SectionTypes.GetByTypeKeyAsync(typeKey, cancellationToken)
            ?? throw new NotFoundException($"SectionType '{typeKey}' was not found.");

        template.SectionTypeId = sectionType.Id;
        template.SectionTypeKey = sectionType.TypeKey;
        template.Name = request.Name.Trim();
        template.Description = request.Description?.Trim();
        template.Category = request.Category.Trim();
        template.ThumbnailUrl = string.IsNullOrWhiteSpace(request.ThumbnailUrl) ? null : request.ThumbnailUrl.Trim();
        template.ContentJson = _sanitizer.SanitizeJsonRichTextFields(JsonHelper.NormalizeJsonObject(request.ContentJson));
        template.StyleJson = JsonHelper.NormalizeJsonObject(request.StyleJson);
        template.AnimationJson = JsonHelper.NormalizeJsonObject(request.AnimationJson);
        template.ResponsiveJson = JsonHelper.NormalizeJsonObject(request.ResponsiveJson);
        template.IsActive = request.IsActive;
        template.UpdatedBy = _currentUser.Username;

        _unitOfWork.SectionTemplates.Update(template);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        var usageCount = await _unitOfWork.SectionTemplates.GetUsageCountAsync(id, cancellationToken);
        return template.ToDto(usageCount);
    }

    public async Task<SectionTemplateDto> SaveFromSectionAsync(SaveSectionAsTemplateRequest request, CancellationToken cancellationToken = default)
    {
        var section = await _unitOfWork.Sections.GetByIdAsync(request.SectionId, cancellationToken)
            ?? throw new NotFoundException("Section", request.SectionId);

        var sectionType = await _unitOfWork.SectionTypes.GetByTypeKeyAsync(section.SectionType, cancellationToken)
            ?? throw new NotFoundException($"SectionType '{section.SectionType}' was not found.");

        var template = new CmsSectionTemplate
        {
            SectionTypeId = sectionType.Id,
            SectionTypeKey = section.SectionType,
            Name = request.Name.Trim(),
            Description = request.Description?.Trim() ?? $"Saved from section '{section.SectionName}'",
            Category = request.Category.Trim(),
            ContentJson = section.SectionContentJson,
            StyleJson = section.SectionStyleJson,
            AnimationJson = section.AnimationJson,
            ResponsiveJson = section.ResponsiveJson,
            IsSystemTemplate = false,
            CreatedBy = _currentUser.Username
        };

        await _unitOfWork.SectionTemplates.AddAsync(template, cancellationToken);
        await _unitOfWork.SaveChangesAsync(cancellationToken);
        return template.ToDto();
    }

    public async Task DeleteAsync(Guid id, CancellationToken cancellationToken = default)
    {
        var template = await _unitOfWork.SectionTemplates.GetByIdAsync(id, cancellationToken)
            ?? throw new NotFoundException("SectionTemplate", id);

        if (template.IsSystemTemplate)
            throw new BadRequestException("System templates cannot be deleted.");

        _unitOfWork.SectionTemplates.SoftDelete(template, _currentUser.Username);
        await _unitOfWork.SaveChangesAsync(cancellationToken);
    }
}
