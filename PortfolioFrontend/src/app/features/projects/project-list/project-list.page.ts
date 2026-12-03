import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { getCvContent } from '../../../core/data/cv.data';
import { AppHttpError } from '../../interceptors/api-error.interceptor';
import { I18nService } from '../../../core/services/i18n.service';
import { Project } from '../../models/project.model';
import { ProjectsApiService } from '../services/projects-api.service';

@Component({
  selector: 'app-project-list-page',
  imports: [RouterLink],
  template: `
    <section class="projects-page container">
      <header class="page-head anim-fade-up">
        <div class="page-head__top">
          <div>
            <span class="eyebrow-tag">
              <span class="pulse-dot"></span>
              {{ i18n.lang() === 'es' ? 'API .NET · ARQUITECTURA' : '.NET API · ARCHITECTURE' }}
            </span>
            <h1>
              <span class="code-bracket">&lt;</span>{{ cv().projectsPage.title }}<span class="code-bracket">/&gt;</span>
            </h1>
            <p class="page-head__sub">{{ cv().projectsPage.subtitle }}</p>
          </div>

          @if (!loading() && !errorMessage()) {
            <div class="results-counter">
              <span class="mono-num">{{ filteredProjects().length }}</span>
              <span>
                {{
                  i18n.lang() === 'es'
                    ? 'de ' + projects().length + ' proyectos'
                    : 'of ' + projects().length + ' projects'
                }}
              </span>
            </div>
          }
        </div>
      </header>

      @if (!loading() && !errorMessage() && projects().length > 0) {
        <div class="controls-panel anim-fade-up anim-delay-1">
          <div class="search-row">
            <div class="search-box">
              <span class="search-prefix" aria-hidden="true">/</span>
              <input
                type="search"
                class="search-input"
                [placeholder]="cv().projectsPage.searchPlaceholder"
                [value]="searchTerm()"
                (input)="onSearchInput($event)"
                [attr.aria-label]="cv().projectsPage.searchPlaceholder"
              />
              @if (searchTerm()) {
                <button
                  type="button"
                  class="clear-input-btn"
                  (click)="searchTerm.set('')"
                  aria-label="Clear search"
                >
                  ✕
                </button>
              }
            </div>

            @if (hasActiveFilters()) {
              <button type="button" class="reset-filters-btn" (click)="clearFilters()">
                {{ i18n.lang() === 'es' ? 'Limpiar filtros' : 'Reset filters' }}
              </button>
            }
          </div>

          <div class="tech-filters" role="group" aria-label="Filter projects by technology">
            <button
              type="button"
              class="filter-chip"
              [class.filter-chip--active]="selectedTech() === null"
              (click)="selectedTech.set(null)"
            >
              {{ cv().projectsPage.allTechs }}
            </button>

            @for (tech of availableTechs(); track tech) {
              <button
                type="button"
                class="filter-chip"
                [class.filter-chip--active]="selectedTech() === tech"
                (click)="toggleTech(tech)"
              >
                {{ tech }}
              </button>
            }
          </div>
        </div>
      }

      @if (loading()) {
        <div class="projects-grid">
          <div class="skeleton-card"></div>
          <div class="skeleton-card"></div>
          <div class="skeleton-card"></div>
        </div>
      } @else if (errorMessage()) {
        <div class="status-box status-box--error anim-fade-up" role="alert">
          <p>{{ errorMessage() }}</p>
          <button type="button" class="btn btn--ghost btn--sm" (click)="loadProjects()">
            {{ cv().featuredProjects.retry }}
          </button>
        </div>
      } @else if (filteredProjects().length === 0) {
        <div class="status-box empty-state anim-fade-up">
          <p>{{ cv().projectsPage.emptyFilter }}</p>
          @if (hasActiveFilters()) {
            <button type="button" class="btn btn--ghost btn--sm" (click)="clearFilters()">
              {{ i18n.lang() === 'es' ? 'Mostrar todos los proyectos' : 'Show all projects' }}
            </button>
          }
        </div>
      } @else {
        <div
          class="projects-layout"
          [class.projects-layout--single]="filteredProjects().length === 1"
          [class.projects-layout--grid]="filteredProjects().length > 1"
        >
          @for (project of filteredProjects(); track project.id; let i = $index) {
            <article
              class="project-card anim-fade-up"
              [class.project-card--spotlight]="filteredProjects().length === 1"
              [style.animation-delay]="(i * 0.07) + 's'"
            >
              <div class="project-card__top-stripe"></div>

              <div class="project-card__body">
                <div class="project-card__top">
                  <div class="badges-group">
                    @if (project.isFeatured) {
                      <span class="badge">{{ cv().featuredProjects.featuredBadge }}</span>
                    }
                    <span class="live-tag">● LIVE</span>
                  </div>
                  <span class="card-index">#0{{ i + 1 }}</span>
                </div>

                <h2>{{ project.title }}</h2>
                <p class="project-card__summary">{{ project.summary }}</p>

                <div class="tags">
                  @for (tech of project.techStack; track tech) {
                    <button
                      type="button"
                      class="tag tag--btn"
                      [class.tag--active]="selectedTech() === tech"
                      (click)="toggleTech(tech)"
                    >
                      {{ tech }}
                    </button>
                  }
                </div>

                <div class="project-card__actions">
                  <a [routerLink]="['/projects', project.slug]" class="btn btn--primary btn--sm">
                    {{ cv().projectsPage.viewDetail }} →
                  </a>

                  @if (project.repoUrl) {
                    <a
                      [href]="project.repoUrl"
                      target="_blank"
                      rel="noopener noreferrer"
                      class="repo-link"
                    >
                      {{ cv().projectsPage.repoLink }} ↗
                    </a>
                  }
                </div>
              </div>

              @if (filteredProjects().length === 1) {
                <aside class="project-card__aside" aria-label="Endpoint details">
                  <div class="api-preview">
                    <div class="api-preview__bar">
                      <span class="http-badge">GET</span>
                      <code>/api/projects/{{ project.slug }}</code>
                    </div>
                    <p class="api-preview__note">
                      {{
                        i18n.lang() === 'es'
                          ? 'Detalle técnico con decisiones de arquitectura, stack aplicado y retos resueltos.'
                          : 'Technical case study covering architecture choices, applied stack, and solved challenges.'
                      }}
                    </p>
                    <div class="api-preview__meta">
                      <div>
                        <small>STACK SIZE</small>
                        <strong>{{ project.techStack.length }}</strong>
                      </div>
                      <div>
                        <small>HTTP</small>
                        <strong>200 OK</strong>
                      </div>
                    </div>
                  </div>
                </aside>
              }
            </article>
          }
        </div>
      }
    </section>
  `,
  styles: `
    .projects-page {
      padding-top: 40px;
      padding-bottom: 56px;
    }

    @media (max-width: 600px) {
      .projects-page {
        padding-top: 28px;
        padding-bottom: 44px;
      }
    }

    .anim-fade-up {
      animation: fadeUp 0.55s cubic-bezier(0.22, 1, 0.36, 1) both;
    }

    .anim-delay-1 {
      animation-delay: 0.08s;
    }

    .page-head {
      margin-bottom: 24px;
    }

    .page-head__top {
      display: flex;
      align-items: flex-end;
      justify-content: space-between;
      gap: 16px;
      flex-wrap: wrap;
    }

    .eyebrow-tag {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 0.72rem;
      font-weight: 700;
      color: var(--accent);
      background: var(--accent-soft);
      border: 1px solid var(--border-subtle);
      padding: 4px 11px;
      border-radius: 999px;
      margin-bottom: 10px;
    }

    .pulse-dot {
      width: 7px;
      height: 7px;
      border-radius: 50%;
      background: var(--accent-3);
      animation: pulseRing 2s infinite;
    }

    h1 {
      margin: 0 0 8px;
      font-size: clamp(1.75rem, 3.4vw, 2.35rem);
      letter-spacing: -0.02em;
    }

    .code-bracket {
      color: var(--accent);
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    }

    .page-head__sub {
      margin: 0;
      color: var(--text-secondary);
      font-size: 0.98rem;
    }

    .results-counter {
      display: inline-flex;
      align-items: baseline;
      gap: 6px;
      padding: 7px 13px;
      border-radius: 10px;
      background: var(--bg-surface);
      border: 1px solid var(--border-subtle);
      font-size: 0.84rem;
      color: var(--text-secondary);
    }

    .mono-num {
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-weight: 700;
      font-size: 1rem;
      color: var(--accent);
    }

    .controls-panel {
      display: flex;
      flex-direction: column;
      gap: 14px;
      padding: 16px;
      margin-bottom: 26px;
      border-radius: 16px;
      background: var(--bg-surface);
      border: 1px solid var(--border-subtle);
      backdrop-filter: blur(12px);
    }

    .search-row {
      display: flex;
      align-items: center;
      gap: 10px;
      flex-wrap: wrap;
    }

    .search-box {
      position: relative;
      flex: 1;
      min-width: 220px;
      max-width: 460px;
      display: flex;
      align-items: center;
    }

    .search-prefix {
      position: absolute;
      left: 13px;
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-weight: 700;
      color: var(--accent);
      pointer-events: none;
    }

    .search-input {
      width: 100%;
      padding: 10px 34px 10px 30px;
      border-radius: 10px;
      border: 1px solid var(--border-subtle);
      background: var(--bg-page);
      color: var(--text-primary);
      font-size: 0.92rem;
      outline: none;
      transition: border-color 0.2s ease, box-shadow 0.2s ease;
    }

    .search-input:focus {
      border-color: var(--border-glow);
      box-shadow: 0 0 0 3px var(--accent-soft);
    }

    .clear-input-btn {
      position: absolute;
      right: 8px;
      border: none;
      background: transparent;
      color: var(--text-secondary);
      cursor: pointer;
      font-size: 0.82rem;
      padding: 4px 6px;
      border-radius: 6px;
    }

    .clear-input-btn:hover {
      color: var(--text-primary);
      background: var(--tag-bg);
    }

    .reset-filters-btn {
      border: 1px solid var(--border-subtle);
      background: var(--tag-bg);
      color: var(--text-secondary);
      font-size: 0.8rem;
      font-weight: 600;
      padding: 8px 12px;
      border-radius: 9px;
      cursor: pointer;
      transition: all 0.2s ease;
    }

    .reset-filters-btn:hover {
      border-color: var(--border-glow);
      color: var(--accent);
    }

    .tech-filters {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }

    .filter-chip {
      border: 1px solid var(--border-subtle);
      background: var(--bg-page);
      color: var(--text-secondary);
      font-size: 0.8rem;
      font-weight: 600;
      padding: 6px 12px;
      border-radius: 999px;
      cursor: pointer;
      transition: transform 0.18s ease, border-color 0.18s ease, color 0.18s ease, background-color 0.18s ease;
    }

    .filter-chip:hover {
      transform: translateY(-1px);
      border-color: var(--border-glow);
      color: var(--text-primary);
    }

    .filter-chip--active {
      background: var(--accent-soft);
      border-color: var(--accent);
      color: var(--accent);
    }

    .projects-layout--grid,
    .projects-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(290px, 1fr));
      gap: 18px;
    }

    .projects-layout--single {
      display: grid;
      grid-template-columns: 1fr;
    }

    .project-card {
      position: relative;
      overflow: hidden;
      background: var(--bg-surface);
      border: 1px solid var(--border-subtle);
      border-radius: 18px;
      display: flex;
      flex-direction: column;
      backdrop-filter: blur(12px);
      transition: transform 0.26s cubic-bezier(0.22, 1, 0.36, 1),
                  border-color 0.26s ease,
                  background-color 0.26s ease,
                  box-shadow 0.26s ease;
    }

    .project-card:hover {
      transform: translateY(-4px);
      border-color: var(--border-glow);
      background: var(--bg-surface-hover);
      box-shadow: 0 20px 42px -20px rgba(56, 189, 248, 0.26);
    }

    .project-card__top-stripe {
      height: 3px;
      width: 100%;
      background: linear-gradient(90deg, var(--accent), var(--accent-2), var(--accent-3));
      opacity: 0.7;
      transition: opacity 0.25s ease;
    }

    .project-card:hover .project-card__top-stripe {
      opacity: 1;
    }

    .project-card__body {
      padding: 22px 24px;
      display: flex;
      flex-direction: column;
      flex: 1;
    }

    .project-card--spotlight {
      display: grid;
      grid-template-columns: minmax(0, 1.38fr) minmax(270px, 0.85fr);
    }

    .project-card--spotlight .project-card__top-stripe {
      grid-column: 1 / -1;
    }

    @media (max-width: 860px) {
      .project-card--spotlight {
        grid-template-columns: 1fr;
      }
    }

    .project-card__aside {
      display: flex;
      align-items: stretch;
      padding: 22px 24px 22px 0;
    }

    @media (max-width: 860px) {
      .project-card__aside {
        padding: 0 24px 22px;
      }
    }

    .api-preview {
      width: 100%;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: 12px;
      padding: 16px;
      border-radius: 14px;
      background: #050811;
      border: 1px solid rgba(148, 163, 184, 0.16);
      color: #e2e8f0;
    }

    .api-preview__bar {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 0.78rem;
    }

    .http-badge {
      background: rgba(52, 211, 153, 0.16);
      color: #34d399;
      border: 1px solid rgba(52, 211, 153, 0.35);
      padding: 2px 7px;
      border-radius: 6px;
      font-weight: 700;
    }

    .api-preview__bar code {
      color: #7dd3fc;
      word-break: break-all;
    }

    .api-preview__note {
      margin: 0;
      font-size: 0.82rem;
      line-height: 1.5;
      color: #94a3b8;
    }

    .api-preview__meta {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 8px;
    }

    .api-preview__meta > div {
      background: rgba(30, 41, 59, 0.65);
      border: 1px solid rgba(148, 163, 184, 0.14);
      border-radius: 9px;
      padding: 8px 10px;
      display: flex;
      flex-direction: column;
      gap: 2px;
    }

    .api-preview__meta small {
      font-size: 0.66rem;
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      color: #64748b;
    }

    .api-preview__meta strong {
      font-size: 0.88rem;
      color: #38bdf8;
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    }

    .project-card__top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      margin-bottom: 10px;
    }

    .badges-group {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;
    }

    .badge {
      font-size: 0.74rem;
      font-weight: 700;
      color: var(--accent);
      background: var(--accent-soft);
      padding: 3px 10px;
      border-radius: 999px;
    }

    .live-tag {
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 0.68rem;
      font-weight: 700;
      color: var(--accent-3);
      background: rgba(52, 211, 153, 0.12);
      border: 1px solid rgba(52, 211, 153, 0.28);
      padding: 2px 8px;
      border-radius: 999px;
    }

    .card-index {
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 0.78rem;
      color: var(--text-muted);
    }

    .project-card h2 {
      margin: 0 0 10px;
      font-size: 1.24rem;
    }

    .project-card__summary {
      margin: 0 0 16px;
      color: var(--text-secondary);
      line-height: 1.6;
      font-size: 0.94rem;
    }

    .tags {
      display: flex;
      flex-wrap: wrap;
      gap: 7px;
      margin-bottom: 18px;
    }

    .tag {
      font-size: 0.78rem;
      padding: 4px 10px;
      border-radius: 8px;
      background: var(--tag-bg);
      color: var(--tag-text);
      border: 1px solid var(--border-subtle);
    }

    .tag--btn {
      cursor: pointer;
      transition: transform 0.18s ease, border-color 0.18s ease, color 0.18s ease, background-color 0.18s ease;
    }

    .tag--btn:hover {
      transform: translateY(-2px);
      border-color: var(--border-glow);
      color: var(--accent);
    }

    .tag--active {
      border-color: var(--accent);
      color: var(--accent);
      background: var(--accent-soft);
    }

    .project-card__actions {
      display: flex;
      align-items: center;
      gap: 14px;
      flex-wrap: wrap;
      margin-top: auto;
    }

    .repo-link {
      color: var(--accent);
      font-size: 0.88rem;
      font-weight: 600;
      text-decoration: none;
      transition: transform 0.2s ease;
    }

    .repo-link:hover {
      transform: translateX(3px);
    }

    .btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      padding: 10px 16px;
      border-radius: 10px;
      font-weight: 600;
      font-size: 0.88rem;
      text-decoration: none;
      border: 1px solid transparent;
      cursor: pointer;
      transition: transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease;
    }

    .btn:hover {
      transform: translateY(-2px);
    }

    .btn--sm {
      padding: 8px 13px;
      font-size: 0.85rem;
    }

    .btn--primary {
      background: linear-gradient(135deg, var(--accent), var(--accent-2));
      color: #ffffff;
      box-shadow: 0 10px 24px -10px var(--accent);
    }

    .btn--ghost {
      background: var(--bg-surface);
      color: var(--text-primary);
      border-color: var(--border-subtle);
      margin-top: 10px;
    }

    .skeleton-card {
      height: 220px;
      border-radius: 18px;
      border: 1px solid var(--border-subtle);
      background: linear-gradient(
        90deg,
        var(--bg-surface) 25%,
        var(--bg-surface-hover) 50%,
        var(--bg-surface) 75%
      );
      background-size: 200% 100%;
      animation: shimmer 1.4s infinite;
    }

    .status-box {
      padding: 22px;
      border-radius: 14px;
      background: var(--bg-surface);
      border: 1px solid var(--border-subtle);
      color: var(--text-secondary);
    }

    .status-box--error {
      background: var(--error-bg);
      border-color: var(--error-border);
      color: var(--error-text);
    }
  `
})
export class ProjectListPage implements OnInit {
  private readonly projectsApi = inject(ProjectsApiService);
  protected readonly i18n = inject(I18nService);

  protected readonly cv = computed(() => getCvContent(this.i18n.lang()));
  protected readonly projects = signal<Project[]>([]);
  protected readonly loading = signal<boolean>(true);
  protected readonly errorMessage = signal<string | null>(null);
  protected readonly searchTerm = signal<string>('');
  protected readonly selectedTech = signal<string | null>(null);

  protected readonly hasActiveFilters = computed(
    () => Boolean(this.searchTerm().trim()) || this.selectedTech() !== null
  );

  protected readonly availableTechs = computed(() => {
    const set = new Set<string>();
    for (const p of this.projects()) {
      for (const tech of p.techStack ?? []) {
        set.add(tech);
      }
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  });

  protected readonly filteredProjects = computed(() => {
    const query = this.searchTerm().trim().toLowerCase();
    const tech = this.selectedTech();

    return this.projects().filter((p) => {
      const matchesTech = !tech || (p.techStack ?? []).includes(tech);
      const matchesQuery =
        !query ||
        p.title.toLowerCase().includes(query) ||
        p.summary.toLowerCase().includes(query) ||
        (p.techStack ?? []).some((t: string) => t.toLowerCase().includes(query));

      return matchesTech && matchesQuery;
    });
  });

  ngOnInit(): void {
    this.loadProjects();
  }

  protected onSearchInput(event: Event): void {
    const input = event.target as HTMLInputElement | null;
    this.searchTerm.set(input?.value ?? '');
  }

  protected toggleTech(tech: string): void {
    this.selectedTech.set(this.selectedTech() === tech ? null : tech);
  }

  protected clearFilters(): void {
    this.searchTerm.set('');
    this.selectedTech.set(null);
  }

  protected loadProjects(): void {
    this.loading.set(true);
    this.errorMessage.set(null);

    this.projectsApi.getAll().subscribe({
      next: (data) => {
        this.projects.set(data);
        this.loading.set(false);
      },
      error: (err: AppHttpError) => {
        this.errorMessage.set(err?.message ?? 'Error loading projects.');
        this.loading.set(false);
      }
    });
  }
}