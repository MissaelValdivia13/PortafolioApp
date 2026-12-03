import { DOCUMENT } from '@angular/common';
import { effect, inject, Injectable, signal } from '@angular/core';

export type Language = 'en' | 'es';

const STORAGE_KEY = 'portfolio_lang';

@Injectable({ providedIn: 'root' })
export class I18nService {
  private readonly document = inject(DOCUMENT);

  readonly lang = signal<Language>(this.getInitialLang());

  constructor() {
    effect(() => {
      const current = this.lang();
      this.document.documentElement.lang = current;
      try {
        localStorage.setItem(STORAGE_KEY, current);
      } catch {
      }
    });
  }

  setLanguage(lang: Language): void {
    this.lang.set(lang);
  }

  toggleLanguage(): void {
    this.lang.update((l) => (l === 'en' ? 'es' : 'en'));
  }

  private getInitialLang(): Language {
    try {
      const saved = localStorage.getItem(STORAGE_KEY) as Language | null;
      if (saved === 'en' || saved === 'es') {
        return saved;
      }
    } catch {
    }

    return 'en';
  }
}