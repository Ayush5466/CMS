using System.Text.Json;
using System.Text.Json.Nodes;
using System.Text.RegularExpressions;
using CMS.Application.Interfaces.Services;

namespace CMS.Infrastructure.Services;

public partial class HtmlSanitizerService : IHtmlSanitizerService
{
    [GeneratedRegex(@"<(script|style|iframe|object|embed|form|meta|link|base)[^>]*>[\s\S]*?</\1\s*>", RegexOptions.IgnoreCase | RegexOptions.Compiled)]
    private static partial Regex DangerousBlockTagRegex();

    [GeneratedRegex(@"<(script|style|iframe|object|embed|form|meta|link|base)[^>]*/?>", RegexOptions.IgnoreCase | RegexOptions.Compiled)]
    private static partial Regex DangerousSelfClosingTagRegex();

    [GeneratedRegex(@"\s+on[a-z0-9_-]+\s*=\s*(?:""[^""]*""|'[^']*'|[^\s>]+)", RegexOptions.IgnoreCase | RegexOptions.Compiled)]
    private static partial Regex InlineEventHandlerRegex();

    [GeneratedRegex(@"(href|src|action|formaction)\s*=\s*([""']?)\s*(javascript:|vbscript:|data:text/html)[^""'>\s]*\2", RegexOptions.IgnoreCase | RegexOptions.Compiled)]
    private static partial Regex DangerousUrlAttrRegex();

    public string Sanitize(string? html)
    {
        if (string.IsNullOrEmpty(html))
            return string.Empty;

        var cleaned = DangerousBlockTagRegex().Replace(html, string.Empty);
        cleaned = DangerousSelfClosingTagRegex().Replace(cleaned, string.Empty);
        cleaned = InlineEventHandlerRegex().Replace(cleaned, string.Empty);
        cleaned = DangerousUrlAttrRegex().Replace(cleaned, "$1=\"#\"");
        return cleaned;
    }

    public string SanitizeJsonRichTextFields(string json)
    {
        if (string.IsNullOrWhiteSpace(json))
            return "{}";

        try
        {
            var node = JsonNode.Parse(json);
            if (node is null) return "{}";
            SanitizeNode(node);
            return node.ToJsonString(new JsonSerializerOptions { WriteIndented = false });
        }
        catch
        {
            return json;
        }
    }

    private void SanitizeNode(JsonNode node)
    {
        switch (node)
        {
            case JsonObject obj:
                foreach (var key in obj.Select(kvp => kvp.Key).ToList())
                {
                    var child = obj[key];
                    if (child is JsonValue val && val.TryGetValue<string>(out var strVal))
                    {
                        if (strVal.Contains('<') || strVal.Contains("javascript:", StringComparison.OrdinalIgnoreCase))
                        {
                            obj[key] = Sanitize(strVal);
                        }
                    }
                    else if (child is not null)
                    {
                        SanitizeNode(child);
                    }
                }
                break;

            case JsonArray arr:
                for (var i = 0; i < arr.Count; i++)
                {
                    var child = arr[i];
                    if (child is JsonValue val && val.TryGetValue<string>(out var strVal))
                    {
                        if (strVal.Contains('<') || strVal.Contains("javascript:", StringComparison.OrdinalIgnoreCase))
                        {
                            arr[i] = Sanitize(strVal);
                        }
                    }
                    else if (child is not null)
                    {
                        SanitizeNode(child);
                    }
                }
                break;
        }
    }
}
