import {
  AfterViewInit,
  Component,
  ElementRef,
  inject,
  NgZone,
  OnDestroy,
  viewChild
} from '@angular/core';
import { ThemeService } from '../../../core/services/theme.service';

interface NodePoint {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  phase: number;
}

@Component({
  selector: 'app-network-background',
  template: `
    <canvas #netCanvas class="network-canvas" aria-hidden="true"></canvas>
  `,
  styles: `
    .network-canvas {
      position: fixed;
      inset: 0;
      width: 100%;
      height: 100%;
      z-index: 0;
      pointer-events: none;
      opacity: 0.85;
      transition: opacity 0.35s ease;
    }
  `
})
export class NetworkBackgroundComponent implements AfterViewInit, OnDestroy {
  private readonly canvasRef = viewChild.required<ElementRef<HTMLCanvasElement>>('netCanvas');
  private readonly themeService = inject(ThemeService);
  private readonly ngZone = inject(NgZone);

  private ctx: CanvasRenderingContext2D | null = null;
  private nodes: NodePoint[] = [];
  private rafId: number | null = null;
  private width = 0;
  private height = 0;
  private pointer = { x: -9999, y: -9999 };
  private tick = 0;

  private readonly handleResizeBound = () => this.resizeCanvas();
  private readonly handleMouseMoveBound = (e: MouseEvent) => {
    this.pointer.x = e.clientX;
    this.pointer.y = e.clientY;
  };
  private readonly handleMouseLeaveBound = () => {
    this.pointer.x = -9999;
    this.pointer.y = -9999;
  };

  ngAfterViewInit(): void {
    if (typeof window === 'undefined') return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;

    const canvas = this.canvasRef().nativeElement;
    this.ctx = canvas.getContext('2d');
    if (!this.ctx) return;

    this.resizeCanvas();
    window.addEventListener('resize', this.handleResizeBound, { passive: true });
    window.addEventListener('mousemove', this.handleMouseMoveBound, { passive: true });
    document.addEventListener('mouseleave', this.handleMouseLeaveBound, { passive: true });

    this.ngZone.runOutsideAngular(() => {
      this.loop();
    });
  }

  ngOnDestroy(): void {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
    }
    if (typeof window !== 'undefined') {
      window.removeEventListener('resize', this.handleResizeBound);
      window.removeEventListener('mousemove', this.handleMouseMoveBound);
      document.removeEventListener('mouseleave', this.handleMouseLeaveBound);
    }
  }

  private resizeCanvas(): void {
    const canvas = this.canvasRef().nativeElement;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = window.innerWidth;
    this.height = window.innerHeight;

    canvas.width = Math.floor(this.width * dpr);
    canvas.height = Math.floor(this.height * dpr);
    canvas.style.width = `${this.width}px`;
    canvas.style.height = `${this.height}px`;

    if (this.ctx) {
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    const targetCount = Math.min(72, Math.max(24, Math.floor((this.width * this.height) / 22000)));
    this.nodes = Array.from({ length: targetCount }, (_, i) => ({
      x: Math.random() * this.width,
      y: Math.random() * this.height,
      vx: (Math.random() - 0.5) * 0.42,
      vy: (Math.random() - 0.5) * 0.42,
      r: 1.7 + Math.random() * 1.8,
      phase: i * 0.65
    }));
  }

  private loop(): void {
    this.updateAndDraw();
    this.rafId = requestAnimationFrame(() => this.loop());
  }

  private updateAndDraw(): void {
    if (!this.ctx) return;
    this.tick += 0.025;
    const isDark = this.themeService.theme() === 'dark';

    this.ctx.clearRect(0, 0, this.width, this.height);

    const grad = this.ctx.createRadialGradient(
      this.width * 0.5,
      this.height * 0.15,
      20,
      this.width * 0.5,
      this.height * 0.25,
      Math.max(this.width, this.height) * 0.65
    );
    if (isDark) {
      grad.addColorStop(0, 'rgba(56, 189, 248, 0.08)');
      grad.addColorStop(0.5, 'rgba(168, 85, 247, 0.05)');
      grad.addColorStop(1, 'rgba(6, 9, 18, 0)');
    } else {
      grad.addColorStop(0, 'rgba(2, 132, 199, 0.07)');
      grad.addColorStop(0.5, 'rgba(124, 58, 237, 0.04)');
      grad.addColorStop(1, 'rgba(242, 246, 252, 0)');
    }
    this.ctx.fillStyle = grad;
    this.ctx.fillRect(0, 0, this.width, this.height);

    const maxDist = Math.min(165, Math.max(115, this.width * 0.12));
    const pointerRadius = 190;

    for (const n of this.nodes) {
      const dxp = this.pointer.x - n.x;
      const dyp = this.pointer.y - n.y;
      const distP = Math.hypot(dxp, dyp);
      if (distP > 0 && distP < pointerRadius) {
        const force = ((pointerRadius - distP) / pointerRadius) * 0.014;
        n.vx -= (dxp / distP) * force;
        n.vy -= (dyp / distP) * force;
      }

      n.x += n.vx;
      n.y += n.vy;
      n.vx *= 0.992;
      n.vy *= 0.992;

      if (Math.hypot(n.vx, n.vy) < 0.12) {
        n.vx += (Math.random() - 0.5) * 0.04;
        n.vy += (Math.random() - 0.5) * 0.04;
      }

      if (n.x < -10) n.x = this.width + 10;
      if (n.x > this.width + 10) n.x = -10;
      if (n.y < -10) n.y = this.height + 10;
      if (n.y > this.height + 10) n.y = -10;
    }

    for (let i = 0; i < this.nodes.length; i++) {
      const a = this.nodes[i];

      for (let j = i + 1; j < this.nodes.length; j++) {
        const b = this.nodes[j];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const dist = Math.hypot(dx, dy);

        if (dist < maxDist) {
          const alpha = (1 - dist / maxDist) * (isDark ? 0.26 : 0.2);
          this.ctx.strokeStyle = isDark
            ? `rgba(56, 189, 248, ${alpha.toFixed(3)})`
            : `rgba(2, 132, 199, ${alpha.toFixed(3)})`;
          this.ctx.lineWidth = 1;
          this.ctx.beginPath();
          this.ctx.moveTo(a.x, a.y);
          this.ctx.lineTo(b.x, b.y);
          this.ctx.stroke();

          if ((i + j) % 7 === 0) {
            const t = (this.tick * 0.45 + a.phase) % 1;
            const px = a.x + dx * t;
            const py = a.y + dy * t;
            this.ctx.fillStyle = isDark
              ? 'rgba(168, 85, 247, 0.78)'
              : 'rgba(124, 58, 237, 0.65)';
            this.ctx.beginPath();
            this.ctx.arc(px, py, 1.8, 0, Math.PI * 2);
            this.ctx.fill();
          }
        }
      }

      const pulse = 0.65 + 0.35 * Math.sin(this.tick * 1.6 + a.phase);
      this.ctx.fillStyle = isDark
        ? `rgba(56, 189, 248, ${(0.75 * pulse).toFixed(3)})`
        : `rgba(2, 132, 199, ${(0.68 * pulse).toFixed(3)})`;
      this.ctx.beginPath();
      this.ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
      this.ctx.fill();
    }
  }
}