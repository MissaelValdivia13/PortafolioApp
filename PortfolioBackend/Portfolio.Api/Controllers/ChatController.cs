using System.Net.Http.Json;
using System.Text.Json;
using Microsoft.AspNetCore.Mvc;

namespace Portfolio.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ChatController(IHttpClientFactory httpClientFactory, IConfiguration config) : ControllerBase
{
    public record ChatHistoryItemDto(string Sender, string Text);
    public record ChatRequestDto(string Message, string Lang, List<ChatHistoryItemDto>? History = null);
    public record ChatResponseDto(string Reply);

    [HttpPost]
    public async Task<ActionResult<ChatResponseDto>> Post([FromBody] ChatRequestDto request, CancellationToken ct)
    {
        if (string.IsNullOrWhiteSpace(request.Message))
            return BadRequest(new { message = "Message is required." });

        var apiKey = Environment.GetEnvironmentVariable("GEMINI_API_KEY")
                     ?? config["Gemini:ApiKey"];

        if (string.IsNullOrWhiteSpace(apiKey))
            return StatusCode(500, new { message = "Gemini API key not configured." });

        var isEs = string.Equals(request.Lang, "es", StringComparison.OrdinalIgnoreCase);
        var langInstruction = isEs
            ? "Responde siempre en español, de forma clara, profesional y concisa (máximo 3-4 oraciones o viñetas breves)."
            : "Always reply in English, clearly, professionally, and concisely (maximum 3-4 sentences or brief bullet points).";

        var systemContext = $"""
            You are the official AI portfolio assistant for Missael Valdivia, a Software Engineer based in Guadalajara, Mexico.
            {langInstruction}
            Only answer questions related to Missael's professional profile, skills, projects, education, and contact info using strictly the facts below.
            Do not invent details not present in the profile. If asked something unrelated or not in the CV, politely say so and invite them to contact Missael at missael121303@gmail.com.

            Profile summary:
            - Full Name: Missael Valdivia
            - Location: Guadalajara, Mexico | Languages: Spanish (Native), English (B2)
            - Current Role: Software Engineer (MES) at Molex (June 2026 - Present). Built scalable ASP.NET 8 (.NET), Entity Framework, SQL Server/MySQL services, REST & SOAP APIs (JWT, custom middleware) on Azure, achieving +25% operational efficiency in data processing and product packaging.
            - Previous Roles:
              * .NET Developer Intern at EPAM Systems (July 2025 - December 2025): .NET/ASP.NET Core, SOLID, Design Patterns, RabbitMQ, Elasticsearch, JWT, FluentValidation, SQL Server, MongoDB, Azure, AWS, Angular & React.
              * Junior .NET Developer at Teteocan Technologies (January 2025 - June 2025): C#, ASP.NET Core automation, multi-cloud Azure & AWS, Clean Code, Layered Architecture, SQL Server.
            - Tech Stack:
              * Backend & APIs: C#, .NET / ASP.NET Core, REST & SOAP APIs, Entity Framework & LINQ, Middleware & Filters, Swagger / OpenAPI, SOLID & Clean Code, Design Patterns, Microservices & RabbitMQ, Elasticsearch.
              * Frontend & Web: Angular, React, TypeScript, JavaScript, HTML5, CSS3 / SCSS, Bootstrap.
              * Databases & Cloud: SQL Server, MySQL, MongoDB, Azure (App Services, Functions, SQL), AWS (EC2/ECS, Lambda, RDS), Docker, Git & GitHub.
            - Featured Project: MES Production Telemetry API (ASP.NET Core, Entity Framework Core, MySQL, Angular).
            - Education: Bachelor's Degree in Computer Engineering, Technological Institute of Ciudad Guzmán (Aug 2021 - Dec 2025).
            - Certifications: Advanced Web APIs with ASP.NET Core 8, Containers with .NET and Docker, Software Architecture: Patterns for Developers, C# Design Patterns, MongoDB C# Developer Path, Google Cloud Computing Foundations Certificate.
            - Contact: missael121303@gmail.com | +52 342-101-8072.
            """;

        var contents = new List<object>();

        if (request.History is { Count: > 0 })
        {
            foreach (var turn in request.History.TakeLast(6))
            {
                if (string.IsNullOrWhiteSpace(turn.Text)) continue;
                var role = string.Equals(turn.Sender, "user", StringComparison.OrdinalIgnoreCase) ? "user" : "model";
                contents.Add(new
                {
                    role,
                    parts = new[] { new { text = turn.Text } }
                });
            }
        }

        contents.Add(new
        {
            role = "user",
            parts = new[] { new { text = request.Message } }
        });

        var payload = new
        {
            systemInstruction = new
            {
                parts = new[] { new { text = systemContext } }
            },
            contents,
            generationConfig = new
            {
                temperature = 0.2,
                maxOutputTokens = 350
            }
        };

        var client = httpClientFactory.CreateClient();
        var endpoint = $"https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key={apiKey}";

        using var response = await client.PostAsJsonAsync(endpoint, payload, ct);
        if (!response.IsSuccessStatusCode)
            return StatusCode((int)response.StatusCode, new { message = "Error calling Gemini API." });

        using var doc = await JsonDocument.ParseAsync(await response.Content.ReadAsStreamAsync(ct), cancellationToken: ct);
        var reply = doc.RootElement
            .GetProperty("candidates")[0]
            .GetProperty("content")
            .GetProperty("parts")[0]
            .GetProperty("text")
            .GetString();

        return Ok(new ChatResponseDto(reply?.Trim() ?? "No response generated."));
    }
}