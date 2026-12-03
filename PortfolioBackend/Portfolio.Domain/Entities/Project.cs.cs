namespace Portfolio.Domain.Entities;

public class Project
{
    public Guid Id { get; private set; } = Guid.NewGuid();
    public string Title { get; private set; } = string.Empty;
    public string Slug { get; private set; } = string.Empty;
    public string Summary { get; private set; } = string.Empty;
    public string ArchitectureNotes { get; private set; } = string.Empty;
    public string ChallengesSolved { get; private set; } = string.Empty;
    public List<string> TechStack { get; private set; } = [];
    public string? RepoUrl { get; private set; }
    public string? LiveDemoUrl { get; private set; }
    public bool IsFeatured { get; private set; }
    public DateTime CreatedAtUtc { get; private set; } = DateTime.UtcNow;

    private Project() { }

    public Project(
        string title,
        string slug,
        string summary,
        string architectureNotes,
        string challengesSolved,
        List<string> techStack,
        string? repoUrl = null,
        string? liveDemoUrl = null,
        bool isFeatured = false)
    {
        Title = title;
        Slug = slug;
        Summary = summary;
        ArchitectureNotes = architectureNotes;
        ChallengesSolved = challengesSolved;
        TechStack = techStack;
        RepoUrl = repoUrl;
        LiveDemoUrl = liveDemoUrl;
        IsFeatured = isFeatured;
    }
}