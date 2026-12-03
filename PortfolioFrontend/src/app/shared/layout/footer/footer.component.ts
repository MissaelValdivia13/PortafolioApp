import { Component, computed, inject } from '@angular/core';
import { getCvContent } from '../../../core/data/cv.data';
import { I18nService } from '../../../core/services/i18n.service';

@Component({
  selector: 'app-footer',
  template: `
    <footer class="footer">
      <div class="container footer__inner">
        <div>
          <p class="footer__main">{{ cv().footer.builtWith }}</p>
          <span class="footer__sub">{{ cv().footer.contactNote }}</span>
        </div>
        <div class="footer__links">
          <a [href]="cv().githubUrl" target="_blank" rel="noopener noreferrer">GitHub</a>
          <a [href]="cv().linkedinUrl" target="_blank" rel="noopener noreferrer">LinkedIn</a>
          <a [href]="'mailto:' + cv().email">{{ cv().email }}</a>
        </div>
      </div>
    </footer>
  `,
  styles: `
    .footer {
      border-top: 1px solid var(--border-subtle);
      padding: 28px 0;
      margin-top: 64px;
      font-size: 0.88rem;
    }

    .footer__inner {
      display: flex;
      flex-wrap: wrap;
      gap: 16px;
      align-items: center;
      justify-content: space-between;
    }

    .footer__main {
      margin: 0 0 4px;
      color: var(--text-primary);
      font-weight: 500;
    }

    .footer__sub {
      color: var(--text-muted);
    }

    .footer__links {
      display: flex;
      flex-wrap: wrap;
      gap: 18px;
      color: var(--text-secondary);
    }

    .footer__links a {
      text-decoration: none;
    }

    .footer__links a:hover {
      color: var(--accent);
    }
  `
})
export class FooterComponent {
  private readonly i18n = inject(I18nService);
  protected readonly cv = computed(() => getCvContent(this.i18n.lang()));
}
