import { DatePipe } from '@angular/common';
import { Component, computed, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { switchMap } from 'rxjs';
import { getCvContent } from '../../../core/data/cv.data';
import { AppHttpError } from '../../interceptors/api-error.interceptor';
import { I18nService } from '../../../core/services/i18n.service';
import { Project } from '../../models/project.model';
import { ProjectsApiService } from '../services/projects-api.service';

@Component({
  selector: 'app-project-detail-page',
  imports: [RouterLink, DatePipe],
  template: `
    <section class="container page">
      <a routerLink="/projects" class="back-link">{{ cv().projectDetail.back }}</a>

      @if (loading()) {
        <div class="status-box">{{ cv().projectDetail.loading }}</div>
      } @else if (errorMessage()) {
        <div class="status-box status-box--error" role="alert">
          <p>{{ errorMessage() }}</p>
          <a routerLink="/projects" class="btn btn--ghost">{{ cv().projectDetail.back }}</a>
        </div>
      } @else if (project(); as p) {
        <article class="detail">
          <header class="detail__header">
            <div class="meta">
              @if (p.isFeatured) {
                <span class="badge">{{ cv().featuredProjects.featuredBadge }}</span>
              }
              <time [attr.datetime]="p.createdAtUtc">
                {{ p.createdAtUtc | date: 'mediumDate' }}
              </time>
            </div>

            <h1>{{ p.title }}</h1>
            <p class="summary">{{ p.summary }}</p>

            <div class="tags">
              @for (tech of p.techStack; track tech) {
                <span class="tag">{{ tech }}</span>
              }
            </div>

            @if (p.repoUrl || p.liveDemoUrl) {
              <div class="links">
                @if (p.repoUrl) {
                  <a [href]="p.repoUrl" target="_blank" rel="noopener noreferrer" class="btn btn--primary">
                    {{ cv().projectDetail.repoBtn }}
                  </a>
                }
                @if (p.liveDemoUrl) {
                  <a [href]="p.liveDemoUrl" target="_blank" rel="noopener noreferrer" class="btn btn--ghost">
                    {{ cv().projectDetail.demoBtn }}
                  </a>
                }
              </div>
            }
          </header>

          <div class="sections">
            <section class="panel">
              <h2>{{ cv().projectDetail.architectureTitle }}</h2>
              <p class="multiline">{{ p.architectureNotes }}</p>
            </section>

            <section class="panel">
              <h2>{{ cv().projectDetail.challengesTitle }}</h2>
              <p class="multiline">{{ p.challengesSolved }}</p>
            </section>
          </div>
        </article>
      }
    </section>
  `,
  styles: `
    .page { padding: 40px 0 24px; }
    .back-link {
      display: inline-block; margin-bottom: 24px;
      color: var(--text-secondary); text-decoration: none; font-size: 0.92rem;
    }
    .back-link:hover { color: var(--accent); }
    .detail__header {
      background: var(--bg-surface); border: 1px solid var(--border-subtle);
      border-radius: 16px; padding: 28px; margin-bottom: 24px;
    }
    .meta {
      display: flex; align-items: center; gap: 12px;
      margin-bottom: 12px; color: var(--text-muted); font-size: 0.85rem;
    }
    .badge {
      font-size: 0.74rem; font-weight: 600; color: var(--accent);
      background: var(--accent-soft); padding: 3px 10px; border-radius: 999px;
    }
    h1 { margin: 0 0 12px; font-size: clamp(1.75rem, 3.5vw, 2.4rem); }
    .summary { margin: 0 0 20px; color: var(--text-secondary); font-size: 1.05rem; line-height: 1.6; max-width: 70ch; }
    .tags { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 22px; }
    .tag {
      font-size: 0.8rem; padding: 5px 11px; border-radius: 6px;
      background: var(--tag-bg); color: var(--tag-text); border: 1px solid var(--border-subtle);
    }
    .links { display: flex; flex-wrap: wrap; gap: 12px; }
    .sections { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 20px; }
    .panel {
      background: var(--bg-surface); border: 1px solid var(--border-subtle);
      border-radius: 14px; padding: 24px;
    }
    .panel h2 { margin: 0 0 12px; font-size: 1.2rem; color: var(--accent); }
    .multiline {
      margin: 0; color: var(--text-secondary); line-height: 1.7;
      white-space: pre-line; font-size: 0.96rem;
    }
    .btn {
      display: inline-flex; align-items: center; justify-content: center;
      padding: 10px 18px; border-radius: 9px; font-weight: 600; font-size: 0.9rem;
      text-decoration: none; border: 1px solid transparent;
    }
    .btn--primary { background: var(--accent); color: var(--accent-text-on-btn); }
    .btn--ghost {
      background: var(--bg-surface); color: var(--text-primary);
      border-color: var(--border-subtle); margin-top: 10px;
    }
    .status-box {
      padding: 24px; border-radius: 12px; background: var(--bg-surface);
      border: 1px solid var(--border-subtle); color: var(--text-secondary);
    }
    .status-box--error {
      background: var(--error-bg); border-color: var(--error-border); color: var(--error-text);
    }
  `
})
export class ProjectDetailPage implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly projectsApi = inject(ProjectsApiService);
  private readonly destroyRef = inject(DestroyRef);
  protected readonly i18n = inject(I18nService);

  protected readonly cv = computed(() => getCvContent(this.i18n.lang()));
  protected readonly project = signal<Project | null>(null);
  protected readonly loading = signal<boolean>(true);
  protected readonly errorMessage = signal<string | null>(null);

  ngOnInit(): void {
    this.route.paramMap
      .pipe(
        switchMap((params) => {
          this.loading.set(true);
          this.errorMessage.set(null);
          const slug = params.get('slug') ?? '';
          return this.projectsApi.getBySlug(slug);
        }),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: (data) => {
          this.project.set(data);
          this.loading.set(false);
        },
        error: (err: AppHttpError) => {
          this.errorMessage.set(err?.message ?? 'Error loading project.');
          this.loading.set(false);
        }
      });
  }
}