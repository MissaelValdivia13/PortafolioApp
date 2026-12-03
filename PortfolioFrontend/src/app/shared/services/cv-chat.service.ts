import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { catchError, map, Observable, of } from 'rxjs';
import { environment } from '../../../environments/environment';
import { getCvContent } from '../../core/data/cv.data';
import { Language } from '../../core/services/i18n.service';

export interface ChatHistoryTurn {
  sender: 'bot' | 'user';
  text: string;
}

export interface ChatRequest {
  message: string;
  lang: Language;
  history: ChatHistoryTurn[];
}

export interface ChatResponse {
  reply: string;
}

@Injectable({ providedIn: 'root' })
export class CvChatService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/chat`;

  ask(message: string, lang: Language, history: ChatHistoryTurn[]): Observable<string> {
    const effectiveLang = this.detectLanguage(message, lang);
    const payload: ChatRequest = { message, lang: effectiveLang, history };

    return this.http.post<ChatResponse>(this.apiUrl, payload).pipe(
      map((res) => res.reply),
      catchError((err: unknown) => {
        if (err instanceof HttpErrorResponse && err.status === 429) {
          return of(
            effectiveLang === 'es'
              ? 'Has enviado varias preguntas muy rápido. Espera unos segundos e inténtalo de nuevo.'
              : 'You have sent several questions very quickly. Please wait a few seconds and try again.'
          );
        }
        return of(this.buildLocalFallback(message, effectiveLang));
      })
    );
  }

  private detectLanguage(text: string, fallbackLang: Language): Language {
    const q = text.toLowerCase();
    const spanishMarkers = [
      'qué', 'que', 'cuál', 'cual', 'cómo', 'como', 'dime', 'sobre', 'dame',
      'experiencia', 'empresa', 'hizo', 'hecho', 'trabaj', 'correo', 'contacto',
      'ubicaci', 'tecnolog', 'proyect', 'estudi', 'certificaci', 'más', 'acerca',
      'general', 'sin detallar', 'detall', 'resumen', 'informaci', 'quién', 'quien'
    ];
    if (spanishMarkers.some((word) => q.includes(word))) {
      return 'es';
    }
    return fallbackLang;
  }

  private buildLocalFallback(rawQuestion: string, lang: Language): string {
    const q = rawQuestion.toLowerCase().trim();
    const data = getCvContent(lang);
    const isEs = lang === 'es';

    const wantsBrief =
      q.includes('sin detallar') ||
      q.includes('general') ||
      q.includes('breve') ||
      q.includes('resumen') ||
      q.includes('short') ||
      q.includes('brief') ||
      q.includes('summary') ||
      q.includes('overview') ||
      q.includes('quick');

    const wantsDetail =
      !wantsBrief &&
      (q.includes('detall') ||
        q.includes('describe') ||
        q.includes('hizo') ||
        q.includes('hecho') ||
        q.includes('built') ||
        q.includes('did') ||
        q.includes('responsab') ||
        q.includes('logro') ||
        q.includes('achiev') ||
        q.includes('cada empresa') ||
        q.includes('each company') ||
        q.includes('todo'));

    // 1. Pregunta sobre una empresa específica
    const matchedCompany = data.experience.items.find((item) =>
      q.includes(item.company.toLowerCase().split(' ')[0])
    );
    if (matchedCompany) {
      const details = matchedCompany.bullets.map((b) => `• ${b}`).join('\n');
      return `${matchedCompany.role} — ${matchedCompany.company} (${matchedCompany.period}):\n${details}`;
    }

    if (
      q.includes('experi') ||
      q.includes('work') ||
      q.includes('role') ||
      q.includes('job') ||
      q.includes('empresa') ||
      q.includes('trabajo') ||
      q.includes('trayectoria') ||
      q.includes('career')
    ) {
      if (wantsDetail) {
        const detailedRoles = data.experience.items
          .map((item) => {
            const bullets = item.bullets.map((b) => `  • ${b}`).join('\n');
            return `▸ ${item.role} — ${item.company} (${item.period})\n${bullets}`;
          })
          .join('\n\n');

        return isEs
          ? `Experiencia profesional detallada de Missael:\n\n${detailedRoles}`
          : `Missael's detailed work experience:\n\n${detailedRoles}`;
      }

      const conciseRoles = data.experience.items
        .map((item) => `• ${item.role} — ${item.company} (${item.period})`)
        .join('\n');

      return isEs
        ? `Experiencia profesional de Missael:\n${conciseRoles}`
        : `Missael's work experience:\n${conciseRoles}`;
    }

    if (
      q.includes('acerca') ||
      q.includes('about') ||
      q.includes('quien') ||
      q.includes('quién') ||
      q.includes('who') ||
      q.includes('perfil') ||
      q.includes('profile') ||
      q.includes('informaci') ||
      q === 'information' ||
      q === 'info'
    ) {
      if (wantsDetail) {
        return isEs
          ? `${data.hero.subtitle}\n\n• Rol actual: ${data.experience.items[0].role} en ${data.experience.items[0].company} (+25% de eficiencia operativa con ASP.NET 8 y Azure).\n• Experiencia previa: EPAM Systems (.NET Developer Intern) y Teteocan Technologies (Junior .NET Developer).\n• Formación: Ingeniería en Sistemas Computacionales (ITCG) y 6 certificaciones técnicas.\n• Contacto: ${data.email}`
          : `${data.hero.subtitle}\n\n• Current Role: ${data.experience.items[0].role} at ${data.experience.items[0].company} (+25% operational efficiency with ASP.NET 8 & Azure).\n• Previous Experience: EPAM Systems (.NET Developer Intern) & Teteocan Technologies (Junior .NET Developer).\n• Education: B.S. in Computer Engineering (ITCG) and 6 technical certifications.\n• Contact: ${data.email}`;
      }

      return isEs
        ? `Missael Valdivia es Ingeniero de Software en Guadalajara, México, especializado en C#, .NET / ASP.NET Core, Angular y nube (Azure/AWS). Actualmente trabaja como Software Engineer (MES) en Molex, con experiencia previa en EPAM Systems y Teteocan Technologies.`
        : `Missael Valdivia is a Software Engineer based in Guadalajara, Mexico, specializing in C#, .NET / ASP.NET Core, Angular, and Cloud (Azure/AWS). He currently works as a Software Engineer (MES) at Molex, with prior roles at EPAM Systems and Teteocan Technologies.`;
    }

    if (
      q.includes('stack') ||
      q.includes('tech') ||
      q.includes('.net') ||
      q.includes('c#') ||
      q.includes('angular') ||
      q.includes('azure') ||
      q.includes('aws') ||
      q.includes('sql') ||
      q.includes('rabbit') ||
      q.includes('tecnolog')
    ) {
      if (wantsBrief) {
        return isEs
          ? `Stack principal: C#, .NET / ASP.NET Core, Entity Framework, Angular, React, TypeScript, SQL Server, MySQL, MongoDB, RabbitMQ, Elasticsearch, Azure, AWS y Docker.`
          : `Core stack: C#, .NET / ASP.NET Core, Entity Framework, Angular, React, TypeScript, SQL Server, MySQL, MongoDB, RabbitMQ, Elasticsearch, Azure, AWS, and Docker.`;
      }

      const groups = data.skills.groups
        .map((g) => `• ${g.category}: ${g.items.join(', ')}`)
        .join('\n');
      return isEs ? `Stack técnico:\n${groups}` : `Technical stack:\n${groups}`;
    }

    if (
      q.includes('educ') ||
      q.includes('degree') ||
      q.includes('cert') ||
      q.includes('univers') ||
      q.includes('estudi') ||
      q.includes('curso')
    ) {
      if (wantsBrief) {
        return isEs
          ? `${data.educationAndCerts.degree} — ${data.educationAndCerts.institution} (${data.educationAndCerts.period}), además de ${data.educationAndCerts.certs.length} certificaciones en .NET, Docker, Arquitectura, MongoDB y Google Cloud.`
          : `${data.educationAndCerts.degree} — ${data.educationAndCerts.institution} (${data.educationAndCerts.period}), plus ${data.educationAndCerts.certs.length} certifications in .NET, Docker, Software Architecture, MongoDB, and Google Cloud.`;
      }

      const certs = data.educationAndCerts.certs.map((c) => `• ${c}`).join('\n');
      return isEs
        ? `${data.educationAndCerts.degree} — ${data.educationAndCerts.institution} (${data.educationAndCerts.period}).\n\nCertificaciones:\n${certs}`
        : `${data.educationAndCerts.degree} — ${data.educationAndCerts.institution} (${data.educationAndCerts.period}).\n\nCertifications:\n${certs}`;
    }

    if (
      q.includes('contact') ||
      q.includes('email') ||
      q.includes('correo') ||
      q.includes('ubic') ||
      q.includes('location') ||
      q.includes('phone') ||
      q.includes('tel') ||
      q.includes('github') ||
      q.includes('linkedin')
    ) {
      return isEs
        ? `Ubicación: ${data.location}\nCorreo: ${data.email}\nTeléfono: ${data.phone}\nGitHub: ${data.githubUrl}\nLinkedIn: ${data.linkedinUrl}`
        : `Location: ${data.location}\nEmail: ${data.email}\nPhone: ${data.phone}\nGitHub: ${data.githubUrl}\nLinkedIn: ${data.linkedinUrl}`;
    }

    if (q.includes('logro') || q.includes('impact') || q.includes('result')) {
      return isEs
        ? `• +25% de eficiencia operativa en velocidad de procesamiento de datos y empaque en Molex mediante APIs MES en ASP.NET 8 y Azure.\n• Automatización de flujos manuales y reducción de deuda técnica con Clean Code y Arquitectura en Capas en Teteocan Technologies.\n• Implementación de arquitectura orientada a eventos con RabbitMQ y búsqueda rápida con Elasticsearch en EPAM Systems.`
        : `• +25% operational efficiency in data processing speed and packaging at Molex through ASP.NET 8 and Azure MES APIs.\n• Automated manual workflows and reduced technical debt using Clean Code and Layered Architecture at Teteocan Technologies.\n• Built event-driven messaging with RabbitMQ and fast search with Elasticsearch at EPAM Systems.`;
    }

    return isEs
      ? `Puedo ayudarte con la experiencia de Missael (general o detallada), su stack técnico, educación/certificaciones o datos de contacto (${data.email}). ¿Qué te gustaría saber?`
      : `I can help you with Missael's experience (overview or detailed), tech stack, education/certifications, or contact details (${data.email}). What would you like to know?`;
  }
}