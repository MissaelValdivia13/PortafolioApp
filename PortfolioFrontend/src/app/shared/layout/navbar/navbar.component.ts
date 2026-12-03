import { Component, computed, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { getCvContent } from '../../../core/data/cv.data';
import { I18nService } from '../../../core/services/i18n.service';
import { ThemeService } from '../../../core/services/theme.service';

@Component({
  selector: 'app-navbar',
  imports: [RouterLink, RouterLinkActive],
  template: `
    <header class="navbar">
      <div class="container navbar__inner">
        <a routerLink="/" class="brand">
          <span class="brand__name">Missael Valdivia</span>
          <span class="brand__badge">.NET · Angular</span>
        </a>

        <div class="navbar__right">
          <nav class="nav-links" aria-label="Primary navigation">
            <a
              routerLink="/"
              routerLinkActive="nav-links__link--active"
              [routerLinkActiveOptions]="{ exact: true }"
              class="nav-links__link"
            >
              {{ cv().nav.home }}
            </a>
            <a
              routerLink="/projects"
              routerLinkActive="nav-links__link--active"
              class="nav-links__link"
            >
              {{ cv().nav.projects }}
            </a>
          </nav>

          <div class="lang-switch" role="group" aria-label="Language selector">
            <button
              type="button"
              class="lang-switch__btn"
              [class.lang-switch__btn--active]="i18n.lang() === 'en'"
              (click)="i18n.setLanguage('en')"
            >
              EN
            </button>
            <button
              type="button"
              class="lang-switch__btn"
              [class.lang-switch__btn--active]="i18n.lang() === 'es'"
              (click)="i18n.setLanguage('es')"
            >
              ES
            </button>
          </div>

          <button
            type="button"
            class="theme-btn"
            (click)="themeService.toggleTheme()"
            [attr.aria-label]="themeService.theme() === 'dark' ? cv().nav.themeToLight : cv().nav.themeToDark"
          >
            @if (themeService.theme() === 'dark') {
              <svg class="theme-btn__svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                <circle cx="12" cy="12" r="4" />
                <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
              </svg>
            } @else {
              <svg class="theme-btn__svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
              </svg>
            }
            <span class="theme-btn__text">
              {{ themeService.theme() === 'dark' ? cv().nav.themeToLight : cv().nav.themeToDark }}
            </span>
          </button>
        </div>
      </div>
    </header>
  `,
  styles: `
    .navbar {
      position: sticky;
      top: 0;
      z-index: 30;
      backdrop-filter: blur(14px);
      background: var(--bg-nav);
      border-bottom: 1px solid var(--border-subtle);
      transition: background-color 0.3s ease, border-color 0.3s ease;
    }

    .navbar__inner {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 14px;
      min-height: 68px;
      flex-wrap: wrap;
      padding-top: 8px;
      padding-bottom: 8px;
    }

    .brand {
      display: inline-flex;
      align-items: center;
      gap: 9px;
      font-weight: 700;
      font-size: 1rem;
      text-decoration: none;
      transition: transform 0.22s ease;
    }

    .brand:hover {
      transform: translateY(-1px);
    }

    .brand__badge {
      font-size: 0.72rem;
      font-weight: 600;
      padding: 2px 8px;
      border-radius: 999px;
      background: var(--accent-soft);
      color: var(--accent);
      border: 1px solid var(--border-subtle);
    }

    .navbar__right {
      display: flex;
      align-items: center;
      gap: 14px;
      flex-wrap: wrap;
    }

    .nav-links {
      display: flex;
      align-items: center;
      gap: 16px;
    }

    .nav-links__link {
      position: relative;
      color: var(--text-secondary);
      text-decoration: none;
      font-weight: 500;
      font-size: 0.92rem;
      padding: 6px 2px;
      transition: color 0.22s ease;
    }

    .nav-links__link::after {
      content: '';
      position: absolute;
      left: 0;
      right: 0;
      bottom: 0;
      height: 2px;
      border-radius: 999px;
      background: linear-gradient(90deg, var(--accent), var(--accent-2));
      transform: scaleX(0);
      transform-origin: center;
      transition: transform 0.25s cubic-bezier(0.22, 1, 0.36, 1);
    }

    .nav-links__link:hover,
    .nav-links__link--active {
      color: var(--text-primary);
    }

    .nav-links__link:hover::after,
    .nav-links__link--active::after {
      transform: scaleX(1);
    }

    .lang-switch {
      display: inline-flex;
      border: 1px solid var(--border-subtle);
      border-radius: 9px;
      overflow: hidden;
      background: var(--bg-surface);
      padding: 2px;
      gap: 2px;
    }

    .lang-switch__btn {
      border: none;
      background: transparent;
      color: var(--text-secondary);
      font-size: 0.78rem;
      font-weight: 700;
      padding: 5px 9px;
      border-radius: 7px;
      cursor: pointer;
      transition: background-color 0.22s ease, color 0.22s ease, transform 0.18s ease;
    }

    .lang-switch__btn:active {
      transform: scale(0.95);
    }

    .lang-switch__btn--active {
      background: var(--accent);
      color: var(--accent-text-on-btn);
    }

    .theme-btn {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      border: 1px solid var(--border-subtle);
      background: var(--bg-surface);
      color: var(--text-primary);
      font-size: 0.8rem;
      font-weight: 600;
      padding: 6px 11px;
      border-radius: 9px;
      cursor: pointer;
      transition: background-color 0.22s ease, border-color 0.22s ease, transform 0.2s ease;
    }

    .theme-btn__svg {
      width: 15px;
      height: 15px;
      flex-shrink: 0;
      color: var(--accent);
    }

    .theme-btn:hover {
      border-color: var(--border-glow);
      transform: translateY(-1px);
    }

    .theme-btn:active {
      transform: scale(0.96);
    }

    @media (max-width: 540px) {
      .brand__badge {
        display: none;
      }
      .theme-btn__text {
        display: none;
      }
      .theme-btn {
        padding: 6px 9px;
      }
    }
  `
})
export class NavbarComponent {
  protected readonly i18n = inject(I18nService);
  protected readonly themeService = inject(ThemeService);
  protected readonly cv = computed(() => getCvContent(this.i18n.lang()));
}