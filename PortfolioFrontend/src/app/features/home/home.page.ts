import { Component, computed, HostListener, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { getCvContent } from '../../core/data/cv.data';
import { AppHttpError } from '../interceptors/api-error.interceptor';
import { I18nService } from '../../core/services/i18n.service';
import { Project } from '../models/project.model';
import { ProjectsApiService } from '../projects/services/projects-api.service';

type IdeTab = 'profile' | 'pipeline' | 'metrics';

type SkillIconKind =
  | 'dotnet'
  | 'ef'
  | 'api'
  | 'middleware'
  | 'architecture'
  | 'patterns'
  | 'microservices'
  | 'search'
  | 'angular'
  | 'react'
  | 'ts'
  | 'js'
  | 'html'
  | 'css'
  | 'bootstrap'
  | 'db'
  | 'cloud'
  | 'container'
  | 'git';

@Component({
  selector: 'app-home-page',
  imports: [RouterLink],
  template: `
    <div class="scroll-progress" [style.transform]="'scaleX(' + scrollProgress() + ')'"></div>

    <section class="hero container" (mousemove)="onHeroMouseMove($event)" (mouseleave)="resetHeroGlow()">
      <div
        class="hero__spotlight"
        [style.opacity]="glowActive() ? '1' : '0'"
        [style.left.px]="glowX()"
        [style.top.px]="glowY()"
      ></div>

      <div class="hero__grid">
        <div class="hero__content anim-fade-up">
          <div class="hero__meta">
            <span class="pill">{{ cv().hero.badge }}</span>
            <span class="meta-text">{{ cv().location }} · {{ cv().hero.languagesLabel }}</span>
          </div>

          <h1>
            <span class="gradient-text">{{ cv().hero.title }}</span>
            <span class="caret" aria-hidden="true">_</span>
          </h1>

          <p class="hero__subtitle">{{ cv().hero.subtitle }}</p>

          <div class="hero__actions">
            <a routerLink="/projects" class="btn btn--primary">{{ cv().hero.ctaProjects }}</a>
            <a href="#experience" class="btn btn--ghost">{{ cv().hero.ctaExperience }}</a>
          </div>

          <!-- Redes y contacto conectados -->
          <div class="connect-hub" aria-label="Social links and contact">
            <div class="social-dock">
              <a
                [href]="cv().githubUrl"
                target="_blank"
                rel="noopener noreferrer"
                class="dock-item"
              >
                <svg class="ui-icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2z" />
                </svg>
                <span>GitHub</span>
                <svg class="ui-icon ui-icon--xs dock-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                  <path d="M7 17L17 7M17 7H8M17 7V16" />
                </svg>
              </a>

              <a
                [href]="cv().linkedinUrl"
                target="_blank"
                rel="noopener noreferrer"
                class="dock-item"
              >
                <svg class="ui-icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M19 3A2 2 0 0 1 21 5V19A2 2 0 0 1 19 21H5A2 2 0 0 1 3 19V5A2 2 0 0 1 5 3H19ZM8.34 17.34V10.67H6.12V17.34H8.34ZM7.23 9.76C8 9.76 8.53 9.24 8.53 8.59C8.53 7.93 8 7.42 7.24 7.42C6.48 7.42 5.98 7.93 5.98 8.59C5.98 9.24 6.47 9.76 7.22 9.76H7.23ZM17.88 17.34V13.64C17.88 11.66 16.82 10.74 15.41 10.74C14.27 10.74 13.76 11.37 13.48 11.81V10.67H11.26C11.29 11.15 11.26 17.34 11.26 17.34H13.48V13.62C13.48 13.42 13.5 13.22 13.56 13.08C13.72 12.68 14.08 12.27 14.7 12.27C15.5 12.27 15.66 12.88 15.66 13.77V17.34H17.88Z" />
                </svg>
                <span>LinkedIn</span>
                <svg class="ui-icon ui-icon--xs dock-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                  <path d="M7 17L17 7M17 7H8M17 7V16" />
                </svg>
              </a>

              <a
                [href]="whatsappUrl()"
                target="_blank"
                rel="noopener noreferrer"
                class="dock-item dock-item--wa"
              >
                <svg class="ui-icon ui-icon--sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                  <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
                </svg>
                <span>WhatsApp</span>
              </a>

              <a
                [href]="'tel:+' + cleanPhoneDigits()"
                class="dock-item"
              >
                <svg class="ui-icon ui-icon--sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                  <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                </svg>
                <span>{{ i18n.lang() === 'es' ? 'Llamar' : 'Call' }}</span>
              </a>
            </div>

            <div class="connect-bar">
              <div class="connect-channel">
                <a [href]="'mailto:' + cv().email" class="connect-link">{{ cv().email }}</a>
                <button
                  type="button"
                  class="copy-btn"
                  (click)="copyEmail()"
                  [attr.aria-label]="i18n.lang() === 'es' ? 'Copiar correo electrónico' : 'Copy email address'"
                >
                  @if (copiedEmail()) {
                    <svg class="ui-icon ui-icon--sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true">
                      <path d="M20 6L9 17l-5-5" />
                    </svg>
                    <span>{{ i18n.lang() === 'es' ? 'Copiado' : 'Copied' }}</span>
                  } @else {
                    <svg class="ui-icon ui-icon--sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                      <rect x="9" y="9" width="13" height="13" rx="2" />
                      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                    </svg>
                    <span>{{ i18n.lang() === 'es' ? 'Copiar' : 'Copy' }}</span>
                  }
                </button>
              </div>

              <span class="connect-divider" aria-hidden="true"></span>

              <div class="connect-channel">
                <span class="connect-text">{{ cv().phone }}</span>
                <button
                  type="button"
                  class="copy-btn"
                  (click)="copyPhone()"
                  [attr.aria-label]="i18n.lang() === 'es' ? 'Copiar número de teléfono' : 'Copy phone number'"
                >
                  @if (copiedPhone()) {
                    <svg class="ui-icon ui-icon--sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true">
                      <path d="M20 6L9 17l-5-5" />
                    </svg>
                    <span>{{ i18n.lang() === 'es' ? 'Copiado' : 'Copied' }}</span>
                  } @else {
                    <svg class="ui-icon ui-icon--sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                      <rect x="9" y="9" width="13" height="13" rx="2" />
                      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                    </svg>
                    <span>{{ i18n.lang() === 'es' ? 'Copiar' : 'Copy' }}</span>
                  }
                </button>
              </div>
            </div>
          </div>
        </div>

        <aside class="ide-card anim-fade-up anim-delay-1" aria-label="Developer IDE preview">
          <div class="ide-card__topbar">
            <div class="dots">
              <span></span><span></span><span></span>
            </div>

            <div class="ide-tabs" role="tablist">
              <button
                type="button"
                role="tab"
                class="ide-tab"
                [class.ide-tab--active]="activeTab() === 'profile'"
                (click)="activeTab.set('profile')"
              >
                Profile.cs
              </button>
              <button
                type="button"
                role="tab"
                class="ide-tab"
                [class.ide-tab--active]="activeTab() === 'pipeline'"
                (click)="activeTab.set('pipeline')"
              >
                Stack.sh
              </button>
              <button
                type="button"
                role="tab"
                class="ide-tab"
                [class.ide-tab--active]="activeTab() === 'metrics'"
                (click)="activeTab.set('metrics')"
              >
                Impact.json
              </button>
            </div>
          </div>

          <div class="metrics-strip">
            <div class="kpi-chip">
              <strong>+25%</strong>
              <span>{{ i18n.lang() === 'es' ? 'Eficiencia MES' : 'MES Speed' }}</span>
            </div>
            <div class="kpi-chip">
              <strong>3</strong>
              <span>{{ i18n.lang() === 'es' ? 'Experiencias' : 'Roles' }}</span>
            </div>
            <div class="kpi-chip">
              <strong>6</strong>
              <span>{{ i18n.lang() === 'es' ? 'Certs' : 'Certs' }}</span>
            </div>
          </div>

          <div class="code-swap" [attr.data-tab]="activeTab()">
            <div class="code-toolbar">
              <span class="code-file-badge">{{ currentFileLabel() }}</span>
              <button type="button" class="snippet-copy-btn" (click)="copySnippet()">
                @if (copiedSnippet()) {
                  <span>{{ i18n.lang() === 'es' ? 'Copiado' : 'Copied' }}</span>
                } @else {
                  <span>{{ i18n.lang() === 'es' ? 'Copiar código' : 'Copy snippet' }}</span>
                }
              </button>
            </div>

            @if (activeTab() === 'profile') {
              <pre class="code-box"><code><span class="kw">public sealed record</span> <span class="tp">EngineerProfile</span>(
  <span class="kw">string</span> Name = <span class="str">"Missael Valdivia"</span>,
  <span class="kw">string</span> CurrentRole = <span class="str">"Software Engineer (MES)"</span>,
  <span class="kw">string</span> Company = <span class="str">"Molex"</span>,
  <span class="kw">string[]</span> Core = [<span class="str">"C#"</span>, <span class="str">".NET"</span>, <span class="str">"EF Core"</span>, <span class="str">"Angular"</span>]
);<span class="inline-cursor">▋</span></code></pre>
            } @else if (activeTab() === 'pipeline') {
              <pre class="code-box"><code><span class="cmt"># Distributed &amp; Cloud Toolkit</span>
<span class="cmd">dotnet</span> build --configuration Release
<span class="cmd">docker</span> compose up -d mysql rabbitmq elasticsearch
<span class="cmd">az</span> webapp up --name portfolio-api --runtime DOTNET
<span class="ok">Clean Architecture · SOLID · JWT · REST &amp; SOAP</span></code></pre>
            } @else {
              <pre class="code-box"><code>{{ '{' }}
  <span class="key">"mesEfficiencyGain"</span>: <span class="str">"+25% data &amp; packaging speed"</span>,
  <span class="key">"clouds"</span>: [<span class="str">"Microsoft Azure"</span>, <span class="str">"AWS"</span>],
  <span class="key">"databases"</span>: [<span class="str">"SQL Server"</span>, <span class="str">"MySQL"</span>, <span class="str">"MongoDB"</span>],
  <span class="key">"status"</span>: <span class="str">"Building scalable systems"</span>
{{ '}' }}</code></pre>
            }
          </div>
        </aside>
      </div>
    </section>

    <div class="marquee-wrap" aria-hidden="true">
      <div class="marquee-track">
        @for (token of marqueeLoop(); track $index) {
          <span class="marquee-item">
            <span class="marquee-bullet">/</span>
            {{ token }}
          </span>
        }
      </div>
    </div>

    <section class="section container">
      <div class="section__head section__head--row">
        <div>
          <h2>{{ cv().featuredProjects.title }}</h2>
          <p>{{ cv().featuredProjects.subtitle }}</p>
        </div>
        <a routerLink="/projects" class="link-accent link-slide">{{ cv().featuredProjects.viewAll }}</a>
      </div>

      @if (loading()) {
        <div class="grid-3">
          <div class="skeleton-card"></div>
          <div class="skeleton-card"></div>
          <div class="skeleton-card"></div>
        </div>
      } @else if (errorMessage()) {
        <div class="status-box status-box--error" role="alert">
          <p>{{ errorMessage() }}</p>
          <button type="button" class="btn btn--ghost btn--sm" (click)="loadProjects()">
            {{ cv().featuredProjects.retry }}
          </button>
        </div>
      } @else if (featuredProjects().length === 0) {
        <div class="status-box">{{ cv().featuredProjects.empty }}</div>
      } @else {
        <div
          class="projects-layout"
          [class.projects-layout--single]="featuredProjects().length === 1"
          [class.projects-layout--grid]="featuredProjects().length > 1"
        >
          @for (project of featuredProjects(); track project.id; let i = $index) {
            <article
              class="bento-card project-card anim-fade-up"
              [class.project-card--spotlight]="featuredProjects().length === 1"
              [style.animation-delay]="(i * 0.08) + 's'"
            >
              <div class="project-card__main">
                <div class="project-card__header-row">
                  <span class="badge">{{ cv().featuredProjects.featuredBadge }}</span>
                  <span class="index-tag">0{{ i + 1 }}</span>
                </div>

                <h3>{{ project.title }}</h3>
                <p class="project-card__summary">{{ project.summary }}</p>

                <div class="tags tags--minimal">
                  @for (tech of project.techStack; track tech) {
                    <button
                      type="button"
                      class="tag tag--interactive"
                      (click)="selectSkill(tech)"
                    >
                      {{ tech }}
                    </button>
                  }
                </div>

                <div class="project-card__cta-row">
                  <a [routerLink]="['/projects', project.slug]" class="btn-case-study">
                    <span>{{ cv().featuredProjects.viewDetail }}</span>
                    <svg class="ui-icon ui-icon--sm arrow-char" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                      <path d="M5 12h14M13 6l6 6-6 6" />
                    </svg>
                  </a>
                </div>
              </div>

              @if (featuredProjects().length === 1) {
                <div class="project-card__side-panel">
                  <div class="endpoint-box">
                    <div class="endpoint-box__head">
                      <span class="http-method">GET</span>
                      <code>/api/projects/{{ project.slug }}</code>
                    </div>
                    <p class="endpoint-box__desc">
                      {{
                        i18n.lang() === 'es'
                          ? 'Servido desde ASP.NET Core + EF Core + MySQL con decisiones de arquitectura y retos documentados.'
                          : 'Served from ASP.NET Core + EF Core + MySQL with documented architecture decisions and engineering challenges.'
                      }}
                    </p>
                    <div class="mini-stats">
                      <div class="mini-stat">
                        <span>STACK</span>
                        <strong>{{ project.techStack.length }}</strong>
                      </div>
                      <div class="mini-stat">
                        <span>STATUS</span>
                        <strong>200 OK</strong>
                      </div>
                    </div>
                  </div>
                </div>
              }
            </article>
          }
        </div>
      }
    </section>

    <section id="experience" class="section container">
      <div class="section__head">
        <h2>{{ cv().experience.sectionTitle }}</h2>
        <p>{{ cv().experience.sectionSubtitle }}</p>
      </div>

      <div class="exp-cards-grid">
        @for (exp of cv().experience.items; track exp.company; let first = $first; let idx = $index) {
          @let cardKey = 'exp-' + exp.company;
          @let expanded = isExpanded(cardKey);

          <article
            class="bento-card exp-card anim-fade-up"
            [style.animation-delay]="(idx * 0.08) + 's'"
          >
            <div class="exp-card__top">
              <span class="company-badge" [class.company-badge--current]="first">
                {{ exp.company }}
              </span>
              <span class="period-pill">{{ exp.period }}</span>
            </div>

            <h3 class="exp-card__role">{{ exp.role }}</h3>

            <ul class="styled-bullets">
              @for (b of (expanded ? exp.bullets : exp.bullets.slice(0, 2)); track b) {
                <li>
                  <svg class="ui-icon ui-icon--sm bullet-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true">
                    <path d="M9 18l6-6-6-6" />
                  </svg>
                  <span>{{ b }}</span>
                </li>
              }
            </ul>

            @if (exp.bullets.length > 2) {
              <div class="exp-card__footer">
                <button
                  type="button"
                  class="expand-btn"
                  (click)="toggleExpand(cardKey)"
                >
                  @if (expanded) {
                    <span>{{ i18n.lang() === 'es' ? 'Ver menos' : 'Show less' }}</span>
                    <svg class="ui-icon ui-icon--sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                      <path d="M18 15l-6-6-6 6" />
                    </svg>
                  } @else {
                    <span>
                      {{
                        i18n.lang() === 'es'
                          ? 'Ver ' + (exp.bullets.length - 2) + ' logro(s) más'
                          : 'Show ' + (exp.bullets.length - 2) + ' more detail(s)'
                      }}
                    </span>
                    <svg class="ui-icon ui-icon--sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                      <path d="M6 9l6 6 6-6" />
                    </svg>
                  }
                </button>
              </div>
            }
          </article>
        }
      </div>
    </section>

    <section class="section container">
      <div class="section__head section__head--row">
        <div>
          <h2>{{ cv().skills.sectionTitle }}</h2>
          <p>{{ cv().skills.sectionSubtitle }}</p>
        </div>

        <div class="category-pills" role="group" aria-label="Filter skill categories">
          <button
            type="button"
            class="filter-pill"
            [class.filter-pill--active]="selectedCategory() === null"
            (click)="selectedCategory.set(null)"
          >
            {{ i18n.lang() === 'es' ? 'Todo' : 'All' }}
          </button>
          @for (group of cv().skills.groups; track group.category) {
            <button
              type="button"
              class="filter-pill"
              [class.filter-pill--active]="selectedCategory() === group.category"
              (click)="toggleCategory(group.category)"
            >
              {{ group.category }}
            </button>
          }
        </div>
      </div>

      @if (highlightedSkill()) {
        <div class="inspector-bar anim-fade-up">
          <div class="inspector-bar__info">
            <strong>{{ highlightedSkill() }}</strong>
            @if (highlightedSkillCategories().length > 0) {
              <span class="inspector-sub">
                · {{ highlightedSkillCategories().join(' · ') }}
              </span>
            }
          </div>
          <button
            type="button"
            class="inspector-clear"
            (click)="highlightedSkill.set(null)"
            [attr.aria-label]="i18n.lang() === 'es' ? 'Limpiar selección' : 'Clear selection'"
          >
            <svg class="ui-icon ui-icon--sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          </button>
        </div>
      }

      <div class="grid-3">
        @for (group of visibleSkillGroups(); track group.category; let idx = $index) {
          @let skillKey = 'skill-' + group.category;
          @let showAllSkills = isExpanded(skillKey);

          <article
            class="bento-card skill-domain-card anim-fade-up"
            [style.animation-delay]="(idx * 0.08) + 's'"
          >
            <div class="skill-card__top">
              <div class="skill-title-wrap">
                <span class="domain-index">0{{ idx + 1 }}</span>
                <span class="domain-icon" aria-hidden="true">
                  @if (group.category.toLowerCase().includes('backend') || group.category.toLowerCase().includes('api')) {
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                      <path d="M4 6h16v5H4zM4 13h16v5H4z" />
                      <path d="M8 8.5h.01M8 15.5h.01" />
                    </svg>
                  } @else if (group.category.toLowerCase().includes('frontend') || group.category.toLowerCase().includes('web')) {
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                      <rect x="3" y="4" width="18" height="16" rx="2.5" />
                      <path d="M3 9h18M8 9v11" />
                    </svg>
                  } @else {
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                      <path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z" />
                    </svg>
                  }
                </span>
                <h3>{{ group.category }}</h3>
              </div>
              <span class="skill-count">{{ group.items.length }}</span>
            </div>

            <div class="tags tags--minimal">
              @for (item of (showAllSkills ? group.items : group.items.slice(0, 6)); track item) {
                @let iconKind = getSkillIconKind(item);
                <button
                  type="button"
                  class="tag tag--interactive"
                  [class.tag--selected]="highlightedSkill() === item"
                  (click)="selectSkill(item)"
                >
                  <span class="tag-icon" [attr.data-kind]="iconKind" aria-hidden="true">
                    @switch (iconKind) {
                      @case ('dotnet') {
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                          <path d="M12 3l7 3v5.5c0 4.6-3 8.7-7 10-4-1.3-7-5.4-7-10V6l7-3z" />
                          <path d="M9.5 10.5L7.5 12l2 1.5M14.5 10.5l2 1.5-2 1.5" />
                        </svg>
                      }
                      @case ('ef') {
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                          <path d="M10 13a5 5 0 0 0 7.54.54l2-2a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
                          <path d="M14 11a5 5 0 0 0-7.54-.54l-2 2a5 5 0 0 0 7.07 7.07l1.71-1.71" />
                        </svg>
                      }
                      @case ('api') {
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                          <path d="M17 8l4 4-4 4M21 12H9" />
                          <path d="M7 16l-4-4 4-4M3 12h12" />
                        </svg>
                      }
                      @case ('middleware') {
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                          <path d="M4 6h16M7 12h10M10 18h4" />
                        </svg>
                      }
                      @case ('architecture') {
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                          <rect x="3" y="3" width="8" height="8" rx="1.5" />
                          <rect x="13" y="3" width="8" height="8" rx="1.5" />
                          <rect x="8" y="13" width="8" height="8" rx="1.5" />
                        </svg>
                      }
                      @case ('patterns') {
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                          <path d="M12 3l4.5 4.5L12 12 7.5 7.5 12 3z" />
                          <path d="M12 12l4.5 4.5L12 21l-4.5-4.5L12 12z" />
                        </svg>
                      }
                      @case ('microservices') {
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                          <circle cx="6" cy="12" r="2.5" />
                          <circle cx="18" cy="6" r="2.5" />
                          <circle cx="18" cy="18" r="2.5" />
                          <path d="M8.3 10.8l7.4-3.6M8.3 13.2l7.4 3.6" />
                        </svg>
                      }
                      @case ('search') {
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                          <circle cx="11" cy="11" r="6.5" />
                          <path d="M16 16l4.5 4.5" />
                        </svg>
                      }
                      @case ('angular') {
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                          <path d="M12 2.5L4 5.5l1.3 11L12 21.5l6.7-5 1.3-11-8-3z" />
                          <path d="M8.8 14.5L12 7.8l3.2 6.7M9.9 12.4h4.2" />
                        </svg>
                      }
                      @case ('react') {
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7">
                          <circle cx="12" cy="12" r="1.8" />
                          <ellipse cx="12" cy="12" rx="9" ry="3.6" />
                          <ellipse cx="12" cy="12" rx="9" ry="3.6" transform="rotate(60 12 12)" />
                          <ellipse cx="12" cy="12" rx="9" ry="3.6" transform="rotate(120 12 12)" />
                        </svg>
                      }
                      @case ('ts') {
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                          <rect x="3" y="3" width="18" height="18" rx="3" />
                          <path d="M8 10h6M11 10v7" />
                        </svg>
                      }
                      @case ('js') {
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                          <path d="M8 6c-1.5 0-2 .8-2 2v2c0 1-.8 2-2 2 1.2 0 2 1 2 2v2c0 1.2.5 2 2 2" />
                          <path d="M16 6c1.5 0 2 .8 2 2v2c0 1 .8 2 2 2-1.2 0-2 1-2 2v2c0 1.2-.5 2-2 2" />
                        </svg>
                      }
                      @case ('html') {
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                          <path d="M9 8l-4 4 4 4M15 8l4 4-4 4M13 6l-2 12" />
                        </svg>
                      }
                      @case ('css') {
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                          <rect x="4" y="4" width="16" height="16" rx="2" />
                          <path d="M4 10h16M10 10v10" />
                        </svg>
                      }
                      @case ('bootstrap') {
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                          <rect x="3" y="4" width="18" height="16" rx="3" />
                          <path d="M9 8h4.5a2 2 0 0 1 0 4H9V8zm0 4h5a2 2 0 0 1 0 4H9v-4z" />
                        </svg>
                      }
                      @case ('db') {
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                          <ellipse cx="12" cy="5.5" rx="7.5" ry="2.8" />
                          <path d="M4.5 5.5v13c0 1.55 3.36 2.8 7.5 2.8s7.5-1.25 7.5-2.8v-13" />
                          <path d="M4.5 12c0 1.55 3.36 2.8 7.5 2.8s7.5-1.25 7.5-2.8" />
                        </svg>
                      }
                      @case ('cloud') {
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                          <path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z" />
                        </svg>
                      }
                      @case ('container') {
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                          <path d="M21 15.5V8.5a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8.5v7a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4a2 2 0 0 0 1-1.73z" />
                          <path d="M3.5 8.5L12 13.5l8.5-5M12 13.5v7.5" />
                        </svg>
                      }
                      @case ('git') {
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                          <circle cx="6.5" cy="6.5" r="2.5" />
                          <circle cx="17.5" cy="17.5" r="2.5" />
                          <path d="M6.5 9v5.5a3 3 0 0 0 3 3H15" />
                        </svg>
                      }
                    }
                  </span>
                  <span>{{ item }}</span>
                </button>
              }
            </div>

            @if (group.items.length > 6) {
              <div class="skill-card__footer">
                <button
                  type="button"
                  class="expand-btn"
                  (click)="toggleExpand(skillKey)"
                >
                  <span>
                    {{
                      showAllSkills
                        ? (i18n.lang() === 'es' ? 'Mostrar menos' : 'Show less')
                        : (i18n.lang() === 'es'
                            ? 'Ver todas (' + group.items.length + ')'
                            : 'Show all (' + group.items.length + ')')
                    }}
                  </span>
                  <svg class="ui-icon ui-icon--sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                    @if (showAllSkills) {
                      <path d="M18 15l-6-6-6 6" />
                    } @else {
                      <path d="M6 9l6 6 6-6" />
                    }
                  </svg>
                </button>
              </div>
            }
          </article>
        }
      </div>
    </section>

    <section class="section container section--last">
      <div class="grid-2 grid-2--stretch">
        <article class="bento-card edu-card anim-fade-up">
          <div class="card-eyebrow">
            <span class="period-chip">{{ cv().educationAndCerts.period }}</span>
          </div>

          <h2>{{ cv().educationAndCerts.educationTitle }}</h2>
          <h3 class="edu-degree">{{ cv().educationAndCerts.degree }}</h3>
          <p class="edu-institution">{{ cv().educationAndCerts.institution }}</p>
          <p class="edu-summary">{{ cv().educationAndCerts.focus }}</p>

          <div class="edu-pillars">
            <div class="pillar-mini">
              <strong>Architecture</strong>
              <span>Clean Code · SOLID · OOP</span>
            </div>
            <div class="pillar-mini">
              <strong>Data &amp; Systems</strong>
              <span>Relational &amp; NoSQL</span>
            </div>
            <div class="pillar-mini">
              <strong>Delivery</strong>
              <span>Full-Stack · Cloud</span>
            </div>
          </div>
        </article>

        <article class="bento-card certs-card anim-fade-up anim-delay-1">
          <div class="card-eyebrow">
            <span class="count-chip">{{ cv().educationAndCerts.certs.length }}</span>
          </div>

          <h2>{{ cv().educationAndCerts.certsTitle }}</h2>

          <ul class="cert-list">
            @for (cert of cv().educationAndCerts.certs; track cert) {
              <li class="cert-item">
                <svg class="ui-icon ui-icon--sm cert-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true">
                  <path d="M20 6L9 17l-5-5" />
                </svg>
                <span class="cert-text">{{ cert }}</span>
              </li>
            }
          </ul>
        </article>
      </div>
    </section>
  `,
  styles: `
    .ui-icon {
      width: 15px;
      height: 15px;
      flex-shrink: 0;
      display: inline-block;
    }

    .ui-icon--sm {
      width: 13px;
      height: 13px;
    }

    .ui-icon--xs {
      width: 12px;
      height: 12px;
      opacity: 0.7;
    }

    .scroll-progress {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      height: 2px;
      z-index: 60;
      transform-origin: left center;
      background: linear-gradient(90deg, var(--accent), var(--accent-2));
      pointer-events: none;
    }

    .hero {
      position: relative;
      padding: 56px 0 34px;
      overflow: hidden;
      border-radius: 20px;
    }

    .hero__spotlight {
      position: absolute;
      width: 440px;
      height: 440px;
      transform: translate(-50%, -50%);
      border-radius: 50%;
      background: radial-gradient(circle, var(--glow-1) 0%, var(--glow-2) 45%, transparent 72%);
      pointer-events: none;
      transition: opacity 0.25s ease;
      z-index: 0;
    }

    .hero__grid {
      position: relative;
      z-index: 1;
      display: grid;
      grid-template-columns: minmax(0, 1.26fr) minmax(0, 0.94fr);
      gap: 32px;
      align-items: center;
    }

    @media (max-width: 940px) {
      .hero__grid {
        grid-template-columns: 1fr;
        gap: 24px;
      }
      .hero {
        padding: 36px 0 24px;
      }
    }

    .anim-fade-up {
      animation: fadeUp 0.55s cubic-bezier(0.22, 1, 0.36, 1) both;
    }

    .anim-delay-1 {
      animation-delay: 0.1s;
    }

    .hero__meta {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 10px 12px;
      margin-bottom: 16px;
    }

    .pill {
      display: inline-flex;
      align-items: center;
      font-size: 0.78rem;
      font-weight: 600;
      color: var(--accent);
      background: var(--accent-soft);
      border: 1px solid var(--border-subtle);
      padding: 5px 12px;
      border-radius: 999px;
    }

    .meta-text {
      font-size: 0.85rem;
      color: var(--text-secondary);
    }

    h1 {
      font-size: clamp(2rem, 4vw, 3.05rem);
      line-height: 1.13;
      margin: 0 0 16px;
      letter-spacing: -0.025em;
    }

    .gradient-text {
      background: linear-gradient(125deg, #ffffff 12%, var(--accent) 60%, var(--accent-2) 100%);
      -webkit-background-clip: text;
      background-clip: text;
      color: transparent;
    }

    :host-context([data-theme='light']) .gradient-text,
    [data-theme='light'] .gradient-text {
      background: linear-gradient(125deg, #0f172a 18%, #1d4ed8 65%, #6d28d9 100%);
      -webkit-background-clip: text;
      background-clip: text;
      color: transparent;
    }

    .caret {
      color: var(--accent);
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      animation: blinkCaret 1.05s infinite;
      margin-left: 2px;
    }

    .hero__subtitle {
      font-size: clamp(0.96rem, 1.4vw, 1.02rem);
      line-height: 1.68;
      color: var(--text-secondary);
      max-width: 62ch;
      margin: 0 0 22px;
    }

    .hero__actions {
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
      margin-bottom: 20px;
    }

    /* ================= REDES Y CONTACTO CONECTADOS ================= */
    .connect-hub {
      display: inline-flex;
      flex-direction: column;
      max-width: 100%;
      border-radius: 12px;
      border: 1px solid var(--border-subtle);
      background: var(--bg-surface);
      backdrop-filter: blur(10px);
      overflow: hidden;
      transition: border-color 0.2s ease, box-shadow 0.2s ease;
    }

    .connect-hub:hover {
      border-color: var(--border-glow);
      box-shadow: 0 12px 28px -18px rgba(56, 189, 248, 0.25);
    }

    .social-dock {
      display: flex;
      flex-wrap: wrap;
      align-items: stretch;
    }

    .dock-item {
      position: relative;
      display: inline-flex;
      align-items: center;
      gap: 7px;
      padding: 9px 14px;
      text-decoration: none;
      font-size: 0.82rem;
      font-weight: 600;
      color: var(--text-primary);
      border-right: 1px solid var(--border-subtle);
      border-bottom: 1px solid var(--border-subtle);
      transition: background-color 0.18s ease, color 0.18s ease, transform 0.18s ease;
    }

    .dock-item:last-child {
      border-right: none;
    }

    @media (max-width: 600px) {
      .dock-item {
        flex: 1 1 calc(50% - 1px);
        justify-content: center;
      }
      .dock-item:nth-child(even) {
        border-right: none;
      }
    }

    .dock-item:hover {
      background: var(--accent-soft);
      color: var(--accent);
    }

    .dock-item:hover .dock-arrow {
      opacity: 1;
      transform: translate(2px, -2px);
    }

    .dock-arrow {
      transition: transform 0.18s ease, opacity 0.18s ease;
    }

    .dock-item--wa:hover {
      color: var(--accent-3);
      background: rgba(52, 211, 153, 0.08);
    }

    :host-context([data-theme='light']) .dock-item--wa:hover,
    [data-theme='light'] .dock-item--wa:hover {
      color: #047857;
      background: rgba(16, 185, 129, 0.08);
    }

    .connect-bar {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 8px 12px;
      padding: 8px 14px;
      font-size: 0.82rem;
      color: var(--text-secondary);
    }

    .connect-channel {
      display: inline-flex;
      align-items: center;
      gap: 7px;
    }

    .connect-link,
    .connect-text {
      color: var(--text-secondary);
      text-decoration: none;
      transition: color 0.18s ease;
    }

    .connect-link:hover {
      color: var(--accent);
    }

    .connect-divider {
      width: 1px;
      height: 14px;
      background: var(--border-subtle);
    }

    @media (max-width: 520px) {
      .connect-divider {
        display: none;
      }
    }

    .copy-btn {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      border: 1px solid var(--border-subtle);
      background: transparent;
      color: var(--accent);
      font-size: 0.72rem;
      font-weight: 600;
      padding: 2px 7px;
      border-radius: 6px;
      cursor: pointer;
      transition: background-color 0.18s ease, border-color 0.18s ease, transform 0.18s ease;
    }

    .copy-btn:hover {
      background: var(--accent-soft);
      border-color: var(--border-glow);
      transform: translateY(-1px);
    }

    .ide-card {
      position: relative;
      overflow: hidden;
      background: var(--bg-surface);
      border: 1px solid var(--border-subtle);
      border-radius: 16px;
      padding: 16px;
      backdrop-filter: blur(12px);
      transition: border-color 0.22s ease, transform 0.22s ease, box-shadow 0.22s ease;
    }

    .ide-card:hover {
      border-color: var(--border-glow);
      transform: translateY(-2px);
      box-shadow: 0 18px 36px -20px rgba(56, 189, 248, 0.24);
    }

    .ide-card__topbar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      flex-wrap: wrap;
      margin-bottom: 12px;
    }

    .dots {
      display: inline-flex;
      gap: 6px;
    }

    .dots span {
      width: 9px;
      height: 9px;
      border-radius: 50%;
    }

    .dots span:nth-child(1) { background: #f87171; }
    .dots span:nth-child(2) { background: #fbbf24; }
    .dots span:nth-child(3) { background: #34d399; }

    .ide-tabs {
      display: inline-flex;
      flex-wrap: wrap;
      gap: 3px;
      background: var(--tag-bg);
      padding: 3px;
      border-radius: 8px;
      border: 1px solid var(--border-subtle);
    }

    .ide-tab {
      border: none;
      background: transparent;
      color: var(--text-secondary);
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 0.72rem;
      font-weight: 600;
      padding: 4px 8px;
      border-radius: 6px;
      cursor: pointer;
      transition: background-color 0.2s ease, color 0.2s ease;
    }

    .ide-tab--active {
      background: var(--accent);
      color: var(--accent-text-on-btn);
    }

    .metrics-strip {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 8px;
      margin-bottom: 12px;
    }

    @media (max-width: 420px) {
      .metrics-strip {
        grid-template-columns: 1fr;
      }
    }

    .kpi-chip {
      background: var(--tag-bg);
      border: 1px solid var(--border-subtle);
      border-radius: 10px;
      padding: 8px;
      text-align: center;
      transition: transform 0.2s ease, border-color 0.2s ease;
    }

    .kpi-chip:hover {
      transform: translateY(-2px);
      border-color: var(--border-glow);
    }

    .kpi-chip strong {
      display: block;
      font-size: 1.1rem;
      color: var(--accent);
    }

    .kpi-chip span {
      font-size: 0.71rem;
      color: var(--text-secondary);
    }

    .code-swap {
      animation: routeFadeIn 0.24s cubic-bezier(0.22, 1, 0.36, 1);
    }

    .code-toolbar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      margin-bottom: 6px;
    }

    .code-file-badge {
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 0.71rem;
      color: var(--text-muted);
    }

    .snippet-copy-btn {
      border: 1px solid var(--border-subtle);
      background: var(--tag-bg);
      color: var(--text-secondary);
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 0.69rem;
      padding: 2px 7px;
      border-radius: 6px;
      cursor: pointer;
      transition: color 0.18s ease, border-color 0.18s ease;
    }

    .snippet-copy-btn:hover {
      color: var(--accent);
      border-color: var(--border-glow);
    }

    .code-box {
      margin: 0;
      padding: 12px;
      border-radius: 10px;
      background: #050811;
      border: 1px solid rgba(148, 163, 184, 0.14);
      color: #e2e8f0;
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 0.75rem;
      line-height: 1.58;
      overflow-x: auto;
      min-height: 112px;
    }

    :host-context([data-theme='light']) .code-box,
    [data-theme='light'] .code-box {
      background: #f8fafc;
      border: 1px solid #cbd5e1;
      color: #0f172a;
    }

    .inline-cursor {
      color: var(--accent);
      animation: blinkCaret 0.9s infinite;
    }

    .kw { color: #c084fc; }
    .tp { color: #38bdf8; }
    .str { color: #34d399; }
    .cmt { color: #64748b; }
    .cmd { color: #fbbf24; }
    .ok { color: #34d399; font-weight: 600; }
    .key { color: #7dd3fc; }

    :host-context([data-theme='light']) .kw,
    [data-theme='light'] .kw { color: #7e22ce; font-weight: 600; }

    :host-context([data-theme='light']) .tp,
    [data-theme='light'] .tp { color: #0369a1; font-weight: 600; }

    :host-context([data-theme='light']) .str,
    [data-theme='light'] .str { color: #047857; font-weight: 500; }

    :host-context([data-theme='light']) .cmd,
    [data-theme='light'] .cmd { color: #b45309; font-weight: 600; }

    :host-context([data-theme='light']) .ok,
    [data-theme='light'] .ok { color: #047857; font-weight: 700; }

    :host-context([data-theme='light']) .key,
    [data-theme='light'] .key { color: #0284c7; font-weight: 600; }

    .marquee-wrap {
      margin-top: 12px;
      border-top: 1px solid var(--border-subtle);
      border-bottom: 1px solid var(--border-subtle);
      background: var(--bg-surface);
      padding: 10px 0;
      overflow: hidden;
      user-select: none;
    }

    .marquee-wrap:hover .marquee-track {
      animation-play-state: paused;
    }

    .marquee-track {
      display: flex;
      width: max-content;
      animation: marqueeScroll 30s linear infinite;
    }

    .marquee-item {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 0 20px;
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 0.78rem;
      font-weight: 500;
      color: var(--text-secondary);
      white-space: nowrap;
      transition: color 0.18s ease;
    }

    .marquee-item:hover {
      color: var(--accent);
    }

    .marquee-bullet {
      color: var(--accent);
    }

    .section {
      padding-top: 56px;
    }

    .section--last {
      padding-bottom: 28px;
    }

    @media (max-width: 600px) {
      .section {
        padding-top: 40px;
      }
    }

    .section__head {
      margin-bottom: 20px;
    }

    .section__head--row {
      display: flex;
      align-items: flex-end;
      justify-content: space-between;
      gap: 14px;
      flex-wrap: wrap;
    }

    h2 {
      font-size: clamp(1.3rem, 2.3vw, 1.54rem);
      margin: 0 0 4px;
      letter-spacing: -0.02em;
    }

    .section__head p {
      margin: 0;
      font-size: 0.92rem;
      color: var(--text-secondary);
    }

    .bento-card {
      background: var(--bg-surface);
      border: 1px solid var(--border-subtle);
      border-radius: 15px;
      backdrop-filter: blur(10px);
      transition: transform 0.22s cubic-bezier(0.22, 1, 0.36, 1),
                  border-color 0.22s ease,
                  background-color 0.22s ease,
                  box-shadow 0.22s ease;
    }

    .bento-card:hover {
      transform: translateY(-2px);
      border-color: var(--border-glow);
      background: var(--bg-surface-hover);
      box-shadow: 0 14px 30px -20px rgba(56, 189, 248, 0.22);
    }

    .projects-layout--grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
      gap: 16px;
    }

    .projects-layout--single {
      display: grid;
      grid-template-columns: 1fr;
    }

    .project-card {
      display: flex;
      flex-direction: column;
      overflow: hidden;
    }

    .project-card__main {
      padding: 20px;
      display: flex;
      flex-direction: column;
      flex: 1;
    }

    .project-card--spotlight {
      display: grid;
      grid-template-columns: minmax(0, 1.38fr) minmax(270px, 0.85fr);
    }

    @media (max-width: 860px) {
      .project-card--spotlight {
        grid-template-columns: 1fr;
      }
    }

    .project-card__side-panel {
      display: flex;
      align-items: stretch;
      padding: 20px 20px 20px 0;
    }

    @media (max-width: 860px) {
      .project-card__side-panel {
        padding: 0 20px 20px;
      }
    }

    .endpoint-box {
      width: 100%;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: 12px;
      padding: 14px;
      border-radius: 11px;
      background: #050811;
      border: 1px solid rgba(148, 163, 184, 0.14);
      color: #e2e8f0;
    }

    :host-context([data-theme='light']) .endpoint-box,
    [data-theme='light'] .endpoint-box {
      background: #f8fafc;
      border: 1px solid #cbd5e1;
      color: #0f172a;
    }

    .endpoint-box__head {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 0.76rem;
    }

    .http-method {
      background: rgba(52, 211, 153, 0.14);
      color: #34d399;
      padding: 2px 6px;
      border-radius: 5px;
      font-weight: 700;
    }

    :host-context([data-theme='light']) .http-method,
    [data-theme='light'] .http-method {
      color: #047857;
      background: rgba(16, 185, 129, 0.12);
    }

    .endpoint-box__head code {
      color: #7dd3fc;
      word-break: break-all;
    }

    :host-context([data-theme='light']) .endpoint-box__head code,
    [data-theme='light'] .endpoint-box__head code {
      color: #0369a1;
    }

    .endpoint-box__desc {
      margin: 0;
      font-size: 0.8rem;
      line-height: 1.5;
      color: var(--text-secondary);
    }

    .mini-stats {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 8px;
    }

    .mini-stat {
      border: 1px solid rgba(148, 163, 184, 0.14);
      border-radius: 8px;
      padding: 7px 9px;
      display: flex;
      flex-direction: column;
      gap: 2px;
    }

    :host-context([data-theme='light']) .mini-stat,
    [data-theme='light'] .mini-stat {
      border: 1px solid #e2e8f0;
    }

    .mini-stat span {
      font-size: 0.64rem;
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      color: var(--text-muted);
    }

    .mini-stat strong {
      font-size: 0.85rem;
      color: var(--accent);
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    }

    .project-card__header-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      margin-bottom: 8px;
    }

    .index-tag {
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 0.74rem;
      color: var(--text-muted);
    }

    .project-card h3 {
      margin: 2px 0 8px;
      font-size: 1.16rem;
    }

    .project-card__summary {
      margin: 0 0 14px;
      color: var(--text-secondary);
      line-height: 1.58;
      font-size: 0.91rem;
    }

    .project-card__cta-row {
      margin-top: 16px;
    }

    .btn-case-study {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 8px 14px;
      border-radius: 9px;
      font-size: 0.84rem;
      font-weight: 600;
      text-decoration: none;
      color: var(--accent);
      background: var(--accent-soft);
      border: 1px solid var(--border-subtle);
      transition: border-color 0.2s ease;
    }

    .arrow-char {
      transition: transform 0.2s ease;
    }

    .btn-case-study:hover {
      border-color: var(--border-glow);
    }

    .btn-case-study:hover .arrow-char {
      transform: translateX(4px);
    }

    .exp-cards-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(290px, 1fr));
      gap: 16px;
      align-items: start;
    }

    .exp-card {
      padding: 20px;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }

    .exp-card__top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      flex-wrap: wrap;
    }

    .exp-card__role {
      margin: 0;
      font-size: 1.05rem;
      line-height: 1.32;
    }

    .company-badge {
      font-size: 0.76rem;
      font-weight: 700;
      padding: 3px 9px;
      border-radius: 7px;
      color: var(--accent);
      background: var(--accent-soft);
    }

    .company-badge--current {
      color: var(--accent-3);
      background: rgba(52, 211, 153, 0.12);
    }

    :host-context([data-theme='light']) .company-badge--current,
    [data-theme='light'] .company-badge--current {
      color: #047857;
      background: rgba(16, 185, 129, 0.12);
    }

    .period-pill {
      font-size: 0.74rem;
      font-weight: 500;
      color: var(--text-secondary);
    }

    .styled-bullets {
      list-style: none;
      margin: 0;
      padding: 0;
      color: var(--text-secondary);
      line-height: 1.56;
      font-size: 0.87rem;
      display: flex;
      flex-direction: column;
      gap: 7px;
    }

    .styled-bullets li {
      display: flex;
      align-items: flex-start;
      gap: 7px;
    }

    .bullet-icon {
      margin-top: 3px;
      color: var(--accent);
    }

    .exp-card__footer,
    .skill-card__footer {
      margin-top: 2px;
      padding-top: 9px;
      border-top: 1px solid var(--border-subtle);
    }

    .expand-btn {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      border: none;
      background: transparent;
      color: var(--accent);
      font-size: 0.78rem;
      font-weight: 600;
      padding: 2px 0;
      cursor: pointer;
    }

    .expand-btn:hover {
      opacity: 0.82;
    }

    .category-pills {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
    }

    .filter-pill {
      border: 1px solid var(--border-subtle);
      background: var(--bg-surface);
      color: var(--text-secondary);
      font-size: 0.78rem;
      font-weight: 500;
      padding: 5px 11px;
      border-radius: 999px;
      cursor: pointer;
      transition: all 0.18s ease;
    }

    .filter-pill:hover {
      border-color: var(--border-glow);
      color: var(--text-primary);
      transform: translateY(-1px);
    }

    .filter-pill--active {
      background: var(--accent-soft);
      border-color: var(--accent);
      color: var(--accent);
      font-weight: 600;
    }

    .inspector-bar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      padding: 9px 13px;
      margin-bottom: 14px;
      border-radius: 10px;
      background: var(--bg-surface);
      border: 1px solid var(--border-glow);
      font-size: 0.84rem;
    }

    .inspector-bar__info {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 6px;
    }

    .inspector-sub {
      color: var(--text-secondary);
      font-size: 0.8rem;
    }

    .inspector-clear {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      border: none;
      background: transparent;
      color: var(--text-secondary);
      cursor: pointer;
      padding: 3px;
      border-radius: 6px;
    }

    .inspector-clear:hover {
      color: var(--text-primary);
    }

    .skill-domain-card {
      padding: 20px;
      display: flex;
      flex-direction: column;
      gap: 13px;
    }

    .skill-card__top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }

    .skill-title-wrap {
      display: inline-flex;
      align-items: center;
      gap: 8px;
    }

    .domain-index {
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 0.72rem;
      font-weight: 700;
      color: var(--accent);
    }

    .domain-icon {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 15px;
      height: 15px;
      color: var(--text-secondary);
    }

    .domain-icon svg {
      width: 15px;
      height: 15px;
    }

    .skill-card__top h3 {
      margin: 0;
      font-size: 1.02rem;
      font-weight: 700;
    }

    .skill-count {
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 0.72rem;
      color: var(--text-muted);
    }

    .grid-3 {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(275px, 1fr));
      gap: 16px;
      align-items: start;
    }

    .grid-2 {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
      gap: 16px;
    }

    .grid-2--stretch {
      align-items: stretch;
    }

    .tags {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
    }

    .tags--minimal {
      gap: 6px;
    }

    .tag {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      font-size: 0.77rem;
      font-weight: 500;
      padding: 5px 9px;
      border-radius: 8px;
      background: transparent;
      color: var(--text-primary);
      border: 1px solid var(--border-subtle);
    }

    .tag-icon {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 13px;
      height: 13px;
      flex-shrink: 0;
      transition: transform 0.18s ease;
    }

    .tag-icon svg {
      width: 13px;
      height: 13px;
    }

    .tag-icon[data-kind='dotnet'] { color: #a855f7; }
    .tag-icon[data-kind='ef'] { color: #c084fc; }
    .tag-icon[data-kind='api'] { color: #38bdf8; }
    .tag-icon[data-kind='middleware'] { color: #2dd4bf; }
    .tag-icon[data-kind='architecture'] { color: #34d399; }
    .tag-icon[data-kind='patterns'] { color: #818cf8; }
    .tag-icon[data-kind='microservices'] { color: #fb923c; }
    .tag-icon[data-kind='search'] { color: #facc15; }
    .tag-icon[data-kind='angular'] { color: #f43f5e; }
    .tag-icon[data-kind='react'] { color: #38bdf8; }
    .tag-icon[data-kind='ts'] { color: #60a5fa; }
    .tag-icon[data-kind='js'] { color: #fbbf24; }
    .tag-icon[data-kind='html'] { color: #f97316; }
    .tag-icon[data-kind='css'] { color: #38bdf8; }
    .tag-icon[data-kind='bootstrap'] { color: #a855f7; }
    .tag-icon[data-kind='db'] { color: #34d399; }
    .tag-icon[data-kind='cloud'] { color: #60a5fa; }
    .tag-icon[data-kind='container'] { color: #0ea5e9; }
    .tag-icon[data-kind='git'] { color: #fb7185; }

    .tag--interactive {
      cursor: pointer;
      transition: transform 0.16s ease, border-color 0.16s ease, background-color 0.16s ease;
    }

    .tag--interactive:hover {
      transform: translateY(-1.5px);
      border-color: var(--border-glow);
      background: var(--accent-soft);
    }

    .tag--interactive:hover .tag-icon {
      transform: scale(1.08);
    }

    .tag--selected {
      border-color: var(--accent);
      color: var(--accent);
      background: var(--accent-soft);
    }

    .edu-card,
    .certs-card {
      padding: 22px;
      display: flex;
      flex-direction: column;
    }

    .card-eyebrow {
      display: flex;
      align-items: center;
      justify-content: flex-end;
      margin-bottom: 6px;
    }

    .period-chip,
    .count-chip {
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 0.73rem;
      font-weight: 500;
      color: var(--text-muted);
    }

    .edu-card h2,
    .certs-card h2 {
      margin: 0 0 8px;
      font-size: 1.24rem;
    }

    .edu-degree {
      margin: 0 0 4px;
      font-size: 1.03rem;
      color: var(--text-primary);
    }

    .edu-institution {
      margin: 0 0 12px;
      font-weight: 600;
      font-size: 0.9rem;
      color: var(--accent);
    }

    .edu-summary {
      margin: 0 0 16px;
      font-size: 0.9rem;
      line-height: 1.58;
      color: var(--text-secondary);
    }

    .edu-pillars {
      margin-top: auto;
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(135px, 1fr));
      gap: 8px;
    }

    .pillar-mini {
      padding: 10px 12px;
      border-radius: 10px;
      border: 1px solid var(--border-subtle);
      display: flex;
      flex-direction: column;
      gap: 2px;
      transition: transform 0.18s ease, border-color 0.18s ease;
    }

    .pillar-mini:hover {
      transform: translateY(-2px);
      border-color: var(--border-glow);
    }

    .pillar-mini strong {
      font-size: 0.81rem;
      color: var(--text-primary);
    }

    .pillar-mini span {
      font-size: 0.74rem;
      color: var(--text-secondary);
    }

    .cert-list {
      list-style: none;
      margin: 0;
      padding: 0;
      display: flex;
      flex-direction: column;
      gap: 6px;
    }

    .cert-item {
      display: flex;
      align-items: flex-start;
      gap: 9px;
      padding: 6px 8px;
      border-radius: 8px;
      font-size: 0.87rem;
      line-height: 1.45;
      color: var(--text-secondary);
      transition: transform 0.18s ease, background-color 0.18s ease, color 0.18s ease;
    }

    .cert-item:hover {
      transform: translateX(3px);
      background: var(--tag-bg);
      color: var(--text-primary);
    }

    .cert-icon {
      margin-top: 2px;
      color: var(--accent-3);
    }

    :host-context([data-theme='light']) .cert-icon,
    [data-theme='light'] .cert-icon {
      color: #047857;
    }

    .link-accent {
      color: var(--accent);
      font-weight: 600;
      font-size: 0.86rem;
      text-decoration: none;
    }

    .link-slide {
      display: inline-block;
      transition: transform 0.2s cubic-bezier(0.22, 1, 0.36, 1);
    }

    .link-slide:hover {
      transform: translateX(4px);
    }

    .badge {
      font-size: 0.72rem;
      font-weight: 600;
      color: var(--accent);
      background: var(--accent-soft);
      padding: 2px 9px;
      border-radius: 999px;
    }

    .btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      padding: 9px 16px;
      border-radius: 9px;
      font-weight: 600;
      font-size: 0.88rem;
      text-decoration: none;
      border: 1px solid transparent;
      cursor: pointer;
      transition: transform 0.2s cubic-bezier(0.22, 1, 0.36, 1),
                  box-shadow 0.2s ease,
                  border-color 0.2s ease,
                  background-color 0.2s ease;
    }

    .btn:hover {
      transform: translateY(-2px);
    }

    .btn:active {
      transform: scale(0.98);
    }

    .btn--sm {
      padding: 7px 12px;
      font-size: 0.82rem;
      margin-top: 10px;
    }

    .btn--primary {
      background: linear-gradient(135deg, var(--accent), var(--accent-2));
      color: #ffffff;
      box-shadow: 0 8px 20px -10px var(--accent);
    }

    .btn--ghost {
      background: transparent;
      color: var(--text-primary);
      border-color: var(--border-subtle);
    }

    .btn--ghost:hover {
      border-color: var(--border-glow);
      background: var(--bg-surface);
    }

    .skeleton-card {
      height: 180px;
      border-radius: 15px;
      border: 1px solid var(--border-subtle);
      background: var(--bg-surface);
    }

    .status-box {
      padding: 18px;
      border-radius: 12px;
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
export class HomePage implements OnInit {
  private readonly projectsApi = inject(ProjectsApiService);
  protected readonly i18n = inject(I18nService);

  protected readonly cv = computed(() => getCvContent(this.i18n.lang()));
  protected readonly projects = signal<Project[]>([]);
  protected readonly loading = signal<boolean>(true);
  protected readonly errorMessage = signal<string | null>(null);

  protected readonly activeTab = signal<IdeTab>('profile');
  protected readonly selectedCategory = signal<string | null>(null);
  protected readonly highlightedSkill = signal<string | null>(null);
  protected readonly expandedItems = signal<Record<string, boolean>>({});
  protected readonly copiedEmail = signal<boolean>(false);
  protected readonly copiedPhone = signal<boolean>(false);
  protected readonly copiedSnippet = signal<boolean>(false);
  protected readonly glowX = signal<number>(0);
  protected readonly glowY = signal<number>(0);
  protected readonly glowActive = signal<boolean>(false);
  protected readonly scrollProgress = signal<number>(0);

  protected readonly cleanPhoneDigits = computed(() =>
    this.cv().phone.replace(/\D/g, '')
  );

  protected readonly whatsappUrl = computed(() => {
    const digits = this.cleanPhoneDigits();
    const text = encodeURIComponent(
      this.i18n.lang() === 'es'
        ? 'Hola Missael, vi tu portafolio y me gustaría ponerme en contacto.'
        : 'Hi Missael, I saw your portfolio and would like to connect.'
    );
    return `https://wa.me/${digits}?text=${text}`;
  });

  private readonly techTokens = [
    'C# / .NET',
    'ASP.NET Core',
    'Entity Framework Core',
    'SQL Server · MySQL · MongoDB',
    'RabbitMQ Event Bus',
    'Elasticsearch',
    'Angular & Signals',
    'React & TypeScript',
    'Azure & AWS Cloud',
    'Docker Containers',
    'Clean Architecture & SOLID'
  ];

  protected readonly marqueeLoop = computed(() => [...this.techTokens, ...this.techTokens]);

  protected readonly currentFileLabel = computed(() => {
    switch (this.activeTab()) {
      case 'profile':
        return 'src/Domain/EngineerProfile.cs';
      case 'pipeline':
        return 'scripts/deploy-stack.sh';
      case 'metrics':
        return 'telemetry/impact-summary.json';
    }
  });

  protected readonly visibleSkillGroups = computed(() => {
    const selected = this.selectedCategory();
    const groups = this.cv().skills.groups;
    return selected ? groups.filter((g) => g.category === selected) : groups;
  });

  protected readonly highlightedSkillCategories = computed(() => {
    const skill = this.highlightedSkill();
    if (!skill) return [];
    return this.cv()
      .skills.groups.filter((g) => g.items.includes(skill))
      .map((g) => g.category);
  });

  protected readonly featuredProjects = computed(() => {
    const list = this.projects();
    const featured = list.filter((p) => p.isFeatured);
    return (featured.length > 0 ? featured : list).slice(0, 3);
  });

  ngOnInit(): void {
    this.loadProjects();
    this.updateScrollProgress();
  }

  @HostListener('window:scroll')
  protected updateScrollProgress(): void {
    if (typeof document === 'undefined') return;
    const doc = document.documentElement;
    const maxScroll = doc.scrollHeight - doc.clientHeight;
    if (maxScroll <= 0) {
      this.scrollProgress.set(0);
      return;
    }
    this.scrollProgress.set(Math.min(1, Math.max(0, window.scrollY / maxScroll)));
  }

  protected getSkillIconKind(skill: string): SkillIconKind {
    const s = skill.toLowerCase();

    if (s.includes('c#') || s.includes('.net')) return 'dotnet';
    if (s.includes('entity framework') || s.includes('linq')) return 'ef';
    if (s.includes('api') || s.includes('rest') || s.includes('soap') || s.includes('swagger')) return 'api';
    if (s.includes('middleware') || s.includes('filter')) return 'middleware';
    if (s.includes('solid') || s.includes('clean')) return 'architecture';
    if (s.includes('pattern')) return 'patterns';
    if (s.includes('microservice') || s.includes('rabbitmq')) return 'microservices';
    if (s.includes('elastic') || s.includes('search')) return 'search';

    if (s.includes('angular')) return 'angular';
    if (s.includes('react')) return 'react';
    if (s.includes('typescript')) return 'ts';
    if (s.includes('javascript')) return 'js';
    if (s.includes('html')) return 'html';
    if (s.includes('css') || s.includes('scss')) return 'css';
    if (s.includes('bootstrap')) return 'bootstrap';

    if (s.includes('sql') || s.includes('mysql') || s.includes('mongo')) return 'db';
    if (s.includes('azure') || s.includes('aws') || s.includes('cloud')) return 'cloud';
    if (s.includes('docker')) return 'container';
    if (s.includes('git')) return 'git';

    return 'architecture';
  }

  protected isExpanded(key: string): boolean {
    return !!this.expandedItems()[key];
  }

  protected toggleExpand(key: string): void {
    this.expandedItems.update((curr) => ({ ...curr, [key]: !curr[key] }));
  }

  protected toggleCategory(category: string): void {
    this.selectedCategory.set(this.selectedCategory() === category ? null : category);
  }

  protected selectSkill(skill: string): void {
    this.highlightedSkill.set(this.highlightedSkill() === skill ? null : skill);
  }

  protected copyEmail(): void {
    if (typeof navigator === 'undefined' || !navigator.clipboard) return;
    navigator.clipboard.writeText(this.cv().email).then(() => {
      this.copiedEmail.set(true);
      setTimeout(() => this.copiedEmail.set(false), 1800);
    });
  }

  protected copyPhone(): void {
    if (typeof navigator === 'undefined' || !navigator.clipboard) return;
    navigator.clipboard.writeText(this.cv().phone).then(() => {
      this.copiedPhone.set(true);
      setTimeout(() => this.copiedPhone.set(false), 1800);
    });
  }

  protected copySnippet(): void {
    if (typeof navigator === 'undefined' || !navigator.clipboard) return;
    const snippets: Record<IdeTab, string> = {
      profile:
        'public sealed record EngineerProfile(string Name = "Missael Valdivia", string CurrentRole = "Software Engineer (MES)", string Company = "Molex");',
      pipeline:
        'dotnet build --configuration Release && docker compose up -d mysql rabbitmq elasticsearch',
      metrics:
        '{"mesEfficiencyGain":"+25% data & packaging speed","clouds":["Azure","AWS"],"databases":["SQL Server","MySQL","MongoDB"]}'
    };
    navigator.clipboard.writeText(snippets[this.activeTab()]).then(() => {
      this.copiedSnippet.set(true);
      setTimeout(() => this.copiedSnippet.set(false), 1800);
    });
  }

  protected onHeroMouseMove(event: MouseEvent): void {
    const currentTarget = event.currentTarget as HTMLElement | null;
    if (!currentTarget) return;
    const rect = currentTarget.getBoundingClientRect();
    this.glowX.set(event.clientX - rect.left);
    this.glowY.set(event.clientY - rect.top);
    this.glowActive.set(true);
  }

  protected resetHeroGlow(): void {
    this.glowActive.set(false);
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