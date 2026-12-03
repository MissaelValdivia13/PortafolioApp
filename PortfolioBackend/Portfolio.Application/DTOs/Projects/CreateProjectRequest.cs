namespace Portfolio.Application.DTOs.Projects;

public sealed record CreateProjectRequest(
    string Title,
    string Slug,
    string Summary,
    string ArchitectureNotes,
    string ChallengesSolved,
    List<string> TechStack,
    string? RepoUrl,
    string? LiveDemoUrl,
    bool IsFeatured = false
);