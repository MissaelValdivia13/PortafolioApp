namespace Portfolio.Application.DTOs.Projects;

public sealed record ProjectDto(
    Guid Id,
    string Title,
    string Slug,
    string Summary,
    string ArchitectureNotes,
    string ChallengesSolved,
    IReadOnlyList<string> TechStack,
    string? RepoUrl,
    string? LiveDemoUrl,
    bool IsFeatured,
    DateTime CreatedAtUtc
);