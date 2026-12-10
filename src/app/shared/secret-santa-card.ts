import { AfterViewInit, Component, ElementRef, OnInit, input, signal, viewChild } from '@angular/core';
import { HomeSecretSanta } from '../core/models';
import { readStore, writeStore } from '../core/storage';
import { CLASS_NAMES, classColor } from './ui';

const REVEAL_AT = 0.55; // share of the gold layer scratched off before the reveal
const CONFETTI = ['#ffd100', '#f8d77c', '#c0392b', '#ffffff', '#2e8b57', '#e67e22'];

// 🎅 Secret Santa on the home page: the poster of the event with a gold scratch area in its middle. Scratching
// (mouse or finger) uncovers who to offer a gift to; past REVEAL_AT, a burst of confetti and the ticket turns into
// a card with that member's Discord avatar and name. Clicking it lists their characters. Once scratched, only this
// browser remembers it (localStorage, per draw: a new draw shows the ticket again); the bot keeps only the draw.
@Component({
  selector: 'app-secret-santa-card',
  styles: `
    :host {
      display: block;
    }
    .ss {
      position: relative;
      aspect-ratio: 2 / 1;
      border-radius: 8px;
      overflow: hidden;
      perspective: 1200px;
      box-shadow: 0 4px 18px rgba(0, 0, 0, 0.5);
    }
    .ss-face {
      position: absolute;
      inset: 0;
      backface-visibility: hidden;
      transition: transform 0.9s cubic-bezier(0.2, 0.8, 0.2, 1);
    }
    .ss-ticket {
      background: url('/secret-santa.webp') center / cover;
    }
    .ss.flipped .ss-ticket {
      transform: rotateY(180deg);
    }
    .ss-back {
      transform: rotateY(-180deg);
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 0.35rem;
      cursor: pointer;
      background:
        radial-gradient(circle at 50% 45%, rgba(255, 209, 0, 0.25), transparent 60%),
        linear-gradient(rgba(40, 6, 6, 0.78), rgba(20, 4, 4, 0.9)),
        url('/secret-santa.webp') center / cover;
      border: 2px solid #c9a24a;
      border-radius: 8px;
      text-align: center;
      padding: 0.6rem;
      &:hover .ss-avatar {
        transform: scale(1.06);
      }
    }
    .ss.flipped .ss-back {
      transform: rotateY(0);
    }
    .ss-zone {
      position: absolute;
      left: 29%;
      top: 36%;
      width: 42%;
      height: 30%;
      border-radius: 10px;
      overflow: hidden;
      box-shadow:
        0 0 0 3px #7a1515,
        0 0 0 6px #f8d77c,
        0 6px 18px rgba(0, 0, 0, 0.6);
    }
    .ss-under {
      position: absolute;
      inset: 0;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      background: linear-gradient(#fff6dc, #f1dca4);
      color: #5a0f0f;
      text-align: center;
      padding: 0.3rem;
      .ss-for {
        font-size: clamp(0.6rem, 1.3vw, 0.85rem);
        text-transform: uppercase;
        letter-spacing: 0.06em;
      }
      .ss-name {
        font-family: var(--title-font, inherit);
        font-weight: 800;
        font-size: clamp(1rem, 2.6vw, 1.7rem);
        line-height: 1.1;
        overflow-wrap: anywhere;
      }
    }
    canvas {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      touch-action: none;
      cursor: grab;
      transition: opacity 0.5s ease;
      &.gone {
        opacity: 0;
        pointer-events: none;
      }
    }
    .ss-burst {
      position: absolute;
      left: 50%;
      top: 51%;
      width: 0;
      height: 0;
      pointer-events: none;
      span {
        position: absolute;
        width: 8px;
        height: 12px;
        border-radius: 2px;
        animation: ss-pop 1.3s cubic-bezier(0.1, 0.7, 0.3, 1) forwards;
      }
      .ss-flash {
        left: -60px;
        top: -60px;
        width: 120px;
        height: 120px;
        border-radius: 50%;
        background: radial-gradient(circle, rgba(255, 240, 180, 0.95), rgba(255, 209, 0, 0) 70%);
        animation: ss-flash 0.9s ease-out forwards;
      }
    }
    @keyframes ss-pop {
      0% {
        transform: translate(0, 0) rotate(0) scale(0.4);
        opacity: 1;
      }
      100% {
        transform: translate(var(--dx), var(--dy)) rotate(var(--rot)) scale(1);
        opacity: 0;
      }
    }
    @keyframes ss-flash {
      0% {
        transform: scale(0.2);
        opacity: 1;
      }
      100% {
        transform: scale(4);
        opacity: 0;
      }
    }
    .ss-avatar {
      width: clamp(64px, 9vw, 104px);
      height: clamp(64px, 9vw, 104px);
      border-radius: 50%;
      object-fit: cover;
      border: 3px solid #f8d77c;
      box-shadow: 0 0 22px rgba(255, 209, 0, 0.55);
      transition: transform 0.2s ease;
      background: #2b0b0b;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 2rem;
      font-weight: 800;
      color: #f8d77c;
    }
    .ss-title {
      color: #f8d77c;
      font-size: 0.85rem;
      text-transform: uppercase;
      letter-spacing: 0.08em;
    }
    .ss-pseudo {
      font-size: clamp(1.2rem, 2.6vw, 1.8rem);
      font-weight: 800;
      color: #fff;
      text-shadow: 0 2px 6px #000;
    }
    .ss-hint {
      font-size: 0.8rem;
      color: rgba(255, 255, 255, 0.7);
    }
    .ss-chars {
      list-style: none;
      padding: 0;
      margin: 0;
      li {
        display: flex;
        justify-content: space-between;
        gap: 1rem;
        padding: 0.35rem 0;
        border-bottom: 1px solid rgba(255, 255, 255, 0.07);
      }
    }
    .ss-dialog-head {
      display: flex;
      align-items: center;
      gap: 0.7rem;
      img,
      .ss-avatar {
        width: 48px;
        height: 48px;
        font-size: 1.2rem;
        box-shadow: none;
      }
    }
  `,
  template: `
    <div class="ss" [class.flipped]="flipped()">
      <div class="ss-face ss-ticket">
        <div class="ss-zone">
          <div class="ss-under">
            <span class="ss-for">🎁 Tu offres un cadeau à</span>
            <span class="ss-name">{{ data().to.name }}</span>
          </div>
          @if (!scratched) {
            <canvas
              #layer
              [class.gone]="revealed()"
              (pointerdown)="down($event)"
              (pointermove)="move($event)"
              (pointerup)="up()"
              (pointercancel)="up()"
              (pointerleave)="up()"
            ></canvas>
          }
        </div>
        @if (bursting()) {
          <div class="ss-burst">
            <span class="ss-flash"></span>
            @for (c of confetti; track $index) {
              <span
                [style.background]="c.color"
                [style.--dx]="c.dx"
                [style.--dy]="c.dy"
                [style.--rot]="c.rot"
                [style.animation-delay]="c.delay"
              ></span>
            }
          </div>
        }
      </div>
      <div class="ss-face ss-back" (click)="open.set(true)" title="Voir ses persos">
        <span class="ss-title">🎅 Ton Secret Santa</span>
        @if (data().to.avatar) {
          <img class="ss-avatar" [src]="data().to.avatar" alt="" />
        } @else {
          <span class="ss-avatar">{{ letter() }}</span>
        }
        <span class="ss-pseudo">{{ data().to.name }}</span>
        <span class="ss-hint">🎁 Ton cadeau est pour cette personne · clique pour voir ses persos</span>
      </div>
    </div>

    @if (open()) {
      <div class="overlay" (click)="open.set(false)">
        <div class="tooltip dialog" (click)="$event.stopPropagation()">
          <div class="ss-dialog-head">
            @if (data().to.avatar) {
              <img class="ss-avatar" [src]="data().to.avatar" alt="" />
            } @else {
              <span class="ss-avatar">{{ letter() }}</span>
            }
            <h2>Les persos de {{ data().to.name }}</h2>
          </div>
          @if (data().to.characters.length) {
            <ul class="ss-chars">
              @for (c of data().to.characters; track c.name) {
                <li>
                  <b [style.color]="color(c.class)">{{ c.name }}</b>
                  <span class="muted small">{{ className(c.class) }} · niv. {{ c.level ?? '?' }}</span>
                </li>
              }
            </ul>
          } @else {
            <p class="muted">Aucun perso connu du bot pour l’instant : demande-lui en jeu !</p>
          }
          <div class="dialog-actions">
            <button type="button" class="btn" (click)="open.set(false)">Fermer</button>
          </div>
        </div>
      </div>
    }
  `,
})
export class SecretSantaCardComponent implements OnInit, AfterViewInit {
  readonly data = input.required<HomeSecretSanta>();
  private readonly layer = viewChild<ElementRef<HTMLCanvasElement>>('layer');

  readonly flipped = signal(false);
  readonly revealed = signal(false);
  readonly bursting = signal(false);
  readonly open = signal(false);
  readonly confetti = Array.from({ length: 46 }, (_, i) => {
    const angle = (i / 46) * Math.PI * 2 + Math.random() * 0.3;
    const dist = 90 + Math.random() * 170;
    return {
      color: CONFETTI[i % CONFETTI.length],
      dx: `${Math.round(Math.cos(angle) * dist)}px`,
      dy: `${Math.round(Math.sin(angle) * dist * 0.7)}px`,
      rot: `${Math.round(Math.random() * 720 - 360)}deg`,
      delay: `${Math.round(Math.random() * 150)}ms`,
    };
  });

  protected readonly color = classColor;
  className = (cls: string) => CLASS_NAMES[cls?.toUpperCase()] ?? cls;
  letter = () => (this.data().to.name || '?').charAt(0).toUpperCase();

  private ctx: CanvasRenderingContext2D | null = null;
  private drawing = false;
  private last: { x: number; y: number } | null = null;
  private moves = 0;

  private get storeKey() {
    return `secretSanta.scratched.${this.data().drawnAt}`;
  }
  scratched = false;

  ngOnInit() {
    this.scratched = readStore<boolean>(this.storeKey, false);
  }

  ngAfterViewInit() {
    if (this.scratched) {
      this.flipped.set(true);
      return;
    }
    // the canvas is sized once the layout is known
    requestAnimationFrame(() => this.paint());
  }

  // The gold layer: metallic gradient, sparkles and « Gratte ici »
  private paint() {
    const canvas = this.layer()?.nativeElement;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.max(1, Math.round(rect.width * dpr));
    canvas.height = Math.max(1, Math.round(rect.height * dpr));
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;
    this.ctx = ctx;
    const { width: w, height: h } = canvas;
    const gold = ctx.createLinearGradient(0, 0, w, h);
    gold.addColorStop(0, '#b8862b');
    gold.addColorStop(0.3, '#f8d77c');
    gold.addColorStop(0.5, '#fff3c4');
    gold.addColorStop(0.7, '#e2b24c');
    gold.addColorStop(1, '#9c6b1c');
    ctx.fillStyle = gold;
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 70; i++) {
      ctx.fillStyle = `rgba(255, 255, 255, ${0.15 + Math.random() * 0.4})`;
      const s = (1 + Math.random() * 2.5) * dpr;
      ctx.fillRect(Math.random() * w, Math.random() * h, s, s);
    }
    ctx.fillStyle = '#6b1010';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `800 ${Math.round(h * 0.2)}px sans-serif`;
    ctx.fillText('✨ GRATTE ICI ✨', w / 2, h / 2);
    ctx.font = `600 ${Math.round(h * 0.1)}px sans-serif`;
    ctx.fillText('à la souris ou au doigt', w / 2, h * 0.75);
  }

  private point(e: PointerEvent) {
    const canvas = this.layer()!.nativeElement;
    const rect = canvas.getBoundingClientRect();
    return { x: ((e.clientX - rect.left) / rect.width) * canvas.width, y: ((e.clientY - rect.top) / rect.height) * canvas.height };
  }

  down(e: PointerEvent) {
    if (!this.ctx || this.revealed()) return;
    this.drawing = true;
    (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
    this.last = this.point(e);
    this.scrape(this.last, this.last);
  }

  move(e: PointerEvent) {
    if (!this.drawing || !this.ctx) return;
    const p = this.point(e);
    this.scrape(this.last ?? p, p);
    this.last = p;
    if (++this.moves % 8 === 0) this.check();
  }

  up() {
    if (!this.drawing) return;
    this.drawing = false;
    this.last = null;
    this.check();
  }

  private scrape(a: { x: number; y: number }, b: { x: number; y: number }) {
    const ctx = this.ctx!;
    ctx.globalCompositeOperation = 'destination-out';
    ctx.lineWidth = Math.max(18, ctx.canvas.height * 0.22);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.stroke();
    ctx.globalCompositeOperation = 'source-over';
  }

  // Share scratched off, on a grid of samples
  private check() {
    const ctx = this.ctx;
    if (!ctx || this.revealed()) return;
    const { width: w, height: h } = ctx.canvas;
    const pixels = ctx.getImageData(0, 0, w, h).data;
    const step = Math.max(4, Math.round(Math.min(w, h) / 40));
    let clear = 0;
    let total = 0;
    for (let y = 0; y < h; y += step) {
      for (let x = 0; x < w; x += step) {
        total++;
        if (pixels[(y * w + x) * 4 + 3] < 40) clear++;
      }
    }
    if (clear / total >= REVEAL_AT) this.reveal();
  }

  private reveal() {
    this.revealed.set(true);
    this.drawing = false;
    this.bursting.set(true);
    writeStore(this.storeKey, true);
    setTimeout(() => this.flipped.set(true), 1500);
    setTimeout(() => this.bursting.set(false), 1700);
  }
}
