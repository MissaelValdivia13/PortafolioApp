export interface Project {
  id: string;
  title: string;
  slug: string;
  summary: string;
  architectureNotes: string;
  challengesSolved: string;
  techStack: string[];
  repoUrl: string | null;
  liveDemoUrl: string | null;
  isFeatured: boolean;
  createdAtUtc: string;
}