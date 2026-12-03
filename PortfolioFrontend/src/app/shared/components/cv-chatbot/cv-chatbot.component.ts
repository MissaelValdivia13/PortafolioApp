import { Component, computed, effect, ElementRef, inject, signal, viewChild } from '@angular/core';
import { getCvContent } from '../../../core/data/cv.data';
import { I18nService } from '../../../core/services/i18n.service';
import { ChatHistoryTurn, CvChatService } from '../../services/cv-chat.service';

interface ChatMessage extends ChatHistoryTurn {
  id: number;
}

@Component({
  selector: 'app-cv-chatbot',
  template: `
    <div class="chat-widget" [class.chat-widget--open]="isOpen()">
      @if (isOpen()) {
        <section
          class="chat-panel anim-fade-up"
          role="dialog"
          [attr.aria-label]="i18n.lang() === 'es' ? 'Asistente virtual de Missael' : 'Missael Virtual Assistant'"
        >
          <header class="chat-panel__head">
            <div class="chat-panel__title">
              <img
                src="/images/missael-floating.png"
                alt="Missael 3D avatar"
                class="header-avatar"
                [class.header-avatar--thinking]="sending()"
              />
              <div>
                <strong>Missael Valdivia · AI</strong>
                <span>
                  {{
                    sending()
                      ? (i18n.lang() === 'es' ? 'Revisando mi CV...' : 'Checking my CV...')
                      : (i18n.lang() === 'es' ? '¡Pregúntame sobre mi perfil!' : 'Ask me about my profile!')
                  }}
                </span>
              </div>
            </div>

            <div class="head-actions">
              @if (messages().length > 1) {
                <button
                  type="button"
                  class="icon-btn"
                  (click)="resetChat()"
                  [title]="i18n.lang() === 'es' ? 'Reiniciar chat' : 'Reset chat'"
                  [attr.aria-label]="i18n.lang() === 'es' ? 'Reiniciar chat' : 'Reset chat'"
                >
                  ↺
                </button>
              }
              <button
                type="button"
                class="icon-btn"
                (click)="toggleOpen()"
                [attr.aria-label]="i18n.lang() === 'es' ? 'Cerrar chat' : 'Close chat'"
              >
                ✕
              </button>
            </div>
          </header>

          <div #messagesContainer class="chat-panel__messages">
            @for (msg of messages(); track msg.id) {
              <div class="msg" [class.msg--user]="msg.sender === 'user'" [class.msg--bot]="msg.sender === 'bot'">
                @if (msg.sender === 'bot') {
                  <img
                    src="/images/missael-floating.png"
                    alt=""
                    aria-hidden="true"
                    class="msg-avatar"
                  />
                }
                <div class="msg__bubble">{{ msg.text }}</div>
              </div>
            }

            @if (sending()) {
              <div class="msg msg--bot">
                <img
                  src="/images/missael-floating.png"
                  alt=""
                  aria-hidden="true"
                  class="msg-avatar msg-avatar--thinking"
                />
                <div class="msg__bubble msg__bubble--typing">
                  <span></span><span></span><span></span>
                </div>
              </div>
            }
          </div>

          <div class="quick-prompts">
            @for (q of quickQuestions(); track q.label) {
              <button type="button" class="quick-chip" [disabled]="sending()" (click)="askQuestion(q.prompt)">
                {{ q.label }}
              </button>
            }
          </div>

          <form class="chat-panel__form" (submit)="onSubmit($event)">
            <input
              type="text"
              class="chat-input"
              maxlength="600"
              [placeholder]="
                i18n.lang() === 'es'
                  ? 'Pregúntame sobre Molex, .NET, Azure...'
                  : 'Ask me about Molex, .NET, Azure...'
              "
              [value]="draft()"
              (input)="onDraftInput($event)"
            />
            <button type="submit" class="send-btn" [disabled]="!draft().trim() || sending()">
              {{ i18n.lang() === 'es' ? 'Enviar' : 'Send' }}
            </button>
          </form>
        </section>
      }

      <button
        type="button"
        class="chat-fab"
        (click)="toggleOpen()"
        [attr.aria-label]="i18n.lang() === 'es' ? 'Abrir chat con Missael' : 'Open chat with Missael'"
      >
        @if (!isOpen()) {
          <span class="floating-bubble">
            {{ i18n.lang() === 'es' ? '¡Hola! ¿Preguntas?' : 'Hi! Ask me?' }}
          </span>
        }
        <img
          src="/images/missael-floating.png"
          alt="Missael 3D avatar"
          class="floating-character"
          [class.floating-character--thinking]="sending()"
        />
      </button>
    </div>
  `,
  styles: `
    .chat-widget {
      position: fixed;
      right: 22px;
      bottom: 18px;
      z-index: 70;
      display: flex;
      flex-direction: column;
      align-items: flex-end;
      gap: 10px;
    }

    @media (max-width: 520px) {
      .chat-widget {
        right: 12px;
        bottom: 12px;
        left: 12px;
        align-items: flex-end;
      }
    }

    .chat-panel {
      width: min(390px, calc(100vw - 28px));
      max-height: 530px;
      display: flex;
      flex-direction: column;
      border-radius: 20px;
      background: var(--bg-page);
      border: 1px solid var(--border-glow);
      box-shadow: 0 24px 54px -16px rgba(0, 0, 0, 0.55);
      overflow: hidden;
      backdrop-filter: blur(16px);
    }

    .chat-panel__head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      padding: 12px 15px;
      background: var(--bg-surface);
      border-bottom: 1px solid var(--border-subtle);
    }

    .chat-panel__title {
      display: flex;
      align-items: center;
      gap: 10px;
    }

    .chat-panel__title strong {
      display: block;
      font-size: 0.92rem;
      color: var(--text-primary);
    }

    .chat-panel__title span {
      display: block;
      font-size: 0.74rem;
      color: var(--text-secondary);
    }

    .header-avatar {
      width: 44px;
      height: 44px;
      object-fit: contain;
      transform-origin: 50% 90%;
      filter: drop-shadow(0 6px 10px rgba(0, 0, 0, 0.25));
      animation: liveWaveLoop 2.8s ease-in-out infinite;
    }

    .header-avatar--thinking {
      animation: liveThinkingLoop 0.85s ease-in-out infinite;
    }

    .head-actions {
      display: inline-flex;
      align-items: center;
      gap: 6px;
    }

    .icon-btn {
      border: 1px solid var(--border-subtle);
      background: transparent;
      color: var(--text-secondary);
      border-radius: 8px;
      width: 28px;
      height: 28px;
      cursor: pointer;
      font-size: 0.85rem;
      display: inline-flex;
      align-items: center;
      justify-content: center;
    }

    .icon-btn:hover {
      color: var(--text-primary);
      background: var(--tag-bg);
    }

    .chat-panel__messages {
      padding: 14px;
      display: flex;
      flex-direction: column;
      gap: 10px;
      overflow-y: auto;
      flex: 1;
      min-height: 210px;
      max-height: 310px;
    }

    .msg {
      display: flex;
      align-items: flex-end;
      gap: 8px;
    }

    .msg--user {
      justify-content: flex-end;
    }

    .msg--bot {
      justify-content: flex-start;
    }

    .msg-avatar {
      width: 30px;
      height: 30px;
      object-fit: contain;
      flex-shrink: 0;
      transform-origin: 50% 90%;
      filter: drop-shadow(0 4px 8px rgba(0, 0, 0, 0.22));
    }

    .msg-avatar--thinking {
      animation: liveThinkingLoop 0.85s ease-in-out infinite;
    }

    .msg__bubble {
      max-width: 82%;
      padding: 9px 12px;
      border-radius: 13px;
      font-size: 0.85rem;
      line-height: 1.5;
      white-space: pre-line;
    }

    .msg--bot .msg__bubble {
      background: var(--bg-surface);
      border: 1px solid var(--border-subtle);
      color: var(--text-primary);
      border-bottom-left-radius: 4px;
    }

    .msg--user .msg__bubble {
      background: linear-gradient(135deg, var(--accent), var(--accent-2));
      color: #ffffff;
      border-bottom-right-radius: 4px;
    }

    .msg__bubble--typing {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      padding: 12px 14px;
    }

    .msg__bubble--typing span {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: var(--accent);
      animation: typingBounce 1.1s infinite ease-in-out;
    }

    .msg__bubble--typing span:nth-child(2) { animation-delay: 0.16s; }
    .msg__bubble--typing span:nth-child(3) { animation-delay: 0.32s; }

    @keyframes typingBounce {
      0%, 80%, 100% { transform: scale(0.75); opacity: 0.5; }
      40% { transform: scale(1.1); opacity: 1; }
    }

    .quick-prompts {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      padding: 0 14px 10px;
    }

    .quick-chip {
      border: 1px solid var(--border-subtle);
      background: var(--bg-surface);
      color: var(--accent);
      font-size: 0.73rem;
      font-weight: 600;
      padding: 4px 9px;
      border-radius: 999px;
      cursor: pointer;
      transition: background-color 0.18s ease, border-color 0.18s ease;
    }

    .quick-chip:hover:not(:disabled) {
      background: var(--accent-soft);
      border-color: var(--border-glow);
    }

    .quick-chip:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }

    .chat-panel__form {
      display: flex;
      gap: 8px;
      padding: 10px 12px;
      border-top: 1px solid var(--border-subtle);
      background: var(--bg-surface);
    }

    .chat-input {
      flex: 1;
      padding: 8px 11px;
      border-radius: 9px;
      border: 1px solid var(--border-subtle);
      background: var(--bg-page);
      color: var(--text-primary);
      font-size: 0.84rem;
      outline: none;
    }

    .chat-input:focus {
      border-color: var(--border-glow);
    }

    .send-btn {
      padding: 8px 13px;
      border-radius: 9px;
      border: none;
      background: linear-gradient(135deg, var(--accent), var(--accent-2));
      color: #ffffff;
      font-size: 0.82rem;
      font-weight: 600;
      cursor: pointer;
    }

    .send-btn:disabled {
      opacity: 0.45;
      cursor: not-allowed;
    }

    /* Personaje libre flotando sobre la pantalla sin caja ni recuadro */
    .chat-fab {
      position: relative;
      display: inline-flex;
      align-items: flex-end;
      gap: 8px;
      padding: 0;
      background: transparent;
      border: none;
      box-shadow: none;
      cursor: pointer;
    }

    .floating-character {
      width: 96px;
      height: 96px;
      object-fit: contain;
      transform-origin: 50% 90%;
      filter: drop-shadow(0 14px 20px rgba(0, 0, 0, 0.35));
      transition: transform 0.2s ease, filter 0.2s ease;
      animation: liveWaveLoop 2.8s ease-in-out infinite;
    }

    .chat-fab:hover .floating-character {
      filter: drop-shadow(0 18px 26px rgba(56, 189, 248, 0.45));
    }

    .floating-character--thinking {
      animation: liveThinkingLoop 0.85s ease-in-out infinite;
    }

    .floating-bubble {
      margin-bottom: 62px;
      padding: 7px 12px;
      border-radius: 14px 14px 4px 14px;
      background: var(--bg-surface);
      border: 1px solid var(--border-glow);
      color: var(--text-primary);
      font-size: 0.78rem;
      font-weight: 700;
      white-space: nowrap;
      backdrop-filter: blur(10px);
      box-shadow: 0 10px 24px -8px rgba(0, 0, 0, 0.35);
      animation: bubbleBob 2.8s ease-in-out infinite;
    }

    @keyframes liveWaveLoop {
      0%, 100% {
        transform: translateY(0px) rotate(0deg) scale(1);
      }
      15% {
        transform: translateY(-6px) rotate(-5deg) scale(1.03);
      }
      30% {
        transform: translateY(-4px) rotate(5deg) scale(1.03);
      }
      45% {
        transform: translateY(-6px) rotate(-4deg) scale(1.02);
      }
      60% {
        transform: translateY(-2px) rotate(2deg) scale(1.01);
      }
    }

    @keyframes liveThinkingLoop {
      0%, 100% {
        transform: translateY(0px) rotate(0deg);
      }
      50% {
        transform: translateY(-5px) rotate(-3deg);
      }
    }

    @keyframes bubbleBob {
      0%, 100% {
        transform: translateY(0px);
      }
      50% {
        transform: translateY(-4px);
      }
    }
  `
})
export class CvChatbotComponent {
  protected readonly i18n = inject(I18nService);
  private readonly chatService = inject(CvChatService);
  protected readonly cv = computed(() => getCvContent(this.i18n.lang()));

  private readonly messagesContainer = viewChild<ElementRef<HTMLElement>>('messagesContainer');

  protected readonly isOpen = signal<boolean>(false);
  protected readonly draft = signal<string>('');
  protected readonly sending = signal<boolean>(false);
  private nextId = 2;

  protected readonly messages = signal<ChatMessage[]>([
    {
      id: 1,
      sender: 'bot',
      text: this.welcomeText(this.i18n.lang())
    }
  ]);

  protected readonly quickQuestions = computed(() =>
    this.i18n.lang() === 'es'
      ? [
          { label: 'Experiencia', prompt: 'Describe la experiencia de Missael y lo que hizo en cada empresa' },
          { label: 'Stack .NET & Cloud', prompt: '¿Qué tecnologías maneja en backend, frontend, datos y nube?' },
          { label: 'Logros', prompt: '¿Qué impacto o mejoras medibles ha logrado?' },
          { label: 'Contacto', prompt: '¿Cómo puedo contactar a Missael?' }
        ]
      : [
          { label: 'Experience', prompt: 'Describe Missael’s experience and what he built at each company' },
          { label: '.NET & Cloud Stack', prompt: 'What backend, frontend, database, and cloud technologies does he use?' },
          { label: 'Impact', prompt: 'What measurable results has he achieved?' },
          { label: 'Contact', prompt: 'How can I contact Missael?' }
        ]
  );

  constructor() {
    effect(() => {
      const lang = this.i18n.lang();
      this.messages.update((list) => {
        if (list.length === 1 && list[0].id === 1) {
          return [{ id: 1, sender: 'bot', text: this.welcomeText(lang) }];
        }
        return list;
      });
    });
  }

  protected toggleOpen(): void {
    this.isOpen.update((v) => !v);
    if (this.isOpen()) {
      this.scrollToBottom();
    }
  }

  protected resetChat(): void {
    this.nextId = 2;
    this.messages.set([
      {
        id: 1,
        sender: 'bot',
        text: this.welcomeText(this.i18n.lang())
      }
    ]);
  }

  protected onDraftInput(event: Event): void {
    const el = event.target as HTMLInputElement | null;
    this.draft.set(el?.value ?? '');
  }

  protected onSubmit(event: Event): void {
    event.preventDefault();
    const text = this.draft().trim();
    if (!text || this.sending()) return;
    this.draft.set('');
    this.askQuestion(text);
  }

  protected askQuestion(question: string): void {
    if (this.sending()) return;

    const historySnapshot: ChatHistoryTurn[] = this.messages()
      .slice(1)
      .map(({ sender, text }) => ({ sender, text }));

    const userMsg: ChatMessage = {
      id: this.nextId++,
      sender: 'user',
      text: question
    };

    this.messages.update((curr) => [...curr, userMsg]);
    this.sending.set(true);
    this.scrollToBottom();

    this.chatService.ask(question, this.i18n.lang(), historySnapshot).subscribe((reply) => {
      const botMsg: ChatMessage = {
        id: this.nextId++,
        sender: 'bot',
        text: reply
      };
      this.messages.update((curr) => [...curr, botMsg]);
      this.sending.set(false);
      this.scrollToBottom();
    });
  }

  private scrollToBottom(): void {
    setTimeout(() => {
      const el = this.messagesContainer()?.nativeElement;
      if (el) {
        el.scrollTop = el.scrollHeight;
      }
    }, 30);
  }

  private welcomeText(lang: 'en' | 'es'): string {
    return lang === 'es'
      ? '¡Hola! Soy el avatar virtual de Missael Valdivia 👋 Pregúntame sobre mi experiencia en Molex, EPAM o Teteocan, mi stack (.NET, Angular, Azure) o cómo contactarme.'
      : 'Hi! I’m Missael Valdivia’s virtual avatar 👋 Ask me about my experience at Molex, EPAM, or Teteocan, my stack (.NET, Angular, Azure), or how to reach me.';
  }
}