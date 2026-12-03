import { Component, effect, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { I18nService } from './core/services/i18n.service';
import { ThemeService } from './core/services/theme.service';
import { CvChatbotComponent } from './shared/components/cv-chatbot/cv-chatbot.component';
import { NetworkBackgroundComponent } from './shared/components/network-background/network-background.component';
import { FooterComponent } from './shared/layout/footer/footer.component';
import { NavbarComponent } from './shared/layout/navbar/navbar.component';

@Component({
  selector: 'app-root',
  imports: [
    RouterOutlet,
    NavbarComponent,
    FooterComponent,
    NetworkBackgroundComponent,
    CvChatbotComponent
  ],
  templateUrl: './app.html'
})
export class App {
  private readonly themeService = inject(ThemeService);
  private readonly i18nService = inject(I18nService);

  constructor() {
    effect(() => {
      this.themeService.theme();
      this.i18nService.lang();
    });
  }
}