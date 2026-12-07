using System.Text.Json;
using System.Text.RegularExpressions;

namespace CMS.Application.Common;

public static partial class SlugHelper
{
    [GeneratedRegex(@"[^a-z0-9\-]+", RegexOptions.Compiled)]
    private static partial Regex InvalidSlugCharsRegex();

    [GeneratedRegex(@"-{2,}", RegexOptions.Compiled)]
    private static partial Regex MultipleHyphensRegex();

    public static string Normalize(string? input)
    {
        if (string.IsNullOrWhiteSpace(input))
            return string.Empty;

        var trimmed = input.Trim().ToLowerInvariant().Trim('/');
        if (string.IsNullOrEmpty(trimmed) || trimmed == "index")
            return "home";

        var replaced = trimmed.Replace(' ', '-').Replace('_', '-');
        replaced = InvalidSlugCharsRegex().Replace(replaced, "-");
        replaced = MultipleHyphensRegex().Replace(replaced, "-");
        return replaced.Trim('-');
    }

    public static bool IsValidSlug(string? slug)
    {
        if (string.IsNullOrWhiteSpace(slug))
            return false;

        var normalized = Normalize(slug);
        return normalized.Length >= 1 && normalized.Length <= 200;
    }
}

public static class JsonHelper
{
    public static readonly JsonSerializerOptions DefaultOptions = new()
    {
        PropertyNamingPolicy = JsonNamingPolicy.CamelCase,
        WriteIndented = false
    };

    public static bool IsValidJsonObject(string? json)
    {
        if (string.IsNullOrWhiteSpace(json))
            return true;

        try
        {
            using var doc = JsonDocument.Parse(json);
            return doc.RootElement.ValueKind == JsonValueKind.Object;
        }
        catch
        {
            return false;
        }
    }

    public static bool IsValidJson(string? json)
    {
        if (string.IsNullOrWhiteSpace(json))
            return true;

        try
        {
            using var doc = JsonDocument.Parse(json);
            return doc.RootElement.ValueKind is JsonValueKind.Object or JsonValueKind.Array;
        }
        catch
        {
            return false;
        }
    }

    public static string NormalizeJsonObject(string? json, string fallback = "{}")
    {
        if (string.IsNullOrWhiteSpace(json))
            return fallback;

        using var doc = JsonDocument.Parse(json);
        return doc.RootElement.GetRawText();
    }
}
